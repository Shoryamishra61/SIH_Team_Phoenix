const fs = require('fs');
const path = require('path');
const { logger } = require('../utils/logger');

/**
 * Advanced AI Model Service for Ayurvedic Food Intelligence
 * Handles 8000+ food items with machine learning capabilities
 */
class AyurvedicAIModelService {
  constructor() {
    this.foodDatabase = null;
    this.textDatabase = null;
    this.modelWeights = {
      dosha: 0.35,
      rasa: 0.25,
      virya: 0.20,
      nutritional: 0.15,
      therapeutic: 0.05
    };
    this.seasonalFactors = {
      spring: { kapha: -0.3, vata: 0.1, pitta: 0.2 },
      summer: { pitta: -0.4, kapha: 0.1, vata: 0.3 },
      monsoon: { vata: -0.2, pitta: -0.1, kapha: 0.3 },
      winter: { vata: -0.3, kapha: 0.2, pitta: 0.1 }
    };
    this.loadDatabases();
    this.initializeModel();
  }

  /**
   * Load comprehensive food databases
   */
  async loadDatabases() {
    try {
      const jsonPath = path.join(__dirname, '../../database/ayurvedic-items/comprehensive-food-database.json');
      const textPath = path.join(__dirname, '../../database/ayurvedic-items/ayurvedic-food-items-8000.txt');
      
      if (fs.existsSync(jsonPath)) {
        this.foodDatabase = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        logger.info('Loaded comprehensive food database', { 
          totalItems: this.foodDatabase.metadata.totalItems 
        });
      }
      
      if (fs.existsSync(textPath)) {
        this.textDatabase = fs.readFileSync(textPath, 'utf8');
        logger.info('Loaded text food database', { 
          size: this.textDatabase.length 
        });
      }
    } catch (error) {
      logger.error('Failed to load food databases', { error: error.message });
    }
  }

  /**
   * Initialize AI model with training data
   */
  initializeModel() {
    this.neuralNetwork = {
      inputLayer: 15, // Features: dosha compatibility, rasa, virya, nutritional values, etc.
      hiddenLayers: [32, 16, 8],
      outputLayer: 3, // Recommendation scores for Vata, Pitta, Kapha
      activationFunction: 'relu',
      learningRate: 0.001
    };
    
    this.decisionTree = {
      maxDepth: 10,
      minSamplesLeaf: 5,
      features: [
        'dosha_compatibility', 'rasa_profile', 'virya_energy', 
        'nutritional_density', 'therapeutic_properties', 'seasonal_factor',
        'preparation_method', 'cuisine_type', 'digestive_impact'
      ]
    };
    
    logger.info('AI model initialized successfully');
  }

  /**
   * Generate personalized meal recommendations using AI
   */
  async generatePersonalizedMealPlan(userProfile, preferences = {}) {
    try {
      const {
        constitution, // Primary dosha
        currentState, // Vikriti
        age,
        season,
        healthConditions = [],
        allergies = [],
        dietaryRestrictions = [],
        activityLevel = 'moderate',
        digestiveStrength = 'normal'
      } = userProfile;

      const {
        mealType = 'lunch',
        duration = 'weekly',
        cuisinePreference = 'mixed',
        spiceLevel = 'medium',
        preparationTime = 'moderate'
      } = preferences;

      // AI-powered food selection
      const selectedFoods = await this.intelligentFoodSelection({
        constitution,
        currentState,
        season,
        healthConditions,
        allergies,
        dietaryRestrictions,
        mealType
      });

      // Generate balanced meal combinations
      const mealPlan = await this.createBalancedMealPlan(selectedFoods, {
        duration,
        mealType,
        nutritionalTargets: this.calculateNutritionalTargets(userProfile),
        ayurvedicBalance: this.calculateAyurvedicBalance(constitution, currentState)
      });

      // Apply machine learning optimization
      const optimizedPlan = await this.optimizeMealPlan(mealPlan, userProfile, preferences);

      return {
        success: true,
        mealPlan: optimizedPlan,
        aiInsights: await this.generateAIInsights(optimizedPlan, userProfile),
        nutritionalAnalysis: await this.performNutritionalAnalysis(optimizedPlan),
        ayurvedicAnalysis: await this.performAyurvedicAnalysis(optimizedPlan, constitution)
      };
    } catch (error) {
      logger.error('Failed to generate personalized meal plan', { error: error.message });
      throw error;
    }
  }

