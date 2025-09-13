const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../app');
const User = require('../../models/User');
const HealthRecord = require('../../models/HealthRecord');
const jwt = require('jsonwebtoken');

describe('Health API Integration Tests', () => {
  let authToken;
  let userId;
  let testUser;

  beforeAll(async () => {
    // Connect to test database
    const mongoUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/sih_health_test';
    await mongoose.connect(mongoUri);

    // Create test user
    testUser = new User({
      email: 'test@example.com',
      password: 'hashedpassword123',
      name: 'Test User',
      age: 25,
      gender: 'male',
      height: 175,
      weight: 70,
      activityLevel: 'moderate'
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
    await HealthRecord.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear health records before each test
    await HealthRecord.deleteMany({});
  });

  describe('POST /api/health/records', () => {
    it('should create a new health record', async () => {
      const healthData = {
        heartRate: 72,
        bloodPressure: {
          systolic: 120,
          diastolic: 80
        },
        weight: 70.5,
        steps: 8500,
        sleepHours: 7.5,
        waterIntake: 2.2,
        mood: 'good',
        energyLevel: 8,
        stressLevel: 3
      };

      const response = await request(app)
        .post('/api/health/records')
        .set('Authorization', `Bearer ${authToken}`)
        .send(healthData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.heartRate).toBe(72);
      expect(response.body.data.userId).toBe(userId.toString());
      expect(response.body.data.bloodPressure.systolic).toBe(120);
    });

    it('should validate required fields', async () => {
      const invalidData = {
        heartRate: 'invalid'
      };

      const response = await request(app)
        .post('/api/health/records')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should require authentication', async () => {
      const healthData = {
        heartRate: 72,
        bloodPressure: {
          systolic: 120,
          diastolic: 80
        }
      };

      await request(app)
        .post('/api/health/records')
        .send(healthData)
        .expect(401);
    });

    it('should handle rate limiting', async () => {
      const healthData = {
        heartRate: 72,
        bloodPressure: {
          systolic: 120,
          diastolic: 80
        }
      };

      // Make multiple requests to trigger rate limit
      const promises = Array(20).fill().map(() => 
        request(app)
          .post('/api/health/records')
          .set('Authorization', `Bearer ${authToken}`)
          .send(healthData)
      );

      const responses = await Promise.all(promises);
      const rateLimitedResponses = responses.filter(res => res.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/health/records', () => {
    beforeEach(async () => {
      // Create test health records
      const records = [
        {
          userId,
          heartRate: 70,
          bloodPressure: { systolic: 118, diastolic: 78 },
          weight: 70,
          steps: 8000,
          timestamp: new Date('2024-01-01')
        },
        {
          userId,
          heartRate: 75,
          bloodPressure: { systolic: 122, diastolic: 82 },
          weight: 70.2,
          steps: 9000,
          timestamp: new Date('2024-01-02')
        },
        {
          userId,
          heartRate: 68,
          bloodPressure: { systolic: 115, diastolic: 75 },
          weight: 69.8,
          steps: 7500,
          timestamp: new Date('2024-01-03')
        }
      ];

      await HealthRecord.insertMany(records);
    });

    it('should retrieve user health records with pagination', async () => {
      const response = await request(app)
        .get('/api/health/records?page=1&limit=2')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.records).toHaveLength(2);
      expect(response.body.data.pagination.total).toBe(3);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.pages).toBe(2);
    });

    it('should filter records by date range', async () => {
      const response = await request(app)
        .get('/api/health/records?startDate=2024-01-01&endDate=2024-01-02')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.records).toHaveLength(2);
    });

    it('should sort records by timestamp descending by default', async () => {
      const response = await request(app)
        .get('/api/health/records')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const records = response.body.data.records;
      expect(new Date(records[0].timestamp)).toBeInstanceOf(Date);
      expect(new Date(records[0].timestamp).getTime())
        .toBeGreaterThanOrEqual(new Date(records[1].timestamp).getTime());
    });

    it('should validate pagination parameters', async () => {
      const response = await request(app)
        .get('/api/health/records?page=0&limit=1001')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('GET /api/health/records/:id', () => {
    let recordId;

    beforeEach(async () => {
      const record = new HealthRecord({
        userId,
        heartRate: 72,
        bloodPressure: { systolic: 120, diastolic: 80 },
        weight: 70,
        steps: 8500
      });
      await record.save();
      recordId = record._id;
    });

    it('should retrieve a specific health record', async () => {
      const response = await request(app)
        .get(`/api/health/records/${recordId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.heartRate).toBe(72);
      expect(response.body.data._id).toBe(recordId.toString());
    });

    it('should return 404 for non-existent record', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/health/records/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });

    it('should validate ObjectId format', async () => {
      const response = await request(app)
        .get('/api/health/records/invalid-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should not allow access to other users records', async () => {
      // Create another user's record
      const otherUser = new User({
        email: 'other@example.com',
        password: 'hashedpassword123',
        name: 'Other User'
      });
      await otherUser.save();

      const otherRecord = new HealthRecord({
        userId: otherUser._id,
        heartRate: 80,
        bloodPressure: { systolic: 130, diastolic: 85 }
      });
      await otherRecord.save();

      const response = await request(app)
        .get(`/api/health/records/${otherRecord._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/health/records/:id', () => {
    let recordId;

    beforeEach(async () => {
      const record = new HealthRecord({
        userId,
        heartRate: 72,
        bloodPressure: { systolic: 120, diastolic: 80 },
        weight: 70,
        steps: 8500
      });
      await record.save();
      recordId = record._id;
    });

    it('should update a health record', async () => {
      const updateData = {
        heartRate: 75,
        bloodPressure: {
          systolic: 125,
          diastolic: 85
        },
        mood: 'excellent'
      };

      const response = await request(app)
        .put(`/api/health/records/${recordId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.heartRate).toBe(75);
      expect(response.body.data.bloodPressure.systolic).toBe(125);
      expect(response.body.data.mood).toBe('excellent');
    });

    it('should validate update data', async () => {
      const invalidData = {
        heartRate: -10,
        bloodPressure: {
          systolic: 300
        }
      };

      const response = await request(app)
        .put(`/api/health/records/${recordId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('DELETE /api/health/records/:id', () => {
    let recordId;

    beforeEach(async () => {
      const record = new HealthRecord({
        userId,
        heartRate: 72,
        bloodPressure: { systolic: 120, diastolic: 80 }
      });
      await record.save();
      recordId = record._id;
    });

    it('should delete a health record', async () => {
      const response = await request(app)
        .delete(`/api/health/records/${recordId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');

      // Verify record is deleted
      const deletedRecord = await HealthRecord.findById(recordId);
      expect(deletedRecord).toBeNull();
    });

    it('should return 404 for non-existent record', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .delete(`/api/health/records/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/health/analytics', () => {
    beforeEach(async () => {
      // Create test data for analytics
      const records = Array(30).fill().map((_, index) => ({
        userId,
        heartRate: 70 + Math.floor(Math.random() * 20),
        bloodPressure: {
          systolic: 115 + Math.floor(Math.random() * 20),
          diastolic: 75 + Math.floor(Math.random() * 15)
        },
        weight: 70 + (Math.random() - 0.5) * 2,
        steps: 7000 + Math.floor(Math.random() * 5000),
        timestamp: new Date(Date.now() - index * 24 * 60 * 60 * 1000)
      }));

      await HealthRecord.insertMany(records);
    });

    it('should return health analytics', async () => {
      const response = await request(app)
        .get('/api/health/analytics?period=30d')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.averages).toBeDefined();
      expect(response.body.data.trends).toBeDefined();
      expect(response.body.data.insights).toBeDefined();
    });

    it('should validate period parameter', async () => {
      const response = await request(app)
        .get('/api/health/analytics?period=invalid')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('GET /api/health/insights', () => {
    it('should return personalized health insights', async () => {
      const response = await request(app)
        .get('/api/health/insights')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.insights).toBeDefined();
      expect(Array.isArray(response.body.data.insights)).toBe(true);
    });

    it('should handle rate limiting for AI insights', async () => {
      // Make multiple requests to trigger AI rate limit
      const promises = Array(10).fill().map(() => 
        request(app)
          .get('/api/health/insights')
          .set('Authorization', `Bearer ${authToken}`)
      );

      const responses = await Promise.all(promises);
      const rateLimitedResponses = responses.filter(res => res.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });
});