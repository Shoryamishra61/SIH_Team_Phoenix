const MealPlan = require('../models/MealPlan');
const NutritionData = require('../models/NutritionData');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

// Create a new meal plan
exports.createMealPlan = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Get user's health profile for personalized recommendations
    const user = await User.findById(req.user.id).select('healthProfile');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const mealPlan = new MealPlan({
      ...req.body,
      userId: req.user.id,
      userProfile: {
        age: user.healthProfile.age,
        gender: user.gender,
        weight: user.healthProfile.weight,
        height: user.healthProfile.height,
        activityLevel: user.healthProfile.activityLevel,
        healthGoals: user.healthProfile.healthGoals,
        dietaryRestrictions: user.healthProfile.dietaryRestrictions,
        allergies: user.healthProfile.allergies
      }
    });

    await mealPlan.save();

    logger.info(`Meal plan created for user ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Meal plan created successfully',
      data: mealPlan
    });
  } catch (error) {
    logger.error('Error creating meal plan:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create meal plan',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get user's meal plans
exports.getMealPlans = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { userId: req.user.id };

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.startDate = {};
      if (startDate) query.startDate.$gte = new Date(startDate);
      if (endDate) query.startDate.$lte = new Date(endDate);
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [mealPlans, total] = await Promise.all([
      MealPlan.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit)),
      MealPlan.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        mealPlans,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalRecords: total,
          hasNext: parseInt(page) < totalPages,
          hasPrev: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching meal plans:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch meal plans',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get a specific meal plan
exports.getMealPlan = async (req, res) => {
  try {
    const { id } = req.params;

    const mealPlan = await MealPlan.findOne({
      _id: id,
      userId: req.user.id
    });

    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    res.json({
      success: true,
      data: mealPlan
    });
  } catch (error) {
    logger.error('Error fetching meal plan:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch meal plan',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update meal plan
exports.updateMealPlan = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;

    const mealPlan = await MealPlan.findOne({
      _id: id,
      userId: req.user.id
    });

    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    Object.assign(mealPlan, req.body);
    await mealPlan.save();

    logger.info(`Meal plan ${id} updated by user ${req.user.id}`);

    res.json({
      success: true,
      message: 'Meal plan updated successfully',
      data: mealPlan
    });
  } catch (error) {
    logger.error('Error updating meal plan:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update meal plan',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Delete meal plan
exports.deleteMealPlan = async (req, res) => {
  try {
    const { id } = req.params;

    const mealPlan = await MealPlan.findOne({
      _id: id,
      userId: req.user.id
    });

    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    await MealPlan.findByIdAndDelete(id);

    logger.info(`Meal plan ${id} deleted by user ${req.user.id}`);

    res.json({
      success: true,
      message: 'Meal plan deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting meal plan:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete meal plan',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Generate AI-powered meal plan
exports.generateMealPlan = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      duration = 7,
      calorieTarget,
      dietaryPreferences = [],
      excludeIngredients = [],
      mealTypes = ['breakfast', 'lunch', 'dinner'],
      cuisinePreferences = []
    } = req.body;

    // Get user profile
    const user = await User.findById(req.user.id).select('healthProfile gender dateOfBirth');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Calculate nutritional needs if not provided
    let dailyCalories = calorieTarget;
    if (!dailyCalories) {
      dailyCalories = calculateDailyCalories(user);
    }

    // Generate meal plan using AI logic
    const generatedPlan = await generateAIMealPlan({
      userId: req.user.id,
      duration,
      dailyCalories,
      dietaryPreferences,
      excludeIngredients,
      mealTypes,
      cuisinePreferences,
      userProfile: user
    });

    const mealPlan = new MealPlan(generatedPlan);
    await mealPlan.save();

    logger.info(`AI meal plan generated for user ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Meal plan generated successfully',
      data: mealPlan
    });
  } catch (error) {
    logger.error('Error generating meal plan:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate meal plan',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Search nutrition data
exports.searchNutritionData = async (req, res) => {
  try {
    const { q: query, category, page = 1, limit = 20 } = req.query;

    if (!query || query.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters long'
      });
    }

    const filters = {};
    if (category) filters.category = category;

    // Check for user's dietary restrictions
    const user = await User.findById(req.user.id).select('healthProfile.allergies healthProfile.dietaryRestrictions');
    if (user?.healthProfile?.allergies?.length > 0) {
      filters.allergenFree = user.healthProfile.allergies;
    }

    const foods = await NutritionData.searchFoods(query.trim(), filters);

    // Update search count for found foods
    const foodIds = foods.map(food => food._id);
    await NutritionData.updateMany(
      { _id: { $in: foodIds } },
      { $inc: { 'usage.searchCount': 1 }, $set: { 'usage.lastSearched': new Date() } }
    );

    res.json({
      success: true,
      data: {
        foods,
        query,
        totalResults: foods.length
      }
    });
  } catch (error) {
    logger.error('Error searching nutrition data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search nutrition data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get nutrition data by ID
exports.getNutritionData = async (req, res) => {
  try {
    const { id } = req.params;

    const nutritionData = await NutritionData.findById(id);
    if (!nutritionData) {
      return res.status(404).json({
        success: false,
        message: 'Nutrition data not found'
      });
    }

    // Increment usage
    await nutritionData.incrementUsage();

    res.json({
      success: true,
      data: nutritionData
    });
  } catch (error) {
    logger.error('Error fetching nutrition data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nutrition data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Calculate nutrition for custom serving
exports.calculateNutrition = async (req, res) => {
  try {
    const { foodId, amount, unit } = req.body;

    if (!foodId || !amount || !unit) {
      return res.status(400).json({
        success: false,
        message: 'Food ID, amount, and unit are required'
      });
    }

    const nutritionData = await NutritionData.findById(foodId);
    if (!nutritionData) {
      return res.status(404).json({
        success: false,
        message: 'Nutrition data not found'
      });
    }

    const calculatedNutrition = nutritionData.calculateNutritionForServing(amount, unit);

    res.json({
      success: true,
      data: {
        food: {
          id: nutritionData._id,
          name: nutritionData.name
        },
        serving: {
          amount,
          unit
        },
        nutrition: calculatedNutrition
      }
    });
  } catch (error) {
    logger.error('Error calculating nutrition:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to calculate nutrition',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get popular foods
exports.getPopularFoods = async (req, res) => {
  try {
    const { category, limit = 20 } = req.query;

    const foods = await NutritionData.getPopularFoods(category, parseInt(limit));

    res.json({
      success: true,
      data: foods
    });
  } catch (error) {
    logger.error('Error fetching popular foods:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular foods',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get foods rich in specific nutrient
exports.getNutrientRichFoods = async (req, res) => {
  try {
    const { nutrient, limit = 10 } = req.query;

    if (!nutrient) {
      return res.status(400).json({
        success: false,
        message: 'Nutrient parameter is required'
      });
    }

    const foods = await NutritionData.getNutrientRichFoods(nutrient, parseInt(limit));

    res.json({
      success: true,
      data: {
        nutrient,
        foods
      }
    });
  } catch (error) {
    logger.error('Error fetching nutrient-rich foods:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch nutrient-rich foods',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Analyze meal nutrition
exports.analyzeMealNutrition = async (req, res) => {
  try {
    const { foods } = req.body; // Array of { foodId, amount, unit }

    if (!foods || !Array.isArray(foods) || foods.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Foods array is required and must not be empty'
      });
    }

    const mealAnalysis = {
      foods: [],
      totalNutrition: {
        macronutrients: {
          calories: { value: 0, unit: 'kcal' },
          protein: { value: 0, unit: 'g' },
          totalCarbohydrates: { value: 0, unit: 'g' },
          totalFat: { value: 0, unit: 'g' },
          dietaryFiber: { value: 0, unit: 'g' },
          totalSugars: { value: 0, unit: 'g' },
          sodium: { value: 0, unit: 'mg' }
        }
      },
      healthScore: 0,
      recommendations: []
    };

    for (const foodItem of foods) {
      const { foodId, amount, unit } = foodItem;
      
      const nutritionData = await NutritionData.findById(foodId);
      if (!nutritionData) {
        continue; // Skip invalid food items
      }

      const foodNutrition = nutritionData.calculateNutritionForServing(amount, unit);
      
      mealAnalysis.foods.push({
        food: {
          id: nutritionData._id,
          name: nutritionData.name,
          category: nutritionData.category
        },
        serving: { amount, unit },
        nutrition: foodNutrition
      });

      // Add to totals
      const macros = foodNutrition.macronutrients;
      mealAnalysis.totalNutrition.macronutrients.calories.value += macros.calories?.value || 0;
      mealAnalysis.totalNutrition.macronutrients.protein.value += macros.protein?.value || 0;
      mealAnalysis.totalNutrition.macronutrients.totalCarbohydrates.value += macros.totalCarbohydrates?.value || 0;
      mealAnalysis.totalNutrition.macronutrients.totalFat.value += macros.totalFat?.value || 0;
      mealAnalysis.totalNutrition.macronutrients.dietaryFiber.value += macros.dietaryFiber?.value || 0;
      mealAnalysis.totalNutrition.macronutrients.totalSugars.value += macros.totalSugars?.value || 0;
      mealAnalysis.totalNutrition.macronutrients.sodium.value += macros.sodium?.value || 0;
    }

    // Calculate health score and recommendations
    const { healthScore, recommendations } = calculateMealHealthScore(mealAnalysis.totalNutrition);
    mealAnalysis.healthScore = healthScore;
    mealAnalysis.recommendations = recommendations;

    res.json({
      success: true,
      data: mealAnalysis
    });
  } catch (error) {
    logger.error('Error analyzing meal nutrition:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze meal nutrition',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get meal plan shopping list
exports.getMealPlanShoppingList = async (req, res) => {
  try {
    const { id } = req.params;

    const mealPlan = await MealPlan.findOne({
      _id: id,
      userId: req.user.id
    });

    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    const shoppingList = mealPlan.generateShoppingList();

    res.json({
      success: true,
      data: {
        mealPlan: {
          id: mealPlan._id,
          name: mealPlan.name,
          duration: mealPlan.duration
        },
        shoppingList
      }
    });
  } catch (error) {
    logger.error('Error generating shopping list:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate shopping list',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Helper function to calculate daily calories
function calculateDailyCalories(user) {
  const age = new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear();
  const weight = user.healthProfile?.weight || 70; // Default 70kg
  const height = user.healthProfile?.height || 170; // Default 170cm
  const activityLevel = user.healthProfile?.activityLevel || 'moderate';
  const gender = user.gender;

  // Harris-Benedict Equation
  let bmr;
  if (gender === 'male') {
    bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
  } else {
    bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
  }

  // Activity multipliers
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };

  return Math.round(bmr * (activityMultipliers[activityLevel] || 1.55));
}

// Helper function to generate AI meal plan
async function generateAIMealPlan(params) {
  const {
    userId,
    duration,
    dailyCalories,
    dietaryPreferences,
    excludeIngredients,
    mealTypes,
    cuisinePreferences,
    userProfile
  } = params;

  // This is a simplified AI meal plan generation
  // In a real implementation, this would use ML models or external APIs
  
  const dailyMeals = [];
  const startDate = new Date();

  for (let day = 0; day < duration; day++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + day);

    const dayMeals = {
      date: currentDate,
      meals: []
    };

    // Distribute calories across meals
    const calorieDistribution = {
      breakfast: 0.25,
      lunch: 0.35,
      dinner: 0.30,
      snack: 0.10
    };

    for (const mealType of mealTypes) {
      const mealCalories = Math.round(dailyCalories * (calorieDistribution[mealType] || 0.25));
      
      // Generate meal based on preferences and restrictions
      const meal = await generateMealForType(mealType, mealCalories, {
        dietaryPreferences,
        excludeIngredients,
        cuisinePreferences
      });

      dayMeals.meals.push(meal);
    }

    dailyMeals.push(dayMeals);
  }

  return {
    userId,
    name: `AI Generated Plan - ${duration} Days`,
    description: 'Personalized meal plan generated by AI based on your preferences and health goals',
    startDate,
    endDate: new Date(startDate.getTime() + (duration - 1) * 24 * 60 * 60 * 1000),
    duration,
    dailyMeals,
    targetNutrition: {
      dailyCalories,
      macroDistribution: {
        protein: 25, // percentage
        carbohydrates: 45,
        fat: 30
      }
    },
    preferences: {
      dietaryPreferences,
      excludeIngredients,
      cuisinePreferences
    },
    status: 'active',
    generatedBy: 'ai'
  };
}

// Helper function to generate meal for specific type
async function generateMealForType(mealType, targetCalories, preferences) {
  // This is a simplified meal generation
  // In practice, this would use a more sophisticated algorithm
  
  const sampleMeals = {
    breakfast: [
      {
        name: 'Oatmeal with Berries',
        foods: [
          { name: 'Rolled Oats', amount: 50, unit: 'g' },
          { name: 'Mixed Berries', amount: 100, unit: 'g' },
          { name: 'Milk', amount: 200, unit: 'ml' }
        ]
      },
      {
        name: 'Greek Yogurt Parfait',
        foods: [
          { name: 'Greek Yogurt', amount: 150, unit: 'g' },
          { name: 'Granola', amount: 30, unit: 'g' },
          { name: 'Honey', amount: 15, unit: 'g' }
        ]
      }
    ],
    lunch: [
      {
        name: 'Grilled Chicken Salad',
        foods: [
          { name: 'Chicken Breast', amount: 120, unit: 'g' },
          { name: 'Mixed Greens', amount: 100, unit: 'g' },
          { name: 'Olive Oil', amount: 10, unit: 'ml' }
        ]
      }
    ],
    dinner: [
      {
        name: 'Salmon with Quinoa',
        foods: [
          { name: 'Salmon Fillet', amount: 150, unit: 'g' },
          { name: 'Quinoa', amount: 80, unit: 'g' },
          { name: 'Broccoli', amount: 150, unit: 'g' }
        ]
      }
    ]
  };

  const mealOptions = sampleMeals[mealType] || sampleMeals.lunch;
  const selectedMeal = mealOptions[Math.floor(Math.random() * mealOptions.length)];

  return {
    type: mealType,
    name: selectedMeal.name,
    foods: selectedMeal.foods,
    estimatedCalories: targetCalories,
    prepTime: 15,
    cookTime: 20,
    instructions: [`Prepare ${selectedMeal.name} according to standard recipe`]
  };
}

// Helper function to calculate meal health score
function calculateMealHealthScore(nutrition) {
  let score = 50; // Base score
  const recommendations = [];

  const macros = nutrition.macronutrients;
  const calories = macros.calories.value;
  const protein = macros.protein.value;
  const carbs = macros.totalCarbohydrates.value;
  const fat = macros.totalFat.value;
  const fiber = macros.dietaryFiber.value;
  const sodium = macros.sodium.value;

  // Protein adequacy (15-35% of calories)
  const proteinPercent = (protein * 4 / calories) * 100;
  if (proteinPercent >= 15 && proteinPercent <= 35) {
    score += 10;
  } else {
    score -= 5;
    recommendations.push('Adjust protein intake to 15-35% of total calories');
  }

  // Fiber content (aim for 25-35g per day, scale for meal)
  if (fiber >= 8) {
    score += 10;
  } else if (fiber >= 5) {
    score += 5;
  } else {
    recommendations.push('Increase fiber intake with more fruits, vegetables, and whole grains');
  }

  // Sodium content (limit 2300mg per day, scale for meal)
  if (sodium <= 600) {
    score += 10;
  } else if (sodium <= 900) {
    score += 5;
  } else {
    score -= 10;
    recommendations.push('Reduce sodium intake by choosing fresh foods and limiting processed items');
  }

  // Fat quality (limit saturated fat)
  const fatPercent = (fat * 9 / calories) * 100;
  if (fatPercent >= 20 && fatPercent <= 35) {
    score += 5;
  }

  return {
    healthScore: Math.max(0, Math.min(100, score)),
    recommendations
  };
}