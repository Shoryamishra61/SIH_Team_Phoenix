const express = require('express');
const nutritionController = require('../controllers/nutritionController');
const auth = require('../middleware/auth');
const {
  generalLimiter,
  strictLimiter,
  createRateLimit,
  validateMealPlan,
  validatePagination,
  validateDateRange,
  validateObjectId,
  sanitizeInput,
  securityHeaders,
  requestLogger
} = require('../middleware/validation');
const logger = require('../utils/logger');

const router = express.Router();

// AI-specific rate limiter for expensive operations
const aiLimiter = createRateLimit(
  60 * 60 * 1000, // 1 hour
  10, // 10 AI requests per hour
  'Too many AI meal plan requests, please try again later'
);

// Additional validation for nutrition-specific operations
const { body, query, param } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');

const validateNutritionQuery = [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters'),
  query('category')
    .optional()
    .isIn(['fruits', 'vegetables', 'grains', 'protein', 'dairy', 'fats', 'beverages'])
    .withMessage('Invalid food category'),
  handleValidationErrors
];

const validateServingCalculation = [
  body('foodId')
    .isMongoId()
    .withMessage('Invalid food ID'),
  body('servingSize')
    .isFloat({ min: 0.1, max: 1000 })
    .withMessage('Serving size must be between 0.1 and 1000'),
  body('servingUnit')
    .isIn(['g', 'kg', 'oz', 'lb', 'cup', 'tbsp', 'tsp', 'piece', 'slice'])
    .withMessage('Invalid serving unit'),
  handleValidationErrors
];

const validateMealAnalysis = [
  body('foods')
    .isArray({ min: 1 })
    .withMessage('Foods array is required and must not be empty'),
  body('foods.*.foodId')
    .isMongoId()
    .withMessage('Invalid food ID'),
  body('foods.*.quantity')
    .isFloat({ min: 0.1, max: 1000 })
    .withMessage('Quantity must be between 0.1 and 1000'),
  body('foods.*.unit')
    .isIn(['g', 'kg', 'oz', 'lb', 'cup', 'tbsp', 'tsp', 'piece', 'slice'])
    .withMessage('Invalid unit'),
  handleValidationErrors
];

// Apply security headers and request logging
router.use(securityHeaders);
router.use(requestLogger);
router.use(sanitizeInput);

// Public nutrition data routes (no authentication required)
router.get('/foods/search', 
  generalLimiter,
  validateNutritionQuery, 
  nutritionController.searchNutritionData
);

router.get('/foods/popular', 
  generalLimiter,
  nutritionController.getPopularFoods
);

router.get('/foods/nutrient-rich', 
  generalLimiter,
  nutritionController.getNutrientRichFoods
);

router.get('/foods/:id', 
  generalLimiter,
  validateObjectId('id'), 
  nutritionController.getNutritionById
);

router.post('/foods/calculate-serving', 
  generalLimiter,
  validateServingCalculation, 
  nutritionController.calculateNutritionForServing
);

router.post('/meals/analyze', 
  generalLimiter,
  validateMealAnalysis, 
  nutritionController.analyzeMeal
);

// Protected meal plan routes (require authentication)
router.use(auth.authenticateToken);

// Meal plan CRUD operations
router.post('/meal-plans', 
  strictLimiter,
  validateMealPlan, 
  nutritionController.createMealPlan
);

router.get('/meal-plans', 
  validatePagination,
  validateDateRange,
  nutritionController.getMealPlans
);

router.get('/meal-plans/:id', 
  validateObjectId('id'), 
  nutritionController.getMealPlan
);

router.put('/meal-plans/:id', 
  strictLimiter,
  validateObjectId('id'), 
  validateMealPlan, 
  nutritionController.updateMealPlan
);

router.delete('/meal-plans/:id', 
  strictLimiter,
  validateObjectId('id'), 
  nutritionController.deleteMealPlan
);

// AI-powered meal plan generation (with stricter rate limiting)
router.post('/meal-plans/generate', 
  aiLimiter,
  validateMealPlan, 
  nutritionController.generateAIMealPlan
);

// Meal plan progress tracking
router.post('/meal-plans/:id/progress', 
  strictLimiter,
  validateObjectId('id'), 
  nutritionController.updateMealPlanProgress
);

router.get('/meal-plans/:id/progress', 
  validateObjectId('id'),
  validateDateRange,
  nutritionController.getMealPlanProgress
);

// Shopping list generation
router.post('/meal-plans/:id/shopping-list', 
  strictLimiter,
  validateObjectId('id'), 
  nutritionController.generateShoppingList
);

// Nutrition recommendations
router.get('/recommendations', 
  nutritionController.getNutritionRecommendations
);

// Error handling middleware
router.use((error, req, res, next) => {
  logger.error('Nutrition routes error:', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    userId: req.user?.id
  });
  
  res.status(500).json({
    success: false,
    message: 'Internal server error in nutrition routes',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

module.exports = router;