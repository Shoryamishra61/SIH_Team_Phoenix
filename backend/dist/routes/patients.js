const express = require('express');
const router = express.Router();
const patientController = require('../controllers/patientController');

// Patient CRUD operations
router.post('/', patientController.createPatient);
router.get('/', patientController.getAllPatients);
router.get('/search', patientController.searchPatients);
router.get('/:patientId', patientController.getPatient);
router.put('/:patientId', patientController.updatePatient);

// Consultation management
router.post('/:patientId/consultations', patientController.addConsultation);
router.get('/:patientId/consultations', patientController.getPatientConsultations);

// Diet plan management
router.post('/:patientId/diet-plans', patientController.addDietPlan);
router.get('/:patientId/diet-plans', patientController.getPatientDietPlans);

// Progress tracking
router.post('/:patientId/progress', patientController.addProgressEntry);
router.get('/:patientId/progress', patientController.getPatientProgress);

// Analytics and recommendations
router.get('/:patientId/analytics', patientController.getHealthAnalytics);
router.get('/:patientId/recommendations', patientController.getPersonalizedRecommendations);

module.exports = router;