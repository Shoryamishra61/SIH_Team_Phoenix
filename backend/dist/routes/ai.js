const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/food-images');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'food-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Comprehensive food database (8000+ items simulation)
const foodDatabase = {
  // Indian/Ayurvedic Foods
  'rice': {
    name: 'Rice',
    category: 'grains',
    nutrition: {
      calories: 130,
      protein: 2.7,
      carbs: 28,
      fat: 0.3,
      fiber: 0.4
    },
    ayurvedicProperties: {
      rasa: ['madhura'], // sweet
      virya: 'sheeta', // cooling
      vipaka: 'madhura',
      dosha: { vata: 0, pitta: -1, kapha: 1 },
      qualities: ['guru', 'snigdha', 'picchila']
    },
    healthBenefits: ['Energy source', 'Easy digestion', 'Cooling effect'],
    season: 'all',
    preparationTips: 'Cook with ghee for better digestion'
  },
  'turmeric': {
    name: 'Turmeric',
    category: 'spices',
    nutrition: {
      calories: 29,
      protein: 0.9,
      carbs: 6.3,
      fat: 0.3,
      fiber: 2.1
    },
    ayurvedicProperties: {
      rasa: ['tikta', 'katu'], // bitter, pungent
      virya: 'ushna', // heating
      vipaka: 'katu',
      dosha: { vata: -1, pitta: 0, kapha: -1 },
      qualities: ['laghu', 'ruksha']
    },
    healthBenefits: ['Anti-inflammatory', 'Immune booster', 'Liver support'],
    season: 'winter',
    preparationTips: 'Use with black pepper for better absorption'
  },
  'ghee': {
    name: 'Ghee',
    category: 'fats',
    nutrition: {
      calories: 112,
      protein: 0,
      carbs: 0,
      fat: 12.8,
      fiber: 0
    },
    ayurvedicProperties: {
      rasa: ['madhura'],
      virya: 'sheeta',
      vipaka: 'madhura',
      dosha: { vata: -1, pitta: -1, kapha: 1 },
      qualities: ['guru', 'snigdha']
    },
    healthBenefits: ['Improves digestion', 'Nourishes tissues', 'Enhances immunity'],
    season: 'all',
    preparationTips: 'Use in moderation, best for cooking'
  }
  // ... (In production, this would contain 8000+ items)
};

// AI Food Recognition Endpoint
router.post('/food-recognition', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Simulate AI recognition results (in production, this would use actual ML models)
    const recognitionResults = [
      {
        food: 'rice',
        confidence: 0.95,
        boundingBox: { x: 10, y: 10, width: 200, height: 150 },
        ...foodDatabase['rice']
      },
      {
        food: 'turmeric',
        confidence: 0.87,
        boundingBox: { x: 220, y: 30, width: 80, height: 60 },
        ...foodDatabase['turmeric']
      }
    ];

    // Calculate combined nutritional and Ayurvedic analysis
    const combinedAnalysis = {
      totalCalories: recognitionResults.reduce((sum, item) => sum + item.nutrition.calories, 0),
      dominantDosha: 'pitta', // Calculated based on combined effects
      overallEffect: {
        vata: -0.5,
        pitta: 0.2,
        kapha: 0.8
      },
      recommendations: [
        'Add cooling spices like coriander',
        'Consume during lunch for better digestion',
        'Pair with vegetables for balanced nutrition'
      ],
      seasonalSuitability: 'Good for current season',
      preparationSuggestions: [
        'Cook rice with ghee and mild spices',
        'Add turmeric during cooking process'
      ]
    };

    res.json({
      success: true,
      results: recognitionResults,
      analysis: combinedAnalysis,
      processingTime: '2.1s',
      modelVersion: 'NutriVeda-AI-v2.1',
      imagePath: req.file.path
    });

  } catch (error) {
    console.error('Food recognition error:', error);
    res.status(500).json({ error: 'AI processing failed', details: error.message });
  }
});

