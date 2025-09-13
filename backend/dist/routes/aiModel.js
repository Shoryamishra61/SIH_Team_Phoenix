const express = require('express');
const router = express.Router();
const aiModelController = require('../controllers/aiModelController');

// AI-powered meal planning
router.post('/meal-plan', aiModelController.generateAIMealPlan);

// Food recommendations and scoring
router.get('/food-recommendations', aiModelController.getAIFoodRecommendations);
router.post('/food-score', aiModelController.calculateFoodScore);
router.post('/batch-analysis', aiModelController.batchFoodAnalysis);

// AI insights and analysis
router.post('/insights', aiModelController.getAIInsights);

// Seasonal recommendations
router.get('/seasonal-recommendations', aiModelController.getSeasonalRecommendations);

// Model information
router.get('/model-info', aiModelController.getAIModelInfo);

module.exports = router;