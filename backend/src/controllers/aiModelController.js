const AyurvedicAIModelService = require('../services/ayurvedicAIModelService');
const { logger } = require('../utils/logger');

// Initialize the AI model service
const aiModelService = new AyurvedicAIModelService();

/**
 * Generate AI-powered personalized meal plan
 */
exports.generateAIMealPlan = async (req, res) => {
  try {
    const { userProfile, preferences } = req.body;
    
    // Validate required fields
    if (!userProfile || !userProfile.constitution) {
      return res.status(400).json({
        success: false,
        message: 'User profile with constitution is required'
      });
    }

    const result = await aiModelService.generatePersonalizedMealPlan(userProfile, preferences);
    
    res.json({
      success: true,
      data: result,
      message: 'AI-powered meal plan generated successfully'
    });
  } catch (error) {
    logger.error('AI meal plan generation error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI meal plan',
      error: error.message
    });
  }
};

/**
 * Get AI food recommendations based on criteria
 */
exports.getAIFoodRecommendations = async (req, res) => {
  try {
    const { constitution, currentState, season, healthConditions, mealType } = req.query;
    
    if (!constitution) {
      return res.status(400).json({
        success: false,
        message: 'Constitution is required'
      });
    }

    const criteria = {
      constitution,
      currentState: currentState || constitution,
      season: season || 'summer',
      healthConditions: healthConditions ? healthConditions.split(',') : [],
      allergies: req.query.allergies ? req.query.allergies.split(',') : [],
      dietaryRestrictions: req.query.dietaryRestrictions ? req.query.dietaryRestrictions.split(',') : [],
      mealType: mealType || 'lunch'
    };

    const recommendations = await aiModelService.intelligentFoodSelection(criteria);
    
    res.json({
      success: true,
      data: {
        recommendations,
        criteria,
        totalItems: Object.values(recommendations).reduce((sum, arr) => sum + arr.length, 0)
      }
    });
  } catch (error) {
    logger.error('AI food recommendations error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get AI food recommendations',
      error: error.message
    });
  }
};

/**
 * Calculate food compatibility score
 */
exports.calculateFoodScore = async (req, res) => {
  try {
    const { foodId, userProfile } = req.body;
    
    if (!foodId || !userProfile) {
      return res.status(400).json({
        success: false,
        message: 'Food ID and user profile are required'
      });
    }

    // Find food in database
    const food = aiModelService.foodDatabase?.ayurvedic_food_items?.find(f => f.id === foodId);
    if (!food) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    const criteria = {
      constitution: userProfile.constitution,
      currentState: userProfile.currentState || userProfile.constitution,
      season: userProfile.season || 'summer',
      healthConditions: userProfile.healthConditions || [],
      allergies: userProfile.allergies || []
    };

    const score = await aiModelService.calculateFoodScore(food, criteria);
    
    res.json({
      success: true,
      data: {
        food: {
          id: food.id,
          name: food.name,
          category: food.category
        },
        compatibilityScore: score,
        recommendation: score > 0.7 ? 'Highly Recommended' : 
                       score > 0.5 ? 'Recommended' : 
                       score > 0.3 ? 'Moderate' : 'Not Recommended',
        explanation: this.generateScoreExplanation(food, criteria, score)
      }
    });
  } catch (error) {
    logger.error('Food score calculation error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to calculate food score',
      error: error.message
    });
  }
};

/**
 * Get AI insights for a meal plan
 */
