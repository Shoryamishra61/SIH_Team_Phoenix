const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HealthRecord = require('../models/HealthRecord');
const MealPlan = require('../models/MealPlan');
const logger = require('../utils/logger');

class WebSocketService {
  constructor() {
    this.io = null;
    this.connectedUsers = new Map();
    this.userRooms = new Map();
    this.healthDataStreams = new Map();
  }

  initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
      },
      transports: ['websocket', 'polling'],
      pingTimeout: 60000,
      pingInterval: 25000
    });

    // Authentication middleware
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
        
        if (!token) {
          return next(new Error('Authentication token required'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user) {
          return next(new Error('User not found'));
        }

        socket.userId = user._id.toString();
        socket.user = user;
        next();
      } catch (error) {
        logger.error('WebSocket authentication error:', error);
        next(new Error('Invalid authentication token'));
      }
    });

    this.setupEventHandlers();
    logger.info('WebSocket service initialized');
  }

  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      this.handleConnection(socket);
    });
  }

  handleConnection(socket) {
    const userId = socket.userId;
    logger.info(`User ${userId} connected via WebSocket`);

    // Store user connection
    this.connectedUsers.set(userId, {
      socket,
      user: socket.user,
      connectedAt: new Date(),
      lastActivity: new Date()
    });

    // Join user-specific room
    socket.join(`user:${userId}`);
    
    // Join role-based rooms
    if (socket.user.role === 'doctor') {
      socket.join('doctors');
    } else if (socket.user.role === 'patient') {
      socket.join('patients');
    }

    // Send connection confirmation
    socket.emit('connected', {
      userId,
      timestamp: new Date(),
      message: 'WebSocket connection established'
    });

    // Handle health data streaming
    socket.on('start_health_monitoring', (data) => {
      this.startHealthMonitoring(socket, data);
    });

    socket.on('stop_health_monitoring', () => {
      this.stopHealthMonitoring(socket);
    });

    // Handle real-time health data updates
    socket.on('health_data_update', (data) => {
      this.handleHealthDataUpdate(socket, data);
    });

    // Handle meal logging
    socket.on('meal_logged', (data) => {
      this.handleMealLogged(socket, data);
    });

    // Handle nutrition tracking
    socket.on('nutrition_update', (data) => {
      this.handleNutritionUpdate(socket, data);
    });

    // Handle emergency alerts
    socket.on('emergency_alert', (data) => {
      this.handleEmergencyAlert(socket, data);
    });

    // Handle chat messages (doctor-patient communication)
    socket.on('send_message', (data) => {
      this.handleChatMessage(socket, data);
    });

    // Handle typing indicators
    socket.on('typing_start', (data) => {
      this.handleTypingStart(socket, data);
    });

    socket.on('typing_stop', (data) => {
      this.handleTypingStop(socket, data);
    });

    // Handle user presence
    socket.on('update_presence', (data) => {
      this.updateUserPresence(socket, data);
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      this.handleDisconnection(socket, reason);
    });

    // Handle errors
    socket.on('error', (error) => {
      logger.error(`WebSocket error for user ${userId}:`, error);
    });
  }

  async startHealthMonitoring(socket, data) {
    const userId = socket.userId;
    const { metrics = ['heartRate', 'bloodPressure', 'bloodSugar', 'weight'] } = data;

    try {
      // Store monitoring preferences
      this.healthDataStreams.set(userId, {
        metrics,
        startTime: new Date(),
        isActive: true
      });

      // Get latest health data
      const latestData = await HealthRecord.findOne({ userId })
        .sort({ createdAt: -1 })
        .select(metrics.join(' ') + ' createdAt');

      socket.emit('health_monitoring_started', {
        metrics,
        latestData,
        timestamp: new Date()
      });

      logger.info(`Health monitoring started for user ${userId}`);
    } catch (error) {
      logger.error('Error starting health monitoring:', error);
      socket.emit('error', { message: 'Failed to start health monitoring' });
    }
  }

  stopHealthMonitoring(socket) {
    const userId = socket.userId;
    
    if (this.healthDataStreams.has(userId)) {
      this.healthDataStreams.delete(userId);
      socket.emit('health_monitoring_stopped', {
        timestamp: new Date()
      });
      logger.info(`Health monitoring stopped for user ${userId}`);
    }
  }

  async handleHealthDataUpdate(socket, data) {
    const userId = socket.userId;
    
    try {
      // Validate and sanitize health data
      const validatedData = this.validateHealthData(data);
      
      // Save to database
      const healthRecord = new HealthRecord({
        userId,
        ...validatedData,
        timestamp: new Date()
      });
      
      await healthRecord.save();

      // Broadcast to user's connected devices
      this.io.to(`user:${userId}`).emit('health_data_updated', {
        data: validatedData,
        timestamp: healthRecord.timestamp
      });

      // Check for alerts and notify doctors if needed
      await this.checkHealthAlerts(userId, validatedData);

      logger.info(`Health data updated for user ${userId}`);
    } catch (error) {
      logger.error('Error handling health data update:', error);
      socket.emit('error', { message: 'Failed to update health data' });
    }
  }

  async handleMealLogged(socket, data) {
    const userId = socket.userId;
    
    try {
      const { mealType, foods, totalCalories, macros } = data;
      
      // Broadcast meal update to user's devices
      this.io.to(`user:${userId}`).emit('meal_logged', {
        mealType,
        foods,
        totalCalories,
        macros,
        timestamp: new Date()
      });

      // Update daily nutrition progress
      this.io.to(`user:${userId}`).emit('nutrition_progress_updated', {
        dailyProgress: await this.calculateDailyNutritionProgress(userId),
        timestamp: new Date()
      });

      logger.info(`Meal logged for user ${userId}`);
    } catch (error) {
      logger.error('Error handling meal logged:', error);
      socket.emit('error', { message: 'Failed to log meal' });
    }
  }

  async handleNutritionUpdate(socket, data) {
    const userId = socket.userId;
    
    try {
      // Broadcast nutrition update
      this.io.to(`user:${userId}`).emit('nutrition_updated', {
        ...data,
        timestamp: new Date()
      });

      logger.info(`Nutrition data updated for user ${userId}`);
    } catch (error) {
      logger.error('Error handling nutrition update:', error);
      socket.emit('error', { message: 'Failed to update nutrition data' });
    }
  }

  async handleEmergencyAlert(socket, data) {
    const userId = socket.userId;
    
    try {
      const { type, severity, message, vitals } = data;
      
      const alertData = {
        userId,
        type,
        severity,
        message,
        vitals,
        timestamp: new Date()
      };

      // Notify all doctors immediately
      this.io.to('doctors').emit('emergency_alert', alertData);
      
      // Notify user's devices
      this.io.to(`user:${userId}`).emit('emergency_alert_sent', alertData);

      logger.warn(`Emergency alert from user ${userId}: ${type} - ${severity}`);
    } catch (error) {
      logger.error('Error handling emergency alert:', error);
      socket.emit('error', { message: 'Failed to send emergency alert' });
    }
  }

  async handleChatMessage(socket, data) {
    const senderId = socket.userId;
    const { recipientId, message, type = 'text' } = data;
    
    try {
      const messageData = {
        senderId,
        recipientId,
        message,
        type,
        timestamp: new Date()
      };

      // Send to recipient
      this.io.to(`user:${recipientId}`).emit('message_received', messageData);
      
      // Confirm to sender
      socket.emit('message_sent', messageData);

      logger.info(`Message sent from ${senderId} to ${recipientId}`);
    } catch (error) {
      logger.error('Error handling chat message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  }

  handleTypingStart(socket, data) {
    const { recipientId } = data;
    this.io.to(`user:${recipientId}`).emit('user_typing', {
      userId: socket.userId,
      isTyping: true
    });
  }

  handleTypingStop(socket, data) {
    const { recipientId } = data;
    this.io.to(`user:${recipientId}`).emit('user_typing', {
      userId: socket.userId,
      isTyping: false
    });
  }

  updateUserPresence(socket, data) {
    const userId = socket.userId;
    const { status = 'online' } = data;
    
    if (this.connectedUsers.has(userId)) {
      const userConnection = this.connectedUsers.get(userId);
      userConnection.lastActivity = new Date();
      userConnection.status = status;
      
      // Broadcast presence update
      socket.broadcast.emit('user_presence_updated', {
        userId,
        status,
        lastActivity: userConnection.lastActivity
      });
    }
  }

  handleDisconnection(socket, reason) {
    const userId = socket.userId;
    
    // Clean up user data
    this.connectedUsers.delete(userId);
    this.healthDataStreams.delete(userId);
    
    // Broadcast user offline status
    socket.broadcast.emit('user_presence_updated', {
      userId,
      status: 'offline',
      lastActivity: new Date()
    });

    logger.info(`User ${userId} disconnected: ${reason}`);
  }

  // Utility methods
  validateHealthData(data) {
    const validatedData = {};
    
    if (data.heartRate && data.heartRate >= 30 && data.heartRate <= 250) {
      validatedData.heartRate = data.heartRate;
    }
    
    if (data.bloodPressure && data.bloodPressure.systolic && data.bloodPressure.diastolic) {
      if (data.bloodPressure.systolic >= 70 && data.bloodPressure.systolic <= 250 &&
          data.bloodPressure.diastolic >= 40 && data.bloodPressure.diastolic <= 150) {
        validatedData.bloodPressure = data.bloodPressure;
      }
    }
    
    if (data.bloodSugar && data.bloodSugar >= 20 && data.bloodSugar <= 600) {
      validatedData.bloodSugar = data.bloodSugar;
    }
    
    if (data.weight && data.weight >= 20 && data.weight <= 500) {
      validatedData.weight = data.weight;
    }
    
    if (data.temperature && data.temperature >= 90 && data.temperature <= 110) {
      validatedData.temperature = data.temperature;
    }
    
    return validatedData;
  }

  async checkHealthAlerts(userId, healthData) {
    const alerts = [];
    
    // Check for critical values
    if (healthData.heartRate) {
      if (healthData.heartRate > 100 || healthData.heartRate < 60) {
        alerts.push({
          type: 'heart_rate_abnormal',
          severity: healthData.heartRate > 120 || healthData.heartRate < 50 ? 'high' : 'medium',
          value: healthData.heartRate
        });
      }
    }
    
    if (healthData.bloodPressure) {
      const { systolic, diastolic } = healthData.bloodPressure;
      if (systolic > 140 || diastolic > 90) {
        alerts.push({
          type: 'blood_pressure_high',
          severity: systolic > 180 || diastolic > 110 ? 'high' : 'medium',
          value: healthData.bloodPressure
        });
      }
    }
    
    if (healthData.bloodSugar) {
      if (healthData.bloodSugar > 200 || healthData.bloodSugar < 70) {
        alerts.push({
          type: 'blood_sugar_abnormal',
          severity: healthData.bloodSugar > 300 || healthData.bloodSugar < 50 ? 'high' : 'medium',
          value: healthData.bloodSugar
        });
      }
    }
    
    // Send alerts to doctors if any critical values found
    if (alerts.length > 0) {
      this.io.to('doctors').emit('health_alert', {
        userId,
        alerts,
        timestamp: new Date()
      });
    }
  }

  async calculateDailyNutritionProgress(userId) {
    // This would calculate daily nutrition progress
    // Implementation depends on your meal tracking system
    return {
      calories: { consumed: 1800, target: 2000 },
      protein: { consumed: 120, target: 150 },
      carbs: { consumed: 200, target: 250 },
      fat: { consumed: 60, target: 70 }
    };
  }

  // Public methods for external use
  broadcastToUser(userId, event, data) {
    if (this.io) {
      this.io.to(`user:${userId}`).emit(event, data);
    }
  }

  broadcastToRole(role, event, data) {
    if (this.io) {
      this.io.to(role + 's').emit(event, data);
    }
  }

  getConnectedUsers() {
    return Array.from(this.connectedUsers.keys());
  }

  isUserConnected(userId) {
    return this.connectedUsers.has(userId);
  }
}

module.exports = new WebSocketService();