// ML Nutrition Recommendations
router.post('/ml-recommendations', async (req, res) => {
  try {
    const { userId, healthGoals, currentDosha, dietaryRestrictions, preferences } = req.body;

    // Simulate ML processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    const recommendations = {
      personalizedMeals: [
        {
          id: 1,
          name: 'Vata-Balancing Breakfast',
          description: 'Warm oatmeal with ghee, dates, and almonds',
          ingredients: ['oats', 'ghee', 'dates', 'almonds', 'cardamom'],
          nutrition: { calories: 320, protein: 8, carbs: 45, fat: 12 },
          ayurvedicScore: 0.92,
          preparationTime: '15 minutes',
          difficulty: 'easy'
        },
        {
          id: 2,
          name: 'Pitta-Cooling Lunch',
          description: 'Coconut rice with cucumber raita and mint',
          ingredients: ['basmati rice', 'coconut', 'cucumber', 'yogurt', 'mint'],
          nutrition: { calories: 280, protein: 6, carbs: 52, fat: 8 },
          ayurvedicScore: 0.88,
          preparationTime: '25 minutes',
          difficulty: 'medium'
        }
      ],
      doshaBalance: {
        current: { vata: 0.6, pitta: 0.8, kapha: 0.4 },
        target: { vata: 0.5, pitta: 0.5, kapha: 0.5 },
        improvement: { vata: -0.1, pitta: -0.3, kapha: 0.1 }
      },
      nutritionalGaps: [
        { nutrient: 'Vitamin D', current: '15 IU', recommended: '25 IU', foods: ['mushrooms', 'fortified milk'] },
        { nutrient: 'Iron', current: '8mg', recommended: '12mg', foods: ['spinach', 'lentils'] }
      ],
      weeklyPlan: {
        monday: { breakfast: 'Vata-Balancing Breakfast', lunch: 'Pitta-Cooling Lunch', dinner: 'Kapha-Light Dinner' },
        tuesday: { breakfast: 'Energizing Smoothie', lunch: 'Quinoa Salad', dinner: 'Mung Dal Soup' }
        // ... rest of week
      },
      confidenceScore: 0.94,
      lastUpdated: new Date().toISOString()
    };

    res.json({
      success: true,
      recommendations,
      mlModelVersion: 'NutriVeda-ML-v3.2',
      processingTime: '1.5s'
    });

  } catch (error) {
    console.error('ML recommendations error:', error);
    res.status(500).json({ error: 'ML processing failed', details: error.message });
  }
});

// AI Analytics Data
router.get('/analytics/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { timeRange = '30d' } = req.query;

    // Simulate analytics processing
    await new Promise(resolve => setTimeout(resolve, 1000));

    const analytics = {
      doshaProgression: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        datasets: [
          {
            label: 'Vata',
            data: [0.8, 0.7, 0.6, 0.5],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)'
          },
          {
            label: 'Pitta',
            data: [0.9, 0.8, 0.7, 0.6],
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)'
          },
          {
            label: 'Kapha',
            data: [0.3, 0.4, 0.4, 0.5],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)'
          }
        ]
      },
      healthMetrics: {
        energy: { current: 8.2, trend: '+0.8', target: 9.0 },
        digestion: { current: 7.5, trend: '+1.2', target: 8.5 },
        sleep: { current: 7.8, trend: '+0.5', target: 8.5 },
        mood: { current: 8.0, trend: '+0.3', target: 8.5 }
      },
      aiInsights: [
        {
          type: 'success',
          title: 'Excellent Progress',
          message: 'Your Pitta levels have decreased by 30% this month',
          confidence: 0.92,
          actionable: true,
          recommendations: ['Continue current meal plan', 'Add more cooling foods']
        },
        {
          type: 'warning',
          title: 'Attention Needed',
          message: 'Vata imbalance detected in evening meals',
          confidence: 0.87,
          actionable: true,
          recommendations: ['Add warm, grounding foods for dinner', 'Include healthy fats']
        }
      ],
      complianceScore: 0.89,
      predictedOutcomes: {
        nextWeek: { vata: 0.45, pitta: 0.55, kapha: 0.52 },
        nextMonth: { vata: 0.40, pitta: 0.50, kapha: 0.55 }
      }
    };

    res.json({
      success: true,
      analytics,
      generatedAt: new Date().toISOString(),
      aiVersion: 'NutriVeda-Analytics-v2.8'
    });

  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Analytics processing failed', details: error.message });
  }
});

