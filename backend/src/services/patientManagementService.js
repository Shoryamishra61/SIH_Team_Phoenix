const { logger } = require('../utils/logger');
const AyurvedicDatabaseService = require('./ayurvedicDatabaseService');
const Patient = require('../models/Patient.ts'); // Explicitly specify .ts extension

/**
 * Comprehensive Patient Management Service
 * Holistic health tracking with Ayurvedic principles
 */
class PatientManagementService {
  constructor() {
    this.ayurvedicDB = new AyurvedicDatabaseService();
    // Removed in-memory patient storage
  }

  /**
   * Create a new patient profile
   */
  async createPatient(patientData) {
    try {
      const patient = {
        id: this.generatePatientId(),
        personalInfo: {
          name: patientData.name,
          age: patientData.age,
          gender: patientData.gender,
          contact: patientData.contact,
          address: patientData.address,
          emergencyContact: patientData.emergencyContact
        },
        ayurvedicProfile: {
          prakriti: patientData.prakriti || this.assessPrakriti(patientData.constitution),
          vikriti: patientData.vikriti || 'Balanced',
          agni: patientData.agni || 'Sama',
          ojas: patientData.ojas || 'Normal',
          constitution: patientData.constitution || {}
        },
        medicalHistory: {
          currentConditions: patientData.currentConditions || [],
          pastIllnesses: patientData.pastIllnesses || [],
          surgeries: patientData.surgeries || [],
          allergies: patientData.allergies || [],
          medications: patientData.medications || [],
          familyHistory: patientData.familyHistory || []
        },
        lifestyle: {
          diet: patientData.diet || 'Mixed',
          exercise: patientData.exercise || 'Moderate',
          sleep: patientData.sleep || '7-8 hours',
          stress: patientData.stress || 'Low',
          occupation: patientData.occupation || '',
          habits: patientData.habits || []
        },
        vitalSigns: {
          height: patientData.height,
          weight: patientData.weight,
          bmi: this.calculateBMI(patientData.weight, patientData.height),
          bloodPressure: patientData.bloodPressure,
          pulse: patientData.pulse,
          temperature: patientData.temperature
        },
        treatmentHistory: [],
        dietPlans: [],
        consultations: [],
        progressTracking: {
          symptoms: [],
          improvements: [],
          sideEffects: [],
          adherence: []
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Save patient to database
      const newPatient = await Patient.create(patient);
      logger.info('Patient created successfully', { patientId: newPatient.id });
      return newPatient;
    } catch (error) {
      logger.error('Failed to create patient', { error: error.message });
      throw error;
    }
  }

  /**
   * Get patient by ID
   */
  async getPatient(patientId) {
    const patient = await Patient.findById(patientId);
    if (!patient) {
      throw new Error('Patient not found');
    }
    return patient;
  }

  /**
   * Update patient information
   */
  async updatePatient(patientId, updateData) {
    try {
      const patient = await Patient.findByIdAndUpdate(patientId, { $set: updateData, updatedAt: new Date().toISOString() }, { new: true });
      if (!patient) {
        throw new Error('Patient not found');
      }
      logger.info('Patient updated successfully', { patientId });
      return patient;
    } catch (error) {
      logger.error('Failed to update patient', { patientId, error: error.message });
      throw error;
    }
  }

  /**
   * Add consultation record
   */
  async addConsultation(patientId, consultationData) {
    try {
      const patient = await this.getPatient(patientId);
      
      const consultation = {
        id: this.generateConsultationId(),
        date: new Date().toISOString(),
        practitioner: consultationData.practitioner,
        chiefComplaint: consultationData.chiefComplaint,
        symptoms: consultationData.symptoms || [],
        examination: {
          pulse: consultationData.pulse,
          tongue: consultationData.tongue,
          eyes: consultationData.eyes,
          skin: consultationData.skin,
          general: consultationData.general
        },
        diagnosis: {
          ayurvedic: consultationData.ayurvedicDiagnosis,
          modern: consultationData.modernDiagnosis,
          dosha: consultationData.doshaImbalance
        },
        treatment: {
          medicines: consultationData.medicines || [],
          therapies: consultationData.therapies || [],
          lifestyle: consultationData.lifestyleRecommendations || [],
          diet: consultationData.dietRecommendations || []
        },
        followUp: consultationData.followUp,
        notes: consultationData.notes
      };

      patient.consultations.push(consultation);
      patient.updatedAt = new Date().toISOString();
      await patient.save();
      
      logger.info('Consultation added', { patientId, consultationId: consultation.id });
      return consultation;
    } catch (error) {
      logger.error('Failed to add consultation', { patientId, error: error.message });
      throw error;
    }
  }

  /**
   * Add diet plan to patient
   */
  async addDietPlan(patientId, dietPlan) {
    try {
      const patient = await this.getPatient(patientId);
      
      const planRecord = {
        id: this.generateDietPlanId(),
        createdAt: new Date().toISOString(),
        plan: dietPlan,
        status: 'Active',
        adherence: [],
        feedback: []
      };

      patient.dietPlans.push(planRecord);
      patient.updatedAt = new Date().toISOString();
      await patient.save();
      
      logger.info('Diet plan added to patient', { patientId, planId: planRecord.id });
      return planRecord;
    } catch (error) {
      logger.error('Failed to add diet plan', { patientId, error: error.message });
      throw error;
    }
  }

  /**
   * Track patient progress
   */
  async addProgressEntry(patientId, progressData) {
    try {
      const patient = await this.getPatient(patientId);
      
      const entry = {
        id: this.generateProgressId(),
        date: new Date().toISOString(),
        type: progressData.type, // 'symptom', 'improvement', 'side_effect', 'adherence'
        description: progressData.description,
        severity: progressData.severity, // 1-10 scale
        notes: progressData.notes,
        attachments: progressData.attachments || []
      };

      if (progressData.type === 'symptom') {
        patient.progressTracking.symptoms.push(entry);
      } else if (progressData.type === 'improvement') {
        patient.progressTracking.improvements.push(entry);
      } else if (progressData.type === 'side_effect') {
        patient.progressTracking.sideEffects.push(entry);
      } else if (progressData.type === 'adherence') {
        patient.progressTracking.adherence.push(entry);
      }

      patient.updatedAt = new Date().toISOString();
      await patient.save();
      
      logger.info('Progress entry added', { patientId, entryId: entry.id, type: progressData.type });
      return entry;
    } catch (error) {
      logger.error('Failed to add progress entry', { patientId, error: error.message });
      throw error;
    }
  }

  /**
   * Get patient health analytics
   */
  async getHealthAnalytics(patientId) {
    try {
      const patient = await this.getPatient(patientId);
      
      const analytics = {
        overview: {
          totalConsultations: patient.consultations.length,
          activeDietPlans: patient.dietPlans.filter(p => p.status === 'Active').length,
          lastConsultation: patient.consultations[patient.consultations.length - 1]?.date,
          currentDosha: patient.ayurvedicProfile.vikriti
        },
        progressTrends: {
          symptoms: this.analyzeSymptomTrends(patient.progressTracking.symptoms),
          improvements: this.analyzeImprovementTrends(patient.progressTracking.improvements),
          adherence: this.calculateAdherenceRate(patient.progressTracking.adherence)
        },
        riskFactors: this.assessRiskFactors(patient),
        recommendations: this.generateHealthRecommendations(patient)
      };

      return analytics;
    } catch (error) {
      logger.error('Failed to generate health analytics', { patientId, error: error.message });
      throw error;
    }
  }

  /**
   * Search patients
   */
  async searchPatients(query, filters = {}) {
    const results = [];
    const searchTerm = query.toLowerCase();

    // Fetch all patients from the database
    const patients = await Patient.find({});

    for (const patient of patients) {
      let matches = false;

      // Search by name, contact, or ID
      if (patient.personalInfo.name.toLowerCase().includes(searchTerm) ||
          patient.personalInfo.contact?.includes(searchTerm) ||
          patient.id.includes(searchTerm)) {
        matches = true;
      }

      // Apply filters
      if (filters.age && patient.personalInfo.age !== filters.age) matches = false;
      if (filters.gender && patient.personalInfo.gender !== filters.gender) matches = false;
      if (filters.prakriti && patient.ayurvedicProfile.prakriti !== filters.prakriti) matches = false;

      if (matches) {
        results.push({
          id: patient.id,
          name: patient.personalInfo.name,
          age: patient.personalInfo.age,
          gender: patient.personalInfo.gender,
          prakriti: patient.ayurvedicProfile.prakriti,
          lastConsultation: patient.consultations[patient.consultations.length - 1]?.date,
          status: this.getPatientStatus(patient)
        });
      }
    }

    return results;
  }

  /**
   * Generate personalized recommendations
   */
  async generatePersonalizedRecommendations(patientId) {
    try {
      const patient = await this.getPatient(patientId);
      const recommendations = {
        dietary: [],
        lifestyle: [],
        therapeutic: [],
        preventive: []
      };

      // Dietary recommendations based on prakriti
      const doshaItems = this.ayurvedicDB.getByDosha(patient.ayurvedicProfile.prakriti, { limit: 10 });
      recommendations.dietary = doshaItems.map(item => ({
        item: item.name,
        category: item.category,
        benefit: item.properties.modernBenefits[0],
        usage: item.usage.preparation[0]
      }));

      // Lifestyle recommendations
      recommendations.lifestyle = this.getLifestyleRecommendations(patient);

      // Therapeutic recommendations
      if (patient.medicalHistory.currentConditions.length > 0) {
        recommendations.therapeutic = this.getTherapeuticRecommendations(patient);
      }

      // Preventive recommendations
      recommendations.preventive = this.getPreventiveRecommendations(patient);

      return recommendations;
    } catch (error) {
      logger.error('Failed to generate recommendations', { patientId, error: error.message });
      throw error;
    }
  }

  // Helper methods
  generatePatientId() {
    return 'PAT_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  generateConsultationId() {
    return 'CON_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  generateDietPlanId() {
    return 'DP_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  generateProgressId() {
    return 'PRG_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  calculateBMI(weight, height) {
    if (!weight || !height) return null;
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
  }

  assessPrakriti(patient) {
    if (!patient.ayurvedicProfile.constitution) return 'Pitta'; // Default
    
    const constitution = patient.ayurvedicProfile.constitution;
    const scores = {
      vata: constitution.vata || 0,
      pitta: constitution.pitta || 0,
      kapha: constitution.kapha || 0
    };

    return Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
  }

  analyzeSymptomTrends(symptoms) {
    if (!symptoms.length) return { trend: 'stable', severity: 0 };
    
    const recent = symptoms.slice(-5);
    const avgSeverity = recent.reduce((sum, s) => sum + s.severity, 0) / recent.length;
    
    return {
      trend: recent.length > 1 && recent[recent.length - 1].severity > recent[0].severity ? 'worsening' : 'improving',
      severity: avgSeverity
    };
  }

  analyzeImprovementTrends(improvements) {
    if (!improvements.length) return { count: 0, recent: 0 };
    
    const lastWeek = improvements.filter(i => 
      new Date(i.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    );
    
    return {
      count: improvements.length,
      recent: lastWeek.length
    };
  }

  calculateAdherenceRate(adherenceEntries) {
    if (!adherenceEntries.length) return 0;
    
    const totalEntries = adherenceEntries.length;
    const positiveEntries = adherenceEntries.filter(e => e.severity >= 7).length;
    
    return Math.round((positiveEntries / totalEntries) * 100);
  }

  assessRiskFactors(patient) {
    const risks = [];
    
    if (patient.vitalSigns.bmi > 30) risks.push('Obesity');
    if (patient.personalInfo.age > 60) risks.push('Advanced age');
    if (patient.medicalHistory.familyHistory.includes('Diabetes')) risks.push('Genetic predisposition');
    if (patient.lifestyle.stress === 'High') risks.push('High stress levels');
    
    return risks;
  }

  generateHealthRecommendations(patient) {
    const recommendations = [];
    
    if (patient.vitalSigns.bmi > 25) {
      recommendations.push('Consider weight management program');
    }
    
    if (patient.lifestyle.exercise === 'Low') {
      recommendations.push('Increase physical activity');
    }
    
    if (patient.ayurvedicProfile.agni === 'Manda') {
      recommendations.push('Focus on digestive fire improvement');
    }
    
    return recommendations;
  }

  getLifestyleRecommendations(patient) {
    const recommendations = [];
    const prakriti = patient.ayurvedicProfile.prakriti.toLowerCase();
    
    if (prakriti === 'vata') {
      recommendations.push('Regular sleep schedule', 'Warm oil massage', 'Avoid cold foods');
    } else if (prakriti === 'pitta') {
      recommendations.push('Avoid excessive heat', 'Cool environment', 'Moderate exercise');
    } else if (prakriti === 'kapha') {
      recommendations.push('Regular vigorous exercise', 'Avoid heavy foods', 'Stay active');
    }
    
    return recommendations;
  }

  getTherapeuticRecommendations(patient) {
    const recommendations = [];
    const conditions = patient.medicalHistory.currentConditions;
    
    conditions.forEach(condition => {
      const therapeuticItems = this.ayurvedicDB.getByTherapeuticProperty(condition, { limit: 3 });
      recommendations.push(...therapeuticItems.map(item => ({
        condition,
        remedy: item.name,
        usage: item.usage.dosage
      })));
    });
    
    return recommendations;
  }

  getPreventiveRecommendations(patient) {
    const recommendations = [];
    const age = patient.personalInfo.age;
    
    if (age > 40) {
      recommendations.push('Regular health checkups', 'Bone density monitoring');
    }
    
    if (age > 50) {
      recommendations.push('Cardiovascular screening', 'Diabetes prevention');
    }
    
    return recommendations;
  }

  getPatientStatus(patient) {
    const lastConsultation = patient.consultations[patient.consultations.length - 1];
    if (!lastConsultation) return 'New';
    
    const daysSinceLastConsultation = Math.floor(
      (Date.now() - new Date(lastConsultation.date).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysSinceLastConsultation < 7) return 'Active';
    if (daysSinceLastConsultation < 30) return 'Follow-up Due';
    return 'Inactive';
  }

  /**
   * Get all patients with pagination
   */
  async getAllPatients(options = {}) {
    const { limit = 50, offset = 0, sortBy = 'name', sortOrder = 'asc' } = options;
    
    const patients = await Patient.find({})
      .skip(offset)
      .limit(limit)
      .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 });

    const total = await Patient.countDocuments({});

    return {
      patients,
      total,
      hasMore: offset + limit < total
    };
  }
}

module.exports = PatientManagementService;