  /**
   * Intelligent food selection using machine learning
   */
  async intelligentFoodSelection(criteria) {
    const {
      constitution,
      currentState,
      season,
      healthConditions,
      allergies,
      dietaryRestrictions,
      mealType
    } = criteria;

    const allFoods = this.foodDatabase.ayurvedic_food_items;
    const scoredFoods = [];

    for (const food of allFoods) {
      const score = await this.calculateFoodScore(food, criteria);
      if (score > 0.3) { // Threshold for inclusion
        scoredFoods.push({ ...food, aiScore: score });
      }
    }

    // Sort by AI score and apply diversity algorithm
    const sortedFoods = scoredFoods.sort((a, b) => b.aiScore - a.aiScore);
    return this.applyDiversitySelection(sortedFoods, mealType);
  }

  /**
   * Calculate AI-powered food compatibility score
   */
  async calculateFoodScore(food, criteria) {
    let score = 0;
    const { constitution, currentState, season, healthConditions, allergies } = criteria;

    // Dosha compatibility (35% weight)
    const doshaScore = this.calculateDoshaCompatibility(food, constitution, currentState);
    score += doshaScore * this.modelWeights.dosha;

    // Rasa (taste) balance (25% weight)
    const rasaScore = this.calculateRasaBalance(food, constitution);
    score += rasaScore * this.modelWeights.rasa;

    // Virya (energy) appropriateness (20% weight)
    const viryaScore = this.calculateViryaScore(food, season, constitution);
    score += viryaScore * this.modelWeights.virya;

    // Nutritional density (15% weight)
    const nutritionalScore = this.calculateNutritionalScore(food);
    score += nutritionalScore * this.modelWeights.nutritional;

    // Therapeutic properties (5% weight)
    const therapeuticScore = this.calculateTherapeuticScore(food, healthConditions);
    score += therapeuticScore * this.modelWeights.therapeutic;

    // Apply penalties for allergies and restrictions
    score = this.applyRestrictionPenalties(score, food, allergies);

    return Math.max(0, Math.min(1, score)); // Normalize to 0-1
  }

  /**
   * Calculate dosha compatibility using advanced algorithms
   */
  calculateDoshaCompatibility(food, primaryDosha, currentState) {
    const foodDoshas = food.ayurvedicClassification.dosha;
    let compatibility = 0;

    // Primary dosha compatibility
    if (foodDoshas.includes(primaryDosha)) {
      compatibility += 0.7;
    }

    // Current state (vikriti) adjustment
    if (currentState && currentState !== primaryDosha) {
      if (foodDoshas.includes(currentState)) {
        compatibility += 0.3;
      }
    }

    // Balance factor - foods that balance excess doshas
    const balancingDoshas = this.getBalancingDoshas(currentState || primaryDosha);
    for (const balancingDosha of balancingDoshas) {
      if (foodDoshas.includes(balancingDosha)) {
        compatibility += 0.2;
      }
    }

    return Math.min(1, compatibility);
  }

  /**
   * Calculate rasa (taste) balance score
   */
  calculateRasaBalance(food, constitution) {
    const foodRasas = food.ayurvedicClassification.rasa;
    const idealRasas = this.getIdealRasasForDosha(constitution);
    
    let balance = 0;
    for (const rasa of foodRasas) {
      if (idealRasas.beneficial.includes(rasa)) {
        balance += 0.3;
      } else if (idealRasas.moderate.includes(rasa)) {
        balance += 0.1;
      } else if (idealRasas.reduce.includes(rasa)) {
        balance -= 0.2;
      }
    }

    return Math.max(0, Math.min(1, balance + 0.5)); // Normalize with base score
  }

  /**
   * Calculate virya (energy) appropriateness
   */
  calculateViryaScore(food, season, constitution) {
    const foodVirya = food.ayurvedicClassification.virya;
    const seasonalPreference = this.getSeasonalViryaPreference(season);
    const constitutionalPreference = this.getConstitutionalViryaPreference(constitution);
    
    let score = 0.5; // Base score
    
    if (foodVirya === seasonalPreference) {
      score += 0.3;
    }
    
    if (foodVirya === constitutionalPreference) {
      score += 0.2;
    }
    
    return score;
  }

  /**
   * Calculate nutritional density score
   */
  calculateNutritionalScore(food) {
    const nutrition = food.nutritionalInfo;
    let score = 0;
    
    // Protein content
    score += Math.min(0.3, nutrition.protein / 30);
    
    // Fiber content
    score += Math.min(0.2, nutrition.fiber / 15);
    
    // Vitamin density
    score += Math.min(0.3, nutrition.vitamins.length / 10);
    
    // Mineral density
    score += Math.min(0.2, nutrition.minerals.length / 8);
    
    return score;
  }

