const PatientManagementService = require('../services/patientManagementService');
const { logger } = require('../utils/logger');
const yup = require('yup');

// Initialize the service
const patientService = new PatientManagementService();

/**
 * Create a new patient
 */
exports.createPatient = async (req, res) => {
  try {
    const patientData = req.body;
    
    // Validate required fields
    if (!patientData.name || !patientData.age || !patientData.gender) {
      return res.status(400).json({
        success: false,
        message: 'Name, age, and gender are required fields'
      });
    }

    const patient = await patientService.createPatient(patientData);
    
    res.status(201).json({
      success: true,
      data: {
        patient,
        message: 'Patient created successfully'
      }
    });
  } catch (error) {
    logger.error('Create patient error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to create patient',
      error: error.message
    });
  }
};

/**
 * Get patient by ID
 */
exports.getPatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const patient = await patientService.getPatient(patientId);
    
    res.json({
      success: true,
      data: {
        patient
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Get patient error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get patient',
      error: error.message
    });
  }
};

/**
 * Update patient information
 */
exports.updatePatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    const updateData = req.body;
    
    const patient = await patientService.updatePatient(patientId, updateData);
    
    res.json({
      success: true,
      data: {
        patient,
        message: 'Patient updated successfully'
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Update patient error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to update patient',
      error: error.message
    });
  }
};

/**
 * Get all patients with pagination
 */
exports.getAllPatients = async (req, res) => {
  try {
    const { limit, offset, sortBy, sortOrder } = req.query;
    
    const options = {
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
      sortBy: sortBy || 'name',
      sortOrder: sortOrder || 'asc'
    };

    const result = await patientService.getAllPatients(options);
    
    res.json({
      success: true,
      data: {
        patients: result.patients,
        total: result.total,
        pagination: {
          limit: options.limit,
          offset: options.offset,
          hasMore: result.hasMore
        }
      }
    });
  } catch (error) {
    logger.error('Get all patients error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get patients',
      error: error.message
    });
  }
};

/**
 * Search patients
 */
exports.searchPatients = async (req, res) => {
  try {
    const { query } = req.query;
    const filters = {
      age: req.query.age ? parseInt(req.query.age) : undefined,
      gender: req.query.gender,
      prakriti: req.query.prakriti
    };
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const results = await patientService.searchPatients(query, filters);
    
    res.json({
      success: true,
      data: {
        patients: results,
        total: results.length,
        query,
        filters
      }
    });
  } catch (error) {
    logger.error('Search patients error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to search patients',
      error: error.message
    });
  }
};

/**
 * Add consultation to patient
 */
exports.addConsultation = async (req, res) => {
  try {
    const { patientId } = req.params;
    const consultationData = req.body;
    
    // Validate required fields
    if (!consultationData.practitioner || !consultationData.chiefComplaint) {
      return res.status(400).json({
        success: false,
        message: 'Practitioner and chief complaint are required'
      });
    }

    const consultation = patientService.addConsultation(patientId, consultationData);
    
    res.status(201).json({
      success: true,
      data: {
        consultation,
        message: 'Consultation added successfully'
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Add consultation error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to add consultation',
      error: error.message
    });
  }
};

/**
 * Add diet plan to patient
 */
exports.addDietPlan = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { dietPlan } = req.body;
    
    if (!dietPlan) {
      return res.status(400).json({
        success: false,
        message: 'Diet plan data is required'
      });
    }

    const planRecord = patientService.addDietPlan(patientId, dietPlan);
    
    res.status(201).json({
      success: true,
      data: {
        planRecord,
        message: 'Diet plan added successfully'
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Add diet plan error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to add diet plan',
      error: error.message
    });
  }
};

/**
 * Add progress entry
 */
exports.addProgressEntry = async (req, res) => {
  try {
    const { patientId } = req.params;
    const progressData = req.body;
    
    // Validate required fields
    if (!progressData.type || !progressData.description) {
      return res.status(400).json({
        success: false,
        message: 'Progress type and description are required'
      });
    }

    if (!['symptom', 'improvement', 'side_effect', 'adherence'].includes(progressData.type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid progress type. Must be symptom, improvement, side_effect, or adherence'
      });
    }

    const entry = patientService.addProgressEntry(patientId, progressData);
    
    res.status(201).json({
      success: true,
      data: {
        entry,
        message: 'Progress entry added successfully'
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Add progress entry error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to add progress entry',
      error: error.message
    });
  }
};

/**
 * Get patient health analytics
 */
exports.getHealthAnalytics = async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const analytics = await patientService.getHealthAnalytics(patientId);
    
    res.json({
      success: true,
      data: {
        analytics,
        patientId,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Get health analytics error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get health analytics',
      error: error.message
    });
  }
};

/**
 * Generate personalized recommendations
 */
exports.getPersonalizedRecommendations = async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const recommendations = await patientService.generatePersonalizedRecommendations(patientId);
    
    res.json({
      success: true,
      data: {
        recommendations,
        patientId,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Get personalized recommendations error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to generate recommendations',
      error: error.message
    });
  }
};

/**
 * Get patient consultations
 */
exports.getPatientConsultations = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { limit, offset } = req.query;
    
    const patient = await patientService.getPatient(patientId);
    const consultations = patient.consultations;
    
    // Apply pagination
    const limitNum = parseInt(limit) || 10;
    const offsetNum = parseInt(offset) || 0;
    const paginatedConsultations = consultations.slice(offsetNum, offsetNum + limitNum);
    
    res.json({
      success: true,
      data: {
        consultations: paginatedConsultations,
        total: consultations.length,
        pagination: {
          limit: limitNum,
          offset: offsetNum,
          hasMore: offsetNum + limitNum < consultations.length
        }
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Get patient consultations error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get consultations',
      error: error.message
    });
  }
};

/**
 * Get patient diet plans
 */
exports.getPatientDietPlans = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { status } = req.query;
    
    const patient = await patientService.getPatient(patientId);
    let dietPlans = patient.dietPlans;
    
    // Filter by status if provided
    if (status) {
      dietPlans = dietPlans.filter(plan => plan.status === status);
    }
    
    res.json({
      success: true,
      data: {
        dietPlans,
        total: dietPlans.length,
        filters: { status }
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Get patient diet plans error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get diet plans',
      error: error.message
    });
  }
};

/**
 * Get patient progress tracking
 */
exports.getPatientProgress = async (req, res) => {
  try {
    const { patientId } = req.params;
    const { type, limit } = req.query;
    
    const patient = await patientService.getPatient(patientId);
    const progressTracking = patient.progressTracking;
    
    let result = progressTracking;
    
    // Filter by type if provided
    if (type && progressTracking[type]) {
      const limitNum = parseInt(limit) || 50;
      result = {
        [type]: progressTracking[type].slice(-limitNum)
      };
    }
    
    res.json({
      success: true,
      data: {
        progress: result,
        filters: { type, limit }
      }
    });
  } catch (error) {
    if (error.message === 'Patient not found') {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    logger.error('Get patient progress error', { patientId: req.params.patientId, error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get patient progress',
      error: error.message
    });
  }
};