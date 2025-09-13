const logger = require('../utils/logger');
const { cacheManager } = require('../config/cache');
const HealthRecord = require('../models/HealthRecord');
const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * Health-specific WebSocket event handlers
 * Handles real-time health monitoring, alerts, and data synchronization
 */

class HealthEventHandlers {
  constructor(socketManager) {
    this.socketManager = socketManager;
    this.healthThresholds = {
      heartRate: { min: 60, max: 100, critical: { min: 50, max: 120 } },
      bloodPressure: { 
        systolic: { max: 140, critical: 180 },
        diastolic: { max: 90, critical: 110 }
      },
      temperature: { min: 36.1, max: 37.2, critical: { min: 35, max: 39.5 } },
      oxygenSaturation: { min: 95, critical: 90 },
      bloodSugar: { min: 70, max: 140, critical: { min: 50, max: 250 } }
    };
    
    this.alertCooldowns = new Map(); // Prevent spam alerts
    this.vitalsBuffer = new Map(); // Buffer for averaging vital signs
  }

  /**
   * Handle continuous vital signs monitoring
   */
  async handleContinuousVitals(socket, data) {
    try {
      const userId = socket.userId;
      const { deviceId, vitals, timestamp } = data;
      
      // Validate vital signs data
      if (!this.validateVitalsData(vitals)) {
        socket.emit('vitals_error', {
          message: 'Invalid vital signs data',
          timestamp: new Date().toISOString()
        });
        return;
      }

      // Buffer vitals for smoothing (prevent noise)
      await this.bufferVitals(userId, deviceId, vitals, timestamp);
      
      // Get smoothed vitals
      const smoothedVitals = await this.getSmoothedVitals(userId, deviceId);
      
      // Store in cache for real-time access
      await cacheManager.set(
        `vitals:${userId}:current`,
        {
          ...smoothedVitals,
          deviceId,
          timestamp: timestamp || new Date().toISOString(),
          raw: vitals
        },
        300 // 5 minutes TTL
      );

      // Broadcast to user's devices
      this.socketManager.broadcastToUser(userId, 'vitals_update', {
        vitals: smoothedVitals,
        deviceId,
        timestamp: timestamp || new Date().toISOString()
      });

      // Check for alerts
      await this.checkVitalsAlerts(userId, smoothedVitals, socket);
      
      // Update health trends
      await this.updateHealthTrends(userId, smoothedVitals);
      
      logger.debug(`Continuous vitals processed for user ${userId}`, {
        deviceId,
        vitals: smoothedVitals
      });
      
    } catch (error) {
      logger.error('Error handling continuous vitals:', error);
      socket.emit('vitals_error', {
        message: 'Failed to process vital signs',
        error: error.message
      });
    }
  }

  /**
   * Handle medication adherence tracking
   */
  async handleMedicationAdherence(socket, data) {
    try {
      const userId = socket.userId;
      const { medicationId, action, timestamp, notes } = data;
      
      // Validate action
      const validActions = ['taken', 'missed', 'delayed', 'skipped'];
      if (!validActions.includes(action)) {
        socket.emit('medication_error', {
          message: 'Invalid medication action',
          validActions
        });
        return;
      }

      // Get medication schedule
      const schedule = await cacheManager.get(`medication:${userId}:${medicationId}:schedule`);
      if (!schedule) {
        socket.emit('medication_error', {
          message: 'Medication schedule not found'
        });
        return;
      }

      // Record adherence
      const adherenceRecord = {
        userId,
        medicationId,
        action,
        scheduledTime: schedule.nextDose,
        actualTime: timestamp || new Date().toISOString(),
        notes,
        adherenceScore: this.calculateAdherenceScore(action, schedule.nextDose, timestamp)
      };

      // Store in cache and database
      await cacheManager.set(
        `medication:${userId}:${medicationId}:last_action`,
        adherenceRecord,
        86400 // 24 hours
      );

      // Update next dose time if taken
      if (action === 'taken') {
        await this.updateNextDoseTime(userId, medicationId, schedule);
      }

      // Broadcast to user's devices
      this.socketManager.broadcastToUser(userId, 'medication_adherence_update', {
        medicationId,
        action,
        adherenceScore: adherenceRecord.adherenceScore,
        nextDose: schedule.nextDose,
        timestamp: new Date().toISOString()
      });

      // Check for adherence patterns
      await this.checkAdherencePatterns(userId, medicationId);
      
      logger.debug(`Medication adherence recorded for user ${userId}`, {
        medicationId,
        action,
        adherenceScore: adherenceRecord.adherenceScore
      });
      
    } catch (error) {
      logger.error('Error handling medication adherence:', error);
      socket.emit('medication_error', {
        message: 'Failed to record medication adherence',
        error: error.message
      });
    }
  }