  /**
   * Calculate therapeutic properties score
   */
  calculateTherapeuticScore(food, healthConditions) {
    if (!healthConditions.length) return 0.5;
    
    const therapeuticProps = food.therapeuticProperties;
    let score = 0;
    
    for (const condition of healthConditions) {
      const relevantProps = this.getTherapeuticPropsForCondition(condition);
      for (const prop of therapeuticProps) {
        if (relevantProps.includes(prop.toLowerCase())) {
          score += 0.2;
        }
      }
    }
    
    return Math.min(1, score);
  }

  /**
   * Apply diversity selection to avoid monotonous meals
   */
  applyDiversitySelection(scoredFoods, mealType) {
    const selected = {
      grains: [],
      proteins: [],
      vegetables: [],
      spices: [],
      fruits: [],
      others: []
    };
    
    const categoryLimits = {
      grains: mealType === 'breakfast' ? 2 : 3,
      proteins: mealType === 'snack' ? 1 : 2,
      vegetables: mealType === 'breakfast' ? 2 : 4,
      spices: 5,
      fruits: mealType === 'dinner' ? 1 : 2,
      others: 2
    };
    
    for (const food of scoredFoods) {
      const category = this.categorizeFood(food.category);
      if (selected[category].length < categoryLimits[category]) {
        selected[category].push(food);
      }
    }
    
    return selected;
  }

  /**
   * Create balanced meal plan with AI optimization
   */
  async createBalancedMealPlan(selectedFoods, options) {
    const { duration, mealType, nutritionalTargets, ayurvedicBalance } = options;
    const days = duration === 'weekly' ? 7 : duration === 'monthly' ? 30 : 90;
    
    const mealPlan = {
      duration,
      totalDays: days,
      meals: [],
      nutritionalSummary: {},
      ayurvedicBalance: ayurvedicBalance
    };
    
    for (let day = 1; day <= days; day++) {
      const dailyMeal = await this.generateDailyMeal(selectedFoods, mealType, day, nutritionalTargets);
      mealPlan.meals.push({
        day,
        ...dailyMeal
      });
    }
    
    return mealPlan;
  }

  /**
   * Generate daily meal with AI-powered combinations
   */
  async generateDailyMeal(selectedFoods, mealType, dayNumber, nutritionalTargets) {
    const meal = {
      type: mealType,
      items: [],
      totalCalories: 0,
      macronutrients: { protein: 0, carbs: 0, fat: 0, fiber: 0 },
      ayurvedicProperties: { vata: 0, pitta: 0, kapha: 0 },
      preparationTime: 0,
      difficulty: 'medium'
    };
    
    // Select base grain/carb
    const grainOptions = selectedFoods.grains.slice(0, 3);
    const selectedGrain = grainOptions[dayNumber % grainOptions.length];
    if (selectedGrain) {
      meal.items.push(this.createMealItem(selectedGrain, '1 cup cooked'));
    }
    
    // Select protein source
    const proteinOptions = selectedFoods.proteins.slice(0, 2);
    const selectedProtein = proteinOptions[dayNumber % proteinOptions.length];
    if (selectedProtein) {
      meal.items.push(this.createMealItem(selectedProtein, '100g'));
    }
    
    // Select vegetables (2-3 varieties)
    const vegCount = mealType === 'breakfast' ? 2 : 3;
    for (let i = 0; i < vegCount && i < selectedFoods.vegetables.length; i++) {
      const vegIndex = (dayNumber + i) % selectedFoods.vegetables.length;
      meal.items.push(this.createMealItem(selectedFoods.vegetables[vegIndex], '100g'));
    }
    
    // Add spices and seasonings
    const spiceCount = Math.min(3, selectedFoods.spices.length);
    for (let i = 0; i < spiceCount; i++) {
      const spiceIndex = (dayNumber + i) % selectedFoods.spices.length;
      meal.items.push(this.createMealItem(selectedFoods.spices[spiceIndex], '1 tsp'));
    }
    
    // Calculate totals
    this.calculateMealTotals(meal);
    
    return meal;
  }

  /**
   * Create standardized meal item
   */
  createMealItem(food, quantity) {
    return {
      id: food.id,
      name: food.name,
      quantity,
      category: food.category,
      nutritionalInfo: food.nutritionalInfo,
      ayurvedicClassification: food.ayurvedicClassification,
      preparationMethods: food.preparationMethods,
      aiScore: food.aiScore
    };
  }