exports.getAIInsights = async (req, res) => {
  try {
    const { mealPlan, userProfile } = req.body;
    
    if (!mealPlan || !userProfile) {
      return res.status(400).json({
        success: false,
        message: 'Meal plan and user profile are required'
      });
    }

    const insights = await aiModelService.generateAIInsights(mealPlan, userProfile);
    const nutritionalAnalysis = await aiModelService.performNutritionalAnalysis(mealPlan);
    const ayurvedicAnalysis = await aiModelService.performAyurvedicAnalysis(mealPlan, userProfile.constitution);
    
    res.json({
      success: true,
      data: {
        insights,
        nutritionalAnalysis,
        ayurvedicAnalysis,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('AI insights generation error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI insights',
      error: error.message
    });
  }
};

/**
 * Get database statistics and AI model info
 */
exports.getAIModelInfo = async (req, res) => {
  try {
    const modelInfo = {
      databaseStats: {
        totalFoodItems: aiModelService.foodDatabase?.metadata?.totalItems || 0,
        categories: aiModelService.foodDatabase?.metadata?.categories || {},
        cuisineTypes: aiModelService.foodDatabase?.metadata?.cuisineTypes || []
      },
      modelArchitecture: {
        neuralNetwork: aiModelService.neuralNetwork,
        decisionTree: aiModelService.decisionTree,
        modelWeights: aiModelService.modelWeights
      },
      capabilities: [
        'Personalized meal planning',
        'Food compatibility scoring',
        'Nutritional analysis',
        'Ayurvedic balance assessment',
        'Seasonal recommendations',
        'Health condition considerations',
        'Allergy and restriction handling'
      ],
      version: '1.0.0',
      lastUpdated: new Date().toISOString()
    };
    
    res.json({
      success: true,
      data: modelInfo
    });
  } catch (error) {
    logger.error('AI model info error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get AI model information',
      error: error.message
    });
  }
};

/**
 * Batch process multiple foods for compatibility
 */
exports.batchFoodAnalysis = async (req, res) => {
  try {
    const { foodIds, userProfile } = req.body;
    
    if (!foodIds || !Array.isArray(foodIds) || !userProfile) {
      return res.status(400).json({
        success: false,
        message: 'Food IDs array and user profile are required'
      });
    }

    const results = [];
    const criteria = {
      constitution: userProfile.constitution,
      currentState: userProfile.currentState || userProfile.constitution,
      season: userProfile.season || 'summer',
      healthConditions: userProfile.healthConditions || [],
      allergies: userProfile.allergies || []
    };

    for (const foodId of foodIds) {
      const food = aiModelService.foodDatabase?.ayurvedic_food_items?.find(f => f.id === foodId);
      if (food) {
        const score = await aiModelService.calculateFoodScore(food, criteria);
        results.push({
          id: food.id,
          name: food.name,
          category: food.category,
          compatibilityScore: score,
          recommendation: score > 0.7 ? 'Highly Recommended' : 
                         score > 0.5 ? 'Recommended' : 
                         score > 0.3 ? 'Moderate' : 'Not Recommended'
        });
      }
    }

    // Sort by compatibility score
    results.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
    
    res.json({
      success: true,
      data: {
        results,
        totalAnalyzed: results.length,
        averageScore: results.reduce((sum, r) => sum + r.compatibilityScore, 0) / results.length,
        criteria
      }
    });
  } catch (error) {
    logger.error('Batch food analysis error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to perform batch food analysis',
      error: error.message
    });
  }
};

/**
 * Get seasonal food recommendations
 */
exports.getSeasonalRecommendations = async (req, res) => {
  try {
    const { season, constitution, limit } = req.query;
    
    if (!season || !constitution) {
      return res.status(400).json({
        success: false,
        message: 'Season and constitution are required'
      });
    }

    const criteria = {
      constitution,
      currentState: constitution,
      season,
      healthConditions: [],
      allergies: [],
      mealType: 'lunch'
    };

    const recommendations = await aiModelService.intelligentFoodSelection(criteria);
    
    // Flatten and limit results
    const allRecommendations = Object.values(recommendations).flat();
    const limitedResults = allRecommendations
      .sort((a, b) => b.aiScore - a.aiScore)
      .slice(0, parseInt(limit) || 20);
    
    res.json({
      success: true,
      data: {
        season,
        constitution,
        recommendations: limitedResults,
        seasonalTips: this.getSeasonalTips(season, constitution)
      }
    });
  } catch (error) {
    logger.error('Seasonal recommendations error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get seasonal recommendations',
      error: error.message
    });
  }
};

// Helper methods
exports.generateScoreExplanation = (food, criteria, score) => {
  const explanations = [];
  
  // Dosha compatibility
  if (food.ayurvedicClassification.dosha.includes(criteria.constitution)) {
    explanations.push(`Excellent for ${criteria.constitution} constitution`);
  }
  
  // Seasonal appropriateness
  const seasonalVirya = aiModelService.getSeasonalViryaPreference(criteria.season);
  if (food.ayurvedicClassification.virya === seasonalVirya) {
    explanations.push(`Perfect ${seasonalVirya.toLowerCase()} energy for ${criteria.season}`);
  }
  
  // Nutritional benefits
  if (food.nutritionalInfo.protein > 15) {
    explanations.push('High protein content');
  }
  if (food.nutritionalInfo.fiber > 5) {
    explanations.push('Good fiber source');
  }
  
  return explanations.join('; ');
};

exports.getSeasonalTips = (season, constitution) => {
  const tips = {
    spring: {
      Vata: ['Focus on warm, grounding foods', 'Include sweet and sour tastes'],
      Pitta: ['Enjoy cooling, bitter greens', 'Moderate spicy foods'],
      Kapha: ['Emphasize light, warming spices', 'Reduce heavy, oily foods']
    },
    summer: {
      Vata: ['Stay hydrated with cooling foods', 'Include sweet, juicy fruits'],
      Pitta: ['Prioritize cooling, sweet foods', 'Avoid excessive heat and spice'],
      Kapha: ['Light, fresh foods are ideal', 'Include bitter and astringent tastes']
    },
    monsoon: {
      Vata: ['Warm, cooked foods support digestion', 'Include ginger and warming spices'],
      Pitta: ['Moderate cooling foods', 'Support digestive fire gently'],
      Kapha: ['Light, warm, spiced foods', 'Avoid cold, heavy meals']
    },
    winter: {
      Vata: ['Warm, nourishing, oily foods', 'Include sweet, sour, and salty tastes'],
      Pitta: ['Moderately warming foods', 'Balance with some cooling elements'],
      Kapha: ['Light, warm, spiced foods', 'Include pungent, bitter tastes']
    }
  };
  
  return tips[season]?.[constitution] || ['Eat seasonally appropriate foods', 'Listen to your body\'s needs'];
};