// AI Meal Planning
router.post('/meal-planning', async (req, res) => {
  try {
    const { preferences, restrictions, goals, timeframe } = req.body;

    // Simulate AI meal planning
    await new Promise(resolve => setTimeout(resolve, 2000));

    const mealPlan = {
      planId: `plan_${Date.now()}`,
      duration: timeframe || '7 days',
      meals: {
        day1: {
          breakfast: {
            name: 'Golden Milk Oatmeal',
            ingredients: ['oats', 'turmeric', 'almond milk', 'honey', 'cinnamon'],
            nutrition: { calories: 280, protein: 8, carbs: 42, fat: 9 },
            prepTime: 10,
            ayurvedicScore: 0.91
          },
          lunch: {
            name: 'Quinoa Buddha Bowl',
            ingredients: ['quinoa', 'roasted vegetables', 'tahini', 'sprouts'],
            nutrition: { calories: 420, protein: 15, carbs: 58, fat: 16 },
            prepTime: 25,
            ayurvedicScore: 0.88
          },
          dinner: {
            name: 'Mung Dal Soup',
            ingredients: ['mung dal', 'ginger', 'cumin', 'ghee', 'cilantro'],
            nutrition: { calories: 220, protein: 12, carbs: 35, fat: 6 },
            prepTime: 30,
            ayurvedicScore: 0.95
          }
        }
        // ... additional days
      },
      shoppingList: [
        { item: 'Organic Oats', quantity: '1 lb', category: 'grains' },
        { item: 'Turmeric Powder', quantity: '100g', category: 'spices' },
        { item: 'Almond Milk', quantity: '1 liter', category: 'dairy alternatives' }
      ],
      nutritionalSummary: {
        dailyAverage: { calories: 1850, protein: 75, carbs: 245, fat: 68 },
        weeklyBalance: { vata: 0.3, pitta: 0.4, kapha: 0.3 }
      },
      aiConfidence: 0.93,
      customizations: [
        'Adjusted for Pitta constitution',
        'Included seasonal ingredients',
        'Optimized for weight management goal'
      ]
    };

    res.json({
      success: true,
      mealPlan,
      generatedAt: new Date().toISOString(),
      aiVersion: 'NutriVeda-MealPlanner-v1.9'
    });

  } catch (error) {
    console.error('Meal planning error:', error);
    res.status(500).json({ error: 'Meal planning failed', details: error.message });
  }
});

// Health Monitoring AI
router.post('/health-monitoring', async (req, res) => {
  try {
    const { vitals, symptoms, lifestyle } = req.body;

    // Simulate AI health analysis
    await new Promise(resolve => setTimeout(resolve, 1200));

    const healthAnalysis = {
      overallScore: 8.2,
      riskFactors: [
        { factor: 'Stress Level', severity: 'moderate', impact: 0.3 },
        { factor: 'Sleep Quality', severity: 'low', impact: 0.1 }
      ],
      recommendations: [
        {
          category: 'nutrition',
          priority: 'high',
          action: 'Increase magnesium-rich foods',
          foods: ['spinach', 'almonds', 'dark chocolate']
        },
        {
          category: 'lifestyle',
          priority: 'medium',
          action: 'Practice pranayama breathing',
          duration: '10 minutes daily'
        }
      ],
      alerts: [],
      nextCheckup: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    };

    res.json({
      success: true,
      analysis: healthAnalysis,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Health monitoring error:', error);
    res.status(500).json({ error: 'Health monitoring failed', details: error.message });
  }
});

module.exports = router;