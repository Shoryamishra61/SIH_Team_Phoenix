const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../app');
const User = require('../../models/User');
const MealPlan = require('../../models/MealPlan');
const NutritionLog = require('../../models/NutritionLog');
const jwt = require('jsonwebtoken');

describe('Nutrition API Integration Tests', () => {
  let authToken;
  let userId;
  let testUser;

  beforeAll(async () => {
    // Connect to test database
    const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/sih_nutrition_test';
    await mongoose.connect(mongoUri);

    // Create test user
    testUser = new User({
      email: 'nutrition@example.com',
      password: 'hashedpassword123',
      name: 'Nutrition Test User',
      age: 28,
      gender: 'female',
      height: 165,
      weight: 60,
      activityLevel: 'active',
      dietaryPreferences: ['vegetarian'],
      allergies: ['nuts'],
      healthGoals: ['weight_loss', 'muscle_gain']
    });
    await testUser.save();
    userId = testUser._id;

    // Generate auth token
    authToken = jwt.sign(
      { userId: userId.toString() },
      process.env.JWT_SECRET || 'test_secret',
      { expiresIn: '1h' }
    );
  });

  afterAll(async () => {
    // Clean up test data
    await User.deleteMany({});
    await MealPlan.deleteMany({});
    await NutritionLog.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear nutrition data before each test
    await MealPlan.deleteMany({});
    await NutritionLog.deleteMany({});
  });

  describe('GET /api/nutrition/foods/search', () => {
    it('should search for foods', async () => {
      const response = await request(app)
        .get('/api/nutrition/foods/search?q=apple')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.foods)).toBe(true);
      expect(response.body.data.foods.length).toBeGreaterThan(0);
      expect(response.body.data.foods[0]).toHaveProperty('name');
      expect(response.body.data.foods[0]).toHaveProperty('calories');
      expect(response.body.data.foods[0]).toHaveProperty('nutrients');
    });

    it('should validate search query', async () => {
      const response = await request(app)
        .get('/api/nutrition/foods/search')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should handle pagination', async () => {
      const response = await request(app)
        .get('/api/nutrition/foods/search?q=chicken&page=1&limit=5')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.foods.length).toBeLessThanOrEqual(5);
      expect(response.body.data.pagination).toBeDefined();
    });

    it('should filter by category', async () => {
      const response = await request(app)
        .get('/api/nutrition/foods/search?q=apple&category=fruits')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.foods).toBeDefined();
    });
  });

  describe('GET /api/nutrition/foods/:id', () => {
    it('should get detailed food information', async () => {
      // First search for a food to get an ID
      const searchResponse = await request(app)
        .get('/api/nutrition/foods/search?q=banana')
        .expect(200);

      const foodId = searchResponse.body.data.foods[0].id;

      const response = await request(app)
        .get(`/api/nutrition/foods/${foodId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.food).toHaveProperty('name');
      expect(response.body.data.food).toHaveProperty('nutrients');
      expect(response.body.data.food).toHaveProperty('servingSizes');
    });

    it('should return 404 for non-existent food', async () => {
      const response = await request(app)
        .get('/api/nutrition/foods/999999')
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/nutrition/analyze', () => {
    it('should analyze meal nutrition', async () => {
      const mealData = {
        foods: [
          {
            id: '12345',
            name: 'Grilled Chicken Breast',
            quantity: 150,
            unit: 'grams'
          },
          {
            id: '67890',
            name: 'Brown Rice',
            quantity: 100,
            unit: 'grams'
          }
        ]
      };

      const response = await request(app)
        .post('/api/nutrition/analyze')
        .send(mealData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.analysis).toHaveProperty('totalCalories');
      expect(response.body.data.analysis).toHaveProperty('macronutrients');
      expect(response.body.data.analysis).toHaveProperty('micronutrients');
      expect(response.body.data.analysis).toHaveProperty('healthScore');
    });

    it('should validate meal data', async () => {
      const invalidMealData = {
        foods: []
      };

      const response = await request(app)
        .post('/api/nutrition/analyze')
        .send(invalidMealData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should handle rate limiting', async () => {
      const mealData = {
        foods: [
          {
            id: '12345',
            name: 'Apple',
            quantity: 1,
            unit: 'piece'
          }
        ]
      };

      // Make multiple requests to trigger rate limit
      const promises = Array(15).fill().map(() => 
        request(app)
          .post('/api/nutrition/analyze')
          .send(mealData)
      );

      const responses = await Promise.all(promises);
      const rateLimitedResponses = responses.filter(res => res.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/nutrition/meal-plans', () => {
    it('should create a meal plan', async () => {
      const mealPlanData = {
        name: 'Weekly Healthy Plan',
        description: 'A balanced meal plan for the week',
        duration: 7,
        targetCalories: 2000,
        meals: [
          {
            day: 1,
            type: 'breakfast',
            name: 'Oatmeal with Berries',
            foods: [
              {
                id: '11111',
                name: 'Oats',
                quantity: 50,
                unit: 'grams'
              }
            ]
          }
        ]
      };

      const response = await request(app)
        .post('/api/nutrition/meal-plans')
        .set('Authorization', `Bearer ${authToken}`)
        .send(mealPlanData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.mealPlan.name).toBe('Weekly Healthy Plan');
      expect(response.body.data.mealPlan.userId).toBe(userId.toString());
    });

    it('should validate meal plan data', async () => {
      const invalidData = {
        name: '',
        duration: -1
      };

      const response = await request(app)
        .post('/api/nutrition/meal-plans')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should require authentication', async () => {
      const mealPlanData = {
        name: 'Test Plan',
        duration: 7
      };

      await request(app)
        .post('/api/nutrition/meal-plans')
        .send(mealPlanData)
        .expect(401);
    });
  });

  describe('GET /api/nutrition/meal-plans', () => {
    beforeEach(async () => {
      // Create test meal plans
      const mealPlans = [
        {
          userId,
          name: 'Plan 1',
          description: 'First plan',
          duration: 7,
          targetCalories: 2000,
          meals: []
        },
        {
          userId,
          name: 'Plan 2',
          description: 'Second plan',
          duration: 14,
          targetCalories: 2200,
          meals: []
        }
      ];

      await MealPlan.insertMany(mealPlans);
    });

    it('should retrieve user meal plans', async () => {
      const response = await request(app)
        .get('/api/nutrition/meal-plans')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.mealPlans).toHaveLength(2);
      expect(response.body.data.mealPlans[0].name).toBe('Plan 1');
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/nutrition/meal-plans?page=1&limit=1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.mealPlans).toHaveLength(1);
      expect(response.body.data.pagination.total).toBe(2);
    });
  });

  describe('GET /api/nutrition/meal-plans/:id', () => {
    let mealPlanId;

    beforeEach(async () => {
      const mealPlan = new MealPlan({
        userId,
        name: 'Test Plan',
        description: 'A test meal plan',
        duration: 7,
        targetCalories: 2000,
        meals: [
          {
            day: 1,
            type: 'breakfast',
            name: 'Morning Meal',
            foods: []
          }
        ]
      });
      await mealPlan.save();
      mealPlanId = mealPlan._id;
    });

    it('should retrieve a specific meal plan', async () => {
      const response = await request(app)
        .get(`/api/nutrition/meal-plans/${mealPlanId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.mealPlan.name).toBe('Test Plan');
      expect(response.body.data.mealPlan._id).toBe(mealPlanId.toString());
    });

    it('should return 404 for non-existent meal plan', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/nutrition/meal-plans/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/nutrition/log', () => {
    it('should log a meal', async () => {
      const logData = {
        mealType: 'breakfast',
        foods: [
          {
            id: '12345',
            name: 'Scrambled Eggs',
            quantity: 2,
            unit: 'pieces',
            calories: 140,
            protein: 12,
            carbs: 1,
            fat: 10
          }
        ],
        timestamp: new Date().toISOString()
      };

      const response = await request(app)
        .post('/api/nutrition/log')
        .set('Authorization', `Bearer ${authToken}`)
        .send(logData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.log.mealType).toBe('breakfast');
      expect(response.body.data.log.userId).toBe(userId.toString());
    });

    it('should validate log data', async () => {
      const invalidData = {
        mealType: 'invalid_type',
        foods: []
      };

      const response = await request(app)
        .post('/api/nutrition/log')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('GET /api/nutrition/progress', () => {
    beforeEach(async () => {
      // Create test nutrition logs
      const logs = Array(7).fill().map((_, index) => ({
        userId,
        mealType: 'breakfast',
        foods: [
          {
            id: '12345',
            name: 'Test Food',
            quantity: 100,
            unit: 'grams',
            calories: 200 + index * 10,
            protein: 20,
            carbs: 30,
            fat: 10
          }
        ],
        totalCalories: 200 + index * 10,
        totalProtein: 20,
        totalCarbs: 30,
        totalFat: 10,
        timestamp: new Date(Date.now() - index * 24 * 60 * 60 * 1000)
      }));

      await NutritionLog.insertMany(logs);
    });

    it('should retrieve nutrition progress', async () => {
      const response = await request(app)
        .get('/api/nutrition/progress?period=7d')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.progress).toBeDefined();
      expect(response.body.data.progress.dailyAverages).toBeDefined();
      expect(response.body.data.progress.trends).toBeDefined();
    });

    it('should validate period parameter', async () => {
      const response = await request(app)
        .get('/api/nutrition/progress?period=invalid')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('GET /api/nutrition/recommendations', () => {
    it('should get personalized nutrition recommendations', async () => {
      const response = await request(app)
        .get('/api/nutrition/recommendations')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.recommendations).toBeDefined();
      expect(Array.isArray(response.body.data.recommendations)).toBe(true);
    });

    it('should handle AI rate limiting', async () => {
      // Make multiple requests to trigger AI rate limit
      const promises = Array(8).fill().map(() => 
        request(app)
          .get('/api/nutrition/recommendations')
          .set('Authorization', `Bearer ${authToken}`)
      );

      const responses = await Promise.all(promises);
      const rateLimitedResponses = responses.filter(res => res.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/nutrition/shopping-list', () => {
    let mealPlanId;

    beforeEach(async () => {
      const mealPlan = new MealPlan({
        userId,
        name: 'Shopping Test Plan',
        duration: 7,
        meals: [
          {
            day: 1,
            type: 'breakfast',
            name: 'Test Meal',
            foods: [
              {
                id: '12345',
                name: 'Eggs',
                quantity: 6,
                unit: 'pieces'
              },
              {
                id: '67890',
                name: 'Milk',
                quantity: 500,
                unit: 'ml'
              }
            ]
          }
        ]
      });
      await mealPlan.save();
      mealPlanId = mealPlan._id;
    });

    it('should generate shopping list from meal plan', async () => {
      const response = await request(app)
        .get(`/api/nutrition/shopping-list?mealPlanId=${mealPlanId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.shoppingList).toBeDefined();
      expect(Array.isArray(response.body.data.shoppingList.items)).toBe(true);
      expect(response.body.data.shoppingList.items.length).toBeGreaterThan(0);
    });

    it('should validate meal plan ID', async () => {
      const response = await request(app)
        .get('/api/nutrition/shopping-list?mealPlanId=invalid')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('GET /api/nutrition/foods/nutrient-rich', () => {
    it('should get nutrient-rich foods', async () => {
      const response = await request(app)
        .get('/api/nutrition/foods/nutrient-rich?nutrient=protein')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.foods).toBeDefined();
      expect(Array.isArray(response.body.data.foods)).toBe(true);
    });

    it('should validate nutrient parameter', async () => {
      const response = await request(app)
        .get('/api/nutrition/foods/nutrient-rich?nutrient=invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('POST /api/nutrition/calculate-serving', () => {
    it('should calculate serving size', async () => {
      const servingData = {
        foodId: '12345',
        targetCalories: 300
      };

      const response = await request(app)
        .post('/api/nutrition/calculate-serving')
        .send(servingData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.serving).toBeDefined();
      expect(response.body.data.serving).toHaveProperty('quantity');
      expect(response.body.data.serving).toHaveProperty('unit');
    });

    it('should validate serving calculation data', async () => {
      const invalidData = {
        foodId: '',
        targetCalories: -100
      };

      const response = await request(app)
        .post('/api/nutrition/calculate-serving')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });
});