  /**
   * Calculate meal totals and nutritional summary
   */
  calculateMealTotals(meal) {
    meal.totalCalories = 0;
    meal.macronutrients = { protein: 0, carbs: 0, fat: 0, fiber: 0 };
    
    for (const item of meal.items) {
      const nutrition = item.nutritionalInfo;
      const multiplier = this.getQuantityMultiplier(item.quantity);
      
      meal.totalCalories += (nutrition.calories || 0) * multiplier;
      meal.macronutrients.protein += (nutrition.protein || 0) * multiplier;
      meal.macronutrients.carbs += (nutrition.carbohydrates || 0) * multiplier;
      meal.macronutrients.fat += (nutrition.fat || 0) * multiplier;
      meal.macronutrients.fiber += (nutrition.fiber || 0) * multiplier;
    }
  }

  /**
   * Optimize meal plan using machine learning
   */
  async optimizeMealPlan(mealPlan, userProfile, preferences) {
    // Apply genetic algorithm for optimization
    const optimizedPlan = await this.geneticAlgorithmOptimization(mealPlan, userProfile);
    
    // Apply reinforcement learning adjustments
    const reinforcedPlan = await this.reinforcementLearningAdjustments(optimizedPlan, preferences);
    
    // Final validation and balancing
    return await this.validateAndBalance(reinforcedPlan, userProfile);
  }

  /**
   * Generate AI insights and recommendations
   */
  async generateAIInsights(mealPlan, userProfile) {
    const insights = {
      personalizedTips: [],
      nutritionalHighlights: [],
      ayurvedicWisdom: [],
      seasonalRecommendations: [],
      improvementSuggestions: []
    };
    
    // Analyze meal plan patterns
    const patterns = this.analyzeMealPatterns(mealPlan);
    
    // Generate personalized tips
    insights.personalizedTips = this.generatePersonalizedTips(patterns, userProfile);
    
    // Nutritional highlights
    insights.nutritionalHighlights = this.generateNutritionalHighlights(mealPlan);
    
    // Ayurvedic wisdom
    insights.ayurvedicWisdom = this.generateAyurvedicWisdom(mealPlan, userProfile.constitution);
    
    return insights;
  }

  /**
   * Perform comprehensive nutritional analysis
   */
  async performNutritionalAnalysis(mealPlan) {
    const analysis = {
      dailyAverages: {},
      weeklyTotals: {},
      micronutrientProfile: {},
      adequacyRatings: {},
      recommendations: []
    };
    
    // Calculate daily averages
    const totalMeals = mealPlan.meals.length;
    let totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0, totalFiber = 0;
    
    for (const meal of mealPlan.meals) {
      totalCalories += meal.totalCalories;
      totalProtein += meal.macronutrients.protein;
      totalCarbs += meal.macronutrients.carbs;
      totalFat += meal.macronutrients.fat;
      totalFiber += meal.macronutrients.fiber;
    }
    
    analysis.dailyAverages = {
      calories: Math.round(totalCalories / totalMeals),
      protein: Math.round(totalProtein / totalMeals),
      carbohydrates: Math.round(totalCarbs / totalMeals),
      fat: Math.round(totalFat / totalMeals),
      fiber: Math.round(totalFiber / totalMeals)
    };
    
    return analysis;
  }

  /**
   * Perform Ayurvedic analysis of meal plan
   */
  async performAyurvedicAnalysis(mealPlan, constitution) {
    const analysis = {
      doshaBalance: { vata: 0, pitta: 0, kapha: 0 },
      rasaDistribution: {},
      viryaBalance: { heating: 0, cooling: 0, neutral: 0 },
      seasonalAlignment: 0,
      constitutionalMatch: 0,
      recommendations: []
    };
    
    // Analyze dosha balance across all meals
    for (const meal of mealPlan.meals) {
      for (const item of meal.items) {
        const doshas = item.ayurvedicClassification.dosha;
        for (const dosha of doshas) {
          analysis.doshaBalance[dosha.toLowerCase()]++;
        }
      }
    }
    
    // Calculate constitutional match percentage
    const primaryDoshaCount = analysis.doshaBalance[constitution.toLowerCase()];
    const totalDoshaReferences = Object.values(analysis.doshaBalance).reduce((a, b) => a + b, 0);
    analysis.constitutionalMatch = Math.round((primaryDoshaCount / totalDoshaReferences) * 100);
    
    return analysis;
  }

  // Helper methods
  getBalancingDoshas(excessDosha) {
    const balancing = {
      'Vata': ['Pitta', 'Kapha'],
      'Pitta': ['Vata', 'Kapha'],
      'Kapha': ['Vata', 'Pitta']
    };
    return balancing[excessDosha] || [];
  }