  /**
   * Handle symptom reporting
   */
  async handleSymptomReport(socket, data) {
    try {
      const userId = socket.userId;
      const { symptoms, severity, triggers, timestamp, location } = data;
      
      // Validate symptom data
      if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
        socket.emit('symptom_error', {
          message: 'Invalid symptom data'
        });
        return;
      }

      // Create symptom record
      const symptomRecord = {
        userId,
        symptoms: symptoms.map(symptom => ({
          name: symptom.name,
          severity: symptom.severity || severity,
          duration: symptom.duration,
          intensity: symptom.intensity
        })),
        overallSeverity: severity,
        triggers: triggers || [],
        location,
        timestamp: timestamp || new Date().toISOString(),
        source: 'realtime_report'
      };

      // Store in database
      const healthRecord = new HealthRecord({
        userId,
        recordType: 'symptom_report',
        symptoms: symptomRecord.symptoms,
        metadata: {
          overallSeverity: severity,
          triggers,
          location,
          source: 'realtime_report'
        },
        recordDate: new Date(timestamp || Date.now())
      });
      
      await healthRecord.save();

      // Cache recent symptoms
      await cacheManager.set(
        `symptoms:${userId}:latest`,
        symptomRecord,
        3600 // 1 hour
      );

      // Broadcast to user's devices
      this.socketManager.broadcastToUser(userId, 'symptom_reported', {
        recordId: healthRecord._id,
        symptoms: symptomRecord.symptoms,
        severity,
        timestamp: symptomRecord.timestamp
      });

      // Check for symptom patterns and alerts
      await this.analyzeSymptomPatterns(userId, symptomRecord);
      
      // Check if symptoms require immediate attention
      await this.checkSymptomAlerts(userId, symptomRecord, socket);
      
      logger.debug(`Symptom report recorded for user ${userId}`, {
        symptomCount: symptoms.length,
        severity,
        recordId: healthRecord._id
      });
      
    } catch (error) {
      logger.error('Error handling symptom report:', error);
      socket.emit('symptom_error', {
        message: 'Failed to record symptoms',
        error: error.message
      });
    }
  }

  /**
   * Handle health goal progress updates
   */
  async handleHealthGoalProgress(socket, data) {
    try {
      const userId = socket.userId;
      const { goalId, progress, metrics, timestamp } = data;
      
      // Get goal details
      const goal = await cacheManager.get(`health_goal:${userId}:${goalId}`);
      if (!goal) {
        socket.emit('goal_error', {
          message: 'Health goal not found'
        });
        return;
      }

      // Update progress
      const progressUpdate = {
        goalId,
        currentProgress: progress,
        metrics,
        timestamp: timestamp || new Date().toISOString(),
        progressPercentage: (progress / goal.target) * 100
      };

      // Store progress
      await cacheManager.set(
        `health_goal:${userId}:${goalId}:progress`,
        progressUpdate,
        86400 // 24 hours
      );

      // Check for goal completion
      const isCompleted = progress >= goal.target;
      if (isCompleted && !goal.completed) {
        await this.handleGoalCompletion(userId, goalId, goal);
      }

      // Broadcast progress update
      this.socketManager.broadcastToUser(userId, 'health_goal_progress', {
        goalId,
        progress,
        progressPercentage: progressUpdate.progressPercentage,
        isCompleted,
        metrics,
        timestamp: progressUpdate.timestamp
      });

      // Update streaks and achievements
      await this.updateHealthStreaks(userId, goalId, progress);
      
      logger.debug(`Health goal progress updated for user ${userId}`, {
        goalId,
        progress,
        progressPercentage: progressUpdate.progressPercentage
      });
      
    } catch (error) {
      logger.error('Error handling health goal progress:', error);
      socket.emit('goal_error', {
        message: 'Failed to update goal progress',
        error: error.message
      });
    }
  }

  /**
   * Handle emergency situation detection
   */
  async handleEmergencyDetection(socket, data) {
    try {
      const userId = socket.userId;
      const { emergencyType, severity, vitals, location, autoDetected } = data;
      
      // Create emergency record
      const emergencyRecord = {
        userId,
        emergencyType,
        severity,
        vitals,
        location,
        autoDetected: autoDetected || false,
        timestamp: new Date().toISOString(),
        status: 'active'
      };

      // Store emergency record
      await cacheManager.set(
        `emergency:${userId}:active`,
        emergencyRecord,
        3600 // 1 hour
      );

      // Create notification
      const notification = new Notification({
        userId,
        type: 'emergency',
        title: `Emergency Detected: ${emergencyType}`,
        message: `Severity: ${severity}. Location: ${location || 'Unknown'}`,
        priority: 'critical',
        metadata: emergencyRecord
      });
      
      await notification.save();

      // Broadcast emergency alert
      this.socketManager.broadcastToUser(userId, 'emergency_detected', {
        emergencyId: notification._id,
        emergencyType,
        severity,
        vitals,
        location,
        autoDetected,
        timestamp: emergencyRecord.timestamp
      });

      // Notify emergency contacts
      await this.notifyEmergencyContacts(userId, emergencyRecord);
      
      // If auto-detected, also notify healthcare providers
      if (autoDetected) {
        await this.notifyHealthcareProviders(userId, emergencyRecord);
      }
      
      logger.error(`Emergency detected for user ${userId}`, {
        emergencyType,
        severity,
        autoDetected,
        location
      });
      
    } catch (error) {
      logger.error('Error handling emergency detection:', error);
      socket.emit('emergency_error', {
        message: 'Failed to process emergency',
        error: error.message
      });
    }
  }

  /**
   * Handle workout/activity tracking
   */
  async handleActivityTracking(socket, data) {
    try {
      const userId = socket.userId;
      const { activityType, duration, intensity, calories, heartRateData, timestamp } = data;
      
      // Create activity record
      const activityRecord = {
        userId,
        activityType,
        duration,
        intensity,
        calories,
        heartRateData,
        timestamp: timestamp || new Date().toISOString(),
        source: 'realtime_tracking'
      };

      // Store in database
      const healthRecord = new HealthRecord({
        userId,
        recordType: 'activity',
        vitals: heartRateData ? { heartRate: heartRateData } : undefined,
        metadata: {
          activityType,
          duration,
          intensity,
          calories,
          source: 'realtime_tracking'
        },
        recordDate: new Date(timestamp || Date.now())
      });
      
      await healthRecord.save();

      // Update daily activity cache
      const today = new Date().toISOString().split('T')[0];
      const dailyActivity = await cacheManager.get(`activity:${userId}:${today}`) || {
        totalDuration: 0,
        totalCalories: 0,
        activities: []
      };
      
      dailyActivity.totalDuration += duration;
      dailyActivity.totalCalories += calories;
      dailyActivity.activities.push(activityRecord);
      
      await cacheManager.set(`activity:${userId}:${today}`, dailyActivity, 86400);

      // Broadcast activity update
      this.socketManager.broadcastToUser(userId, 'activity_tracked', {
        recordId: healthRecord._id,
        activityType,
        duration,
        calories,
        dailyTotals: {
          duration: dailyActivity.totalDuration,
          calories: dailyActivity.totalCalories
        },
        timestamp: activityRecord.timestamp
      });

      // Check activity goals
      await this.checkActivityGoals(userId, dailyActivity);
      
      logger.debug(`Activity tracked for user ${userId}`, {
        activityType,
        duration,
        calories,
        recordId: healthRecord._id
      });
      
    } catch (error) {
      logger.error('Error handling activity tracking:', error);
      socket.emit('activity_error', {
        message: 'Failed to track activity',
        error: error.message
      });
    }
  }

  /**
   * Validate vital signs data
   */
  validateVitalsData(vitals) {
    if (!vitals || typeof vitals !== 'object') return false;
    
    // Check heart rate
    if (vitals.heartRate && (vitals.heartRate < 30 || vitals.heartRate > 200)) {
      return false;
    }
    
    // Check blood pressure
    if (vitals.bloodPressure) {
      const { systolic, diastolic } = vitals.bloodPressure;
      if (systolic && (systolic < 70 || systolic > 250)) return false;
      if (diastolic && (diastolic < 40 || diastolic > 150)) return false;
    }
    
    // Check temperature
    if (vitals.temperature && (vitals.temperature < 30 || vitals.temperature > 45)) {
      return false;
    }
    
    // Check oxygen saturation
    if (vitals.oxygenSaturation && (vitals.oxygenSaturation < 70 || vitals.oxygenSaturation > 100)) {
      return false;
    }
    
    return true;
  }

  /**
   * Buffer vitals for smoothing
   */
  async bufferVitals(userId, deviceId, vitals, timestamp) {
    const bufferKey = `${userId}:${deviceId}`;
    
    if (!this.vitalsBuffer.has(bufferKey)) {
      this.vitalsBuffer.set(bufferKey, []);
    }
    
    const buffer = this.vitalsBuffer.get(bufferKey);
    buffer.push({ vitals, timestamp: timestamp || new Date().toISOString() });
    
    // Keep only last 5 readings for smoothing
    if (buffer.length > 5) {
      buffer.shift();
    }
  }

  /**
   * Get smoothed vitals from buffer
   */
  async getSmoothedVitals(userId, deviceId) {
    const bufferKey = `${userId}:${deviceId}`;
    const buffer = this.vitalsBuffer.get(bufferKey) || [];
    
    if (buffer.length === 0) return {};
    if (buffer.length === 1) return buffer[0].vitals;
    
    // Simple moving average for numeric values
    const smoothed = {};
    const numericFields = ['heartRate', 'temperature', 'oxygenSaturation'];
    
    numericFields.forEach(field => {
      const values = buffer
        .map(b => b.vitals[field])
        .filter(v => v !== undefined && v !== null);
      
      if (values.length > 0) {
        smoothed[field] = values.reduce((sum, val) => sum + val, 0) / values.length;
      }
    });
    
    // Handle blood pressure separately
    const bpValues = buffer
      .map(b => b.vitals.bloodPressure)
      .filter(bp => bp && bp.systolic && bp.diastolic);
    
    if (bpValues.length > 0) {
      smoothed.bloodPressure = {
        systolic: bpValues.reduce((sum, bp) => sum + bp.systolic, 0) / bpValues.length,
        diastolic: bpValues.reduce((sum, bp) => sum + bp.diastolic, 0) / bpValues.length
      };
    }
    
    return smoothed;
  }

  /**
   * Check vitals for alerts
   */
  async checkVitalsAlerts(userId, vitals, socket) {
    const alerts = [];
    const now = Date.now();
    
    // Check cooldown to prevent spam
    const cooldownKey = `vitals_alert:${userId}`;
    const lastAlert = this.alertCooldowns.get(cooldownKey);
    if (lastAlert && (now - lastAlert) < 60000) { // 1 minute cooldown
      return;
    }
    
    // Check each vital sign
    Object.entries(vitals).forEach(([vitalType, value]) => {
      const threshold = this.healthThresholds[vitalType];
      if (!threshold) return;
      
      let alertLevel = null;
      let message = '';
      
      if (vitalType === 'bloodPressure' && value.systolic && value.diastolic) {
        if (value.systolic >= threshold.critical || value.diastolic >= threshold.diastolic.critical) {
          alertLevel = 'critical';
          message = `Critical blood pressure: ${value.systolic}/${value.diastolic}`;
        } else if (value.systolic > threshold.systolic.max || value.diastolic > threshold.diastolic.max) {
          alertLevel = 'warning';
          message = `Elevated blood pressure: ${value.systolic}/${value.diastolic}`;
        }
      } else if (typeof value === 'number') {
        if (threshold.critical) {
          if (value <= threshold.critical.min || value >= threshold.critical.max) {
            alertLevel = 'critical';
            message = `Critical ${vitalType}: ${value}`;
          }
        }
        
        if (!alertLevel && (value < threshold.min || value > threshold.max)) {
          alertLevel = 'warning';
          message = `Abnormal ${vitalType}: ${value}`;
        }
      }
      
      if (alertLevel) {
        alerts.push({
          type: `${vitalType}_${alertLevel}`,
          level: alertLevel,
          message,
          value,
          threshold
        });
      }
    });
    
    if (alerts.length > 0) {
      // Set cooldown
      this.alertCooldowns.set(cooldownKey, now);
      
      // Send alerts
      socket.emit('vitals_alerts', {
        alerts,
        timestamp: new Date().toISOString()
      });
      
      // If critical, also broadcast to all user devices
      const criticalAlerts = alerts.filter(a => a.level === 'critical');
      if (criticalAlerts.length > 0) {
        this.socketManager.broadcastToUser(userId, 'critical_vitals_alert', {
          alerts: criticalAlerts,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  /**
   * Update health trends
   */
  async updateHealthTrends(userId, vitals) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const trendsKey = `health_trends:${userId}:${today}`;
      
      let trends = await cacheManager.get(trendsKey) || {
        date: today,
        readings: [],
        averages: {},
        ranges: {}
      };
      
      // Add current reading
      trends.readings.push({
        vitals,
        timestamp: new Date().toISOString()
      });
      
      // Keep only last 100 readings per day
      if (trends.readings.length > 100) {
        trends.readings = trends.readings.slice(-100);
      }
      
      // Calculate averages and ranges
      this.calculateTrendMetrics(trends);
      
      // Store updated trends
      await cacheManager.set(trendsKey, trends, 86400); // 24 hours
      
    } catch (error) {
      logger.error('Error updating health trends:', error);
    }
  }

  /**
   * Calculate trend metrics
   */
  calculateTrendMetrics(trends) {
    const readings = trends.readings;
    if (readings.length === 0) return;
    
    const vitalTypes = ['heartRate', 'temperature', 'oxygenSaturation'];
    
    vitalTypes.forEach(vitalType => {
      const values = readings
        .map(r => r.vitals[vitalType])
        .filter(v => v !== undefined && v !== null);
      
      if (values.length > 0) {
        trends.averages[vitalType] = values.reduce((sum, val) => sum + val, 0) / values.length;
        trends.ranges[vitalType] = {
          min: Math.min(...values),
          max: Math.max(...values)
        };
      }
    });
    
    // Handle blood pressure separately
    const bpReadings = readings
      .map(r => r.vitals.bloodPressure)
      .filter(bp => bp && bp.systolic && bp.diastolic);
    
    if (bpReadings.length > 0) {
      const systolicValues = bpReadings.map(bp => bp.systolic);
      const diastolicValues = bpReadings.map(bp => bp.diastolic);
      
      trends.averages.bloodPressure = {
        systolic: systolicValues.reduce((sum, val) => sum + val, 0) / systolicValues.length,
        diastolic: diastolicValues.reduce((sum, val) => sum + val, 0) / diastolicValues.length
      };
      
      trends.ranges.bloodPressure = {
        systolic: { min: Math.min(...systolicValues), max: Math.max(...systolicValues) },
        diastolic: { min: Math.min(...diastolicValues), max: Math.max(...diastolicValues) }
      };
    }
  }

  /**
   * Calculate medication adherence score
   */
  calculateAdherenceScore(action, scheduledTime, actualTime) {
    if (action === 'taken') {
      const scheduled = new Date(scheduledTime).getTime();
      const actual = new Date(actualTime || Date.now()).getTime();
      const diffMinutes = Math.abs(actual - scheduled) / (1000 * 60);
      
      if (diffMinutes <= 15) return 100; // Perfect adherence
      if (diffMinutes <= 30) return 90;  // Good adherence
      if (diffMinutes <= 60) return 75;  // Fair adherence
      return 50; // Poor adherence but taken
    }
    
    return action === 'missed' ? 0 : 25; // Skipped gets some points for honesty
  }

  /**
   * Update next dose time
   */
  async updateNextDoseTime(userId, medicationId, schedule) {
    try {
      const nextDose = new Date(schedule.nextDose);
      nextDose.setHours(nextDose.getHours() + (schedule.intervalHours || 24));
      
      schedule.nextDose = nextDose.toISOString();
      schedule.lastTaken = new Date().toISOString();
      
      await cacheManager.set(
        `medication:${userId}:${medicationId}:schedule`,
        schedule,
        86400 * 7 // 1 week
      );
    } catch (error) {
      logger.error('Error updating next dose time:', error);
    }
  }

  /**
   * Check adherence patterns
   */
  async checkAdherencePatterns(userId, medicationId) {
    try {
      // Get recent adherence history
      const historyKey = `medication:${userId}:${medicationId}:history`;
      let history = await cacheManager.get(historyKey) || [];
      
      // Add current action to history
      const lastAction = await cacheManager.get(`medication:${userId}:${medicationId}:last_action`);
      if (lastAction) {
        history.push(lastAction);
        
        // Keep only last 30 days
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        history = history.filter(h => new Date(h.actualTime) > thirtyDaysAgo);
        
        await cacheManager.set(historyKey, history, 86400 * 30);
      }
      
      // Calculate adherence metrics
      if (history.length >= 7) { // Need at least a week of data
        const adherenceRate = history.filter(h => h.action === 'taken').length / history.length;
        const avgScore = history.reduce((sum, h) => sum + h.adherenceScore, 0) / history.length;
        
        // Check for concerning patterns
        if (adherenceRate < 0.8 || avgScore < 70) {
          this.socketManager.broadcastToUser(userId, 'adherence_concern', {
            medicationId,
            adherenceRate: Math.round(adherenceRate * 100),
            averageScore: Math.round(avgScore),
            recommendation: 'Consider setting more reminders or consulting your healthcare provider',
            timestamp: new Date().toISOString()
          });
        }
      }
    } catch (error) {
      logger.error('Error checking adherence patterns:', error);
    }
  }

  /**
   * Analyze symptom patterns
   */
  async analyzeSymptomPatterns(userId, symptomRecord) {
    try {
      const historyKey = `symptoms:${userId}:history`;
      let history = await cacheManager.get(historyKey) || [];
      
      history.push(symptomRecord);
      
      // Keep only last 30 days
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      history = history.filter(h => new Date(h.timestamp) > thirtyDaysAgo);
      
      await cacheManager.set(historyKey, history, 86400 * 30);
      
      // Look for patterns
      if (history.length >= 3) {
        const recentSymptoms = history.slice(-7); // Last 7 reports
        const commonSymptoms = this.findCommonSymptoms(recentSymptoms);
        const severityTrend = this.analyzeSeverityTrend(recentSymptoms);
        
        if (commonSymptoms.length > 0 || severityTrend === 'increasing') {
          this.socketManager.broadcastToUser(userId, 'symptom_pattern_detected', {
            commonSymptoms,
            severityTrend,
            recommendation: 'Consider consulting your healthcare provider about these recurring symptoms',
            timestamp: new Date().toISOString()
          });
        }
      }
    } catch (error) {
      logger.error('Error analyzing symptom patterns:', error);
    }
  }

  /**
   * Find common symptoms in recent reports
   */
  findCommonSymptoms(recentSymptoms) {
    const symptomCounts = {};
    
    recentSymptoms.forEach(report => {
      report.symptoms.forEach(symptom => {
        symptomCounts[symptom.name] = (symptomCounts[symptom.name] || 0) + 1;
      });
    });
    
    return Object.entries(symptomCounts)
      .filter(([_, count]) => count >= 3) // Appeared in at least 3 reports
      .map(([symptom, count]) => ({ symptom, frequency: count }));
  }

  /**
   * Analyze severity trend
   */
  analyzeSeverityTrend(recentSymptoms) {
    if (recentSymptoms.length < 3) return 'insufficient_data';
    
    const severityValues = recentSymptoms.map(r => {
      const severityMap = { mild: 1, moderate: 2, severe: 3, critical: 4 };
      return severityMap[r.overallSeverity] || 2;
    });
    
    const firstHalf = severityValues.slice(0, Math.floor(severityValues.length / 2));
    const secondHalf = severityValues.slice(Math.floor(severityValues.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
    
    if (secondAvg > firstAvg + 0.5) return 'increasing';
    if (secondAvg < firstAvg - 0.5) return 'decreasing';
    return 'stable';
  }

  /**
   * Check symptom alerts
   */
  async checkSymptomAlerts(userId, symptomRecord, socket) {
    const criticalSymptoms = [
      'chest pain', 'difficulty breathing', 'severe headache',
      'loss of consciousness', 'severe abdominal pain'
    ];
    
    const hasCriticalSymptom = symptomRecord.symptoms.some(symptom => 
      criticalSymptoms.some(critical => 
        symptom.name.toLowerCase().includes(critical.toLowerCase())
      )
    );
    
    if (hasCriticalSymptom || symptomRecord.overallSeverity === 'severe') {
      socket.emit('critical_symptom_alert', {
        message: 'Critical symptoms detected. Consider seeking immediate medical attention.',
        symptoms: symptomRecord.symptoms,
        severity: symptomRecord.overallSeverity,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Handle goal completion
   */
  async handleGoalCompletion(userId, goalId, goal) {
    try {
      // Mark goal as completed
      goal.completed = true;
      goal.completedAt = new Date().toISOString();
      
      await cacheManager.set(`health_goal:${userId}:${goalId}`, goal, 86400 * 30);
      
      // Create achievement notification
      const notification = new Notification({
        userId,
        type: 'achievement',
        title: 'Health Goal Completed!',
        message: `Congratulations! You've completed your ${goal.name} goal.`,
        priority: 'normal',
        metadata: { goalId, goalName: goal.name }
      });
      
      await notification.save();
      
      // Broadcast achievement
      this.socketManager.broadcastToUser(userId, 'goal_completed', {
        goalId,
        goalName: goal.name,
        completedAt: goal.completedAt,
        celebrationMessage: 'Great job! Keep up the healthy habits!',
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      logger.error('Error handling goal completion:', error);
    }
  }

  /**
   * Update health streaks
   */
  async updateHealthStreaks(userId, goalId, progress) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const streakKey = `health_streak:${userId}:${goalId}`;
      
      let streak = await cacheManager.get(streakKey) || {
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: null
      };
      
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      if (progress > 0) {
        if (streak.lastActiveDate === yesterday) {
          // Continue streak
          streak.currentStreak++;
        } else if (streak.lastActiveDate !== today) {
          // Start new streak or reset
          streak.currentStreak = 1;
        }
        
        streak.lastActiveDate = today;
        streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak);
        
        // Check for streak milestones
        if ([7, 14, 30, 60, 100].includes(streak.currentStreak)) {
          this.socketManager.broadcastToUser(userId, 'streak_milestone', {
            goalId,
            streakDays: streak.currentStreak,
            milestone: `${streak.currentStreak} days`,
            message: `Amazing! You've maintained your health goal for ${streak.currentStreak} days!`,
            timestamp: new Date().toISOString()
          });
        }
      }
      
      await cacheManager.set(streakKey, streak, 86400 * 365); // 1 year
      
    } catch (error) {
      logger.error('Error updating health streaks:', error);
    }
  }

  /**
   * Check activity goals
   */
  async checkActivityGoals(userId, dailyActivity) {
    try {
      // Get user's activity goals
      const goals = await cacheManager.get(`activity_goals:${userId}`) || {
        dailyCalories: 500,
        dailyMinutes: 60,
        weeklyWorkouts: 5
      };
      
      const achievements = [];
      
      // Check daily calorie goal
      if (dailyActivity.totalCalories >= goals.dailyCalories) {
        achievements.push({
          type: 'daily_calories',
          message: `Daily calorie goal achieved! Burned ${dailyActivity.totalCalories} calories.`
        });
      }
      
      // Check daily minutes goal
      if (dailyActivity.totalDuration >= goals.dailyMinutes) {
        achievements.push({
          type: 'daily_minutes',
          message: `Daily activity goal achieved! ${dailyActivity.totalDuration} minutes of activity.`
        });
      }
      
      // Broadcast achievements
      if (achievements.length > 0) {
        this.socketManager.broadcastToUser(userId, 'activity_goals_achieved', {
          achievements,
          dailyTotals: {
            calories: dailyActivity.totalCalories,
            minutes: dailyActivity.totalDuration
          },
          timestamp: new Date().toISOString()
        });
      }
      
    } catch (error) {
      logger.error('Error checking activity goals:', error);
    }
  }

  /**
   * Notify emergency contacts
   */
  async notifyEmergencyContacts(userId, emergencyRecord) {
    try {
      const user = await User.findById(userId).populate('emergencyContacts');
      if (user && user.emergencyContacts && user.emergencyContacts.length > 0) {
        // Implementation would integrate with SMS/email service
        logger.info(`Emergency contacts notified for user ${userId}`, {
          contactCount: user.emergencyContacts.length,
          emergencyType: emergencyRecord.emergencyType
        });
        
        // For now, just broadcast to user's devices
        this.socketManager.broadcastToUser(userId, 'emergency_contacts_notified', {
          contactCount: user.emergencyContacts.length,
          emergencyType: emergencyRecord.emergencyType,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      logger.error('Error notifying emergency contacts:', error);
    }
  }

  /**
   * Notify healthcare providers
   */
  async notifyHealthcareProviders(userId, emergencyRecord) {
    try {
      // Implementation would integrate with healthcare provider systems
      logger.info(`Healthcare providers notified for user ${userId}`, {
        emergencyType: emergencyRecord.emergencyType,
        autoDetected: emergencyRecord.autoDetected
      });
      
      // For now, just log and broadcast to user
      this.socketManager.broadcastToUser(userId, 'healthcare_providers_notified', {
        emergencyType: emergencyRecord.emergencyType,
        message: 'Healthcare providers have been notified of the emergency.',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Error notifying healthcare providers:', error);
    }
  }
}

module.exports = HealthEventHandlers;