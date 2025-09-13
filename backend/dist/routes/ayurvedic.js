const express = require('express');
const router = express.Router();
const ayurvedicController = require('../controllers/ayurvedicController');

// Search and discovery routes
router.get('/search', ayurvedicController.searchItems);
router.get('/categories', ayurvedicController.getCategories);
router.get('/statistics', ayurvedicController.getStatistics);
router.get('/recommendations', ayurvedicController.getRecommendations);

// Category-based routes
router.get('/category/:category', ayurvedicController.getItemsByCategory);

// Dosha-based routes
router.get('/dosha/:dosha', ayurvedicController.getItemsByDosha);

// Therapeutic property routes
router.get('/therapeutic/:property', ayurvedicController.getItemsByTherapeutic);

// Meal recommendation routes
router.get('/meal-recommendations/:dosha/:mealType', ayurvedicController.generateMealRecommendations);

// Item details
router.get('/item/:itemId', ayurvedicController.getItemById);

// Nutritional analysis
router.post('/nutritional-analysis', ayurvedicController.getNutritionalAnalysis);

module.exports = router;