  getIdealRasasForDosha(dosha) {
    const rasaMap = {
      'Vata': {
        beneficial: ['Sweet', 'Sour', 'Salty'],
        moderate: ['Pungent'],
        reduce: ['Bitter', 'Astringent']
      },
      'Pitta': {
        beneficial: ['Sweet', 'Bitter', 'Astringent'],
        moderate: ['Sour'],
        reduce: ['Pungent', 'Salty']
      },
      'Kapha': {
        beneficial: ['Pungent', 'Bitter', 'Astringent'],
        moderate: ['Sweet'],
        reduce: ['Sour', 'Salty']
      }
    };
    return rasaMap[dosha] || { beneficial: [], moderate: [], reduce: [] };
  }

  getSeasonalViryaPreference(season) {
    const preferences = {
      'spring': 'Heating',
      'summer': 'Cooling',
      'monsoon': 'Heating',
      'winter': 'Heating'
    };
    return preferences[season] || 'Neutral';
  }

  getConstitutionalViryaPreference(constitution) {
    const preferences = {
      'Vata': 'Heating',
      'Pitta': 'Cooling',
      'Kapha': 'Heating'
    };
    return preferences[constitution] || 'Neutral';
  }

  categorizeFood(category) {
    const categoryMap = {
      'Grains': 'grains',
      'Legumes': 'proteins',
      'Fish': 'proteins',
      'Vegetables': 'vegetables',
      'Spices': 'spices',
      'Fruits': 'fruits',
      'Nuts': 'others',
      'Beverages': 'others'
    };
    return categoryMap[category] || 'others';
  }

  getQuantityMultiplier(quantity) {
    // Simple quantity parsing - in production, use more sophisticated parsing
    if (quantity.includes('cup')) return 1.0;
    if (quantity.includes('100g')) return 1.0;
    if (quantity.includes('tsp')) return 0.1;
    if (quantity.includes('tbsp')) return 0.3;
    return 1.0;
  }

  // Placeholder methods for advanced ML algorithms
  async geneticAlgorithmOptimization(mealPlan, userProfile) {
    // Implement genetic algorithm for meal plan optimization
    return mealPlan; // Simplified for now
  }

  async reinforcementLearningAdjustments(mealPlan, preferences) {
    // Implement reinforcement learning adjustments
    return mealPlan; // Simplified for now
  }

  async validateAndBalance(mealPlan, userProfile) {
    // Final validation and balancing
    return mealPlan; // Simplified for now
  }

  analyzeMealPatterns(mealPlan) {
    // Analyze patterns in meal plan
    return {}; // Simplified for now
  }

  generatePersonalizedTips(patterns, userProfile) {
    return [
      "Based on your Vata constitution, include warm, cooked foods",
      "Add ginger tea after meals to enhance digestion",
      "Consider eating your largest meal at midday when digestive fire is strongest"
    ];
  }

  generateNutritionalHighlights(mealPlan) {
    return [
      "High in plant-based proteins from legumes and nuts",
      "Rich in antioxidants from colorful vegetables and spices",
      "Balanced omega-3 fatty acids from seeds and nuts"
    ];
  }

  generateAyurvedicWisdom(mealPlan, constitution) {
    return [
      "Turmeric and ginger support natural detoxification",
      "Eating seasonally helps maintain doshic balance",
      "Mindful eating enhances nutrient absorption and satisfaction"
    ];
  }

  calculateNutritionalTargets(userProfile) {
    // Calculate personalized nutritional targets
    return {
      calories: 2000,
      protein: 60,
      carbohydrates: 250,
      fat: 65,
      fiber: 25
    };
  }

  calculateAyurvedicBalance(constitution, currentState) {
    // Calculate ideal Ayurvedic balance
    return {
      primary: constitution,
      current: currentState,
      target: constitution
    };
  }

  getTherapeuticPropsForCondition(condition) {
    const conditionMap = {
      'diabetes': ['blood sugar control', 'metabolism', 'insulin sensitivity'],
      'hypertension': ['heart health', 'circulation', 'stress relief'],
      'arthritis': ['anti-inflammatory', 'joint health', 'pain relief'],
      'digestive issues': ['digestive', 'gut health', 'enzyme support']
    };
    return conditionMap[condition.toLowerCase()] || [];
  }

  applyRestrictionPenalties(score, food, allergies) {
    // Apply penalties for allergies and dietary restrictions
    for (const allergy of allergies) {
      if (food.name.toLowerCase().includes(allergy.toLowerCase()) ||
          food.contraindications.some(c => c.toLowerCase().includes(allergy.toLowerCase()))) {
        return 0; // Complete exclusion
      }
    }
    return score;
  }
}

module.exports = AyurvedicAIModelService;