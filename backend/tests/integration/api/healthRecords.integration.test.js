// Health Records API Integration Tests
// Tests complete health records management including CRUD operations, validation, and analytics

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../../src/app');
const User = require('../../../src/models/User');
const HealthRecord = require('../../../src/models/HealthRecord');
const { TestDataGenerator, AuthHelper } = require('../../utils/testUtils');
const { setupTestDatabase, clearDatabase } = require('../../setup/database.setup');
const { redisUtils } = require('../../setup/redis.setup');

describe('Health Records API Integration Tests', () => {
  let testUser;
  let userToken;
  let doctorUser;
  let doctorToken;
  let adminUser;
  let adminToken;
  let testHealthRecord;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    await redisUtils.clearAll();
    
    // Create test users
    testUser = TestDataGenerator.generateUser();
    doctorUser = TestDataGenerator.generateUser({ role: 'doctor' });
    adminUser = TestDataGenerator.generateUser({ role: 'admin' });
    
    // Create users in database
    const hashedPassword = await AuthHelper.hashPassword('SecurePass123!');
    
    const userDoc = await User.create({
      ...testUser,
      password: hashedPassword,
      isVerified: true
    });
    
    const doctorDoc = await User.create({
      ...doctorUser,
      password: hashedPassword,
      isVerified: true
    });
    
    const adminDoc = await User.create({
      ...adminUser,
      password: hashedPassword,
      isVerified: true
    });
    
    // Generate tokens
    userToken = AuthHelper.createUserToken(userDoc);
    doctorToken = AuthHelper.createUserToken(doctorDoc);
    adminToken = AuthHelper.createUserToken(adminDoc);
    
    // Update test user with actual database ID
    testUser._id = userDoc._id;
    doctorUser._id = doctorDoc._id;
    adminUser._id = adminDoc._id;
    
    // Generate test health record
    testHealthRecord = TestDataGenerator.generateHealthRecord(testUser._id);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/health-records', () => {
    it('should create a new health record successfully', async () => {
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(testHealthRecord);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('created successfully');
      expect(response.body.data.healthRecord).toBeDefined();
      expect(response.body.data.healthRecord.userId.toString()).toBe(testUser._id.toString());
      expect(response.body.data.healthRecord.vitals).toEqual(testHealthRecord.vitals);
      
      // Verify record was created in database
      const createdRecord = await HealthRecord.findById(response.body.data.healthRecord._id);
      expect(createdRecord).toBeTruthy();
      expect(createdRecord.userId.toString()).toBe(testUser._id.toString());
    });

    it('should validate required fields', async () => {
      const invalidRecord = {
        // Missing required fields
        notes: 'Test notes'
      };

      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(invalidRecord);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should validate vital signs ranges', async () => {
      const invalidVitals = {
        ...testHealthRecord,
        vitals: {
          bloodPressure: {
            systolic: 300, // Invalid - too high
            diastolic: 50
          },
          heartRate: -10, // Invalid - negative
          temperature: 50, // Invalid - too high
          weight: -5, // Invalid - negative
          height: 300 // Invalid - too high
        }
      };

      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(invalidVitals);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors.some(err => 
        err.field && err.field.includes('vitals')
      )).toBe(true);
    });

    it('should not allow creating records for other users', async () => {
      const recordForOtherUser = {
        ...testHealthRecord,
        userId: doctorUser._id // Different user
      };

      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(recordForOtherUser);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not authorized');
    });

    it('should allow doctors to create records for patients', async () => {
      const recordForPatient = {
        ...testHealthRecord,
        userId: testUser._id,
        recordedBy: doctorUser._id,
        recordType: 'clinical_visit'
      };

      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(recordForPatient);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.healthRecord.recordedBy.toString()).toBe(doctorUser._id.toString());
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/health-records')
        .send(testHealthRecord);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('No token provided');
    });

    it('should handle file uploads for medical documents', async () => {
      const recordWithFiles = {
        ...testHealthRecord,
        attachments: [
          {
            filename: 'test-report.pdf',
            fileType: 'application/pdf',
            fileSize: 1024000,
            description: 'Blood test report'
          }
        ]
      };

      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(recordWithFiles);

      expect(response.status).toBe(201);
      expect(response.body.data.healthRecord.attachments).toBeDefined();
      expect(response.body.data.healthRecord.attachments.length).toBe(1);
    });
  });

  describe('GET /api/health-records', () => {
    beforeEach(async () => {
      // Create multiple health records for testing
      const records = [];
      for (let i = 0; i < 5; i++) {
        const record = TestDataGenerator.generateHealthRecord(testUser._id);
        record.recordDate = new Date(Date.now() - (i * 24 * 60 * 60 * 1000)); // Different dates
        records.push(record);
      }
      
      await HealthRecord.insertMany(records);
    });

    it('should get user health records with pagination', async () => {
      const response = await request(app)
        .get('/api/health-records?page=1&limit=3')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.healthRecords).toBeDefined();
      expect(response.body.data.healthRecords.length).toBeLessThanOrEqual(3);
      expect(response.body.data.pagination).toBeDefined();
      expect(response.body.data.pagination.total).toBe(5);
      expect(response.body.data.pagination.pages).toBe(2);
    });

    it('should filter records by date range', async () => {
      const startDate = new Date(Date.now() - (2 * 24 * 60 * 60 * 1000));
      const endDate = new Date();
      
      const response = await request(app)
        .get(`/api/health-records?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.healthRecords.length).toBeGreaterThan(0);
      
      // Verify all records are within date range
      response.body.data.healthRecords.forEach(record => {
        const recordDate = new Date(record.recordDate);
        expect(recordDate).toBeInstanceOf(Date);
        expect(recordDate.getTime()).toBeGreaterThanOrEqual(startDate.getTime());
        expect(recordDate.getTime()).toBeLessThanOrEqual(endDate.getTime());
      });
    });

    it('should filter records by type', async () => {
      // Create records with specific types
      await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(testUser._id),
        recordType: 'self_reported'
      });
      
      await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(testUser._id),
        recordType: 'clinical_visit'
      });

      const response = await request(app)
        .get('/api/health-records?type=self_reported')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      // Verify all returned records are of the requested type
      response.body.data.healthRecords.forEach(record => {
        expect(record.recordType).toBe('self_reported');
      });
    });

    it('should sort records by date (newest first by default)', async () => {
      const response = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      const records = response.body.data.healthRecords;
      if (records.length > 1) {
        for (let i = 0; i < records.length - 1; i++) {
          const currentDate = new Date(records[i].recordDate);
          const nextDate = new Date(records[i + 1].recordDate);
          expect(currentDate.getTime()).toBeGreaterThanOrEqual(nextDate.getTime());
        }
      }
    });

    it('should not return records from other users', async () => {
      // Create record for another user
      const otherUser = await User.create({
        ...TestDataGenerator.generateUser(),
        password: await AuthHelper.hashPassword('SecurePass123!'),
        isVerified: true
      });
      
      await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(otherUser._id)
      });

      const response = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      // Verify all records belong to the authenticated user
      response.body.data.healthRecords.forEach(record => {
        expect(record.userId.toString()).toBe(testUser._id.toString());
      });
    });

    it('should allow doctors to view patient records with permission', async () => {
      // Create patient-doctor relationship or permission
      const response = await request(app)
        .get(`/api/health-records?userId=${testUser._id}`)
        .set('Authorization', `Bearer ${doctorToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /api/health-records/:id', () => {
    let createdRecord;

    beforeEach(async () => {
      createdRecord = await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(testUser._id)
      });
    });

    it('should get specific health record by ID', async () => {
      const response = await request(app)
        .get(`/api/health-records/${createdRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.healthRecord).toBeDefined();
      expect(response.body.data.healthRecord._id).toBe(createdRecord._id.toString());
      expect(response.body.data.healthRecord.userId.toString()).toBe(testUser._id.toString());
    });

    it('should return 404 for non-existent record', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/health-records/${nonExistentId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });

    it('should not allow access to other users records', async () => {
      // Create record for another user
      const otherUser = await User.create({
        ...TestDataGenerator.generateUser(),
        password: await AuthHelper.hashPassword('SecurePass123!'),
        isVerified: true
      });
      
      const otherUserRecord = await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(otherUser._id)
      });

      const response = await request(app)
        .get(`/api/health-records/${otherUserRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not authorized');
    });

    it('should validate ObjectId format', async () => {
      const response = await request(app)
        .get('/api/health-records/invalid-id')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid ID format');
    });
  });

  describe('PUT /api/health-records/:id', () => {
    let createdRecord;

    beforeEach(async () => {
      createdRecord = await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(testUser._id)
      });
    });

    it('should update health record successfully', async () => {
      const updateData = {
        vitals: {
          bloodPressure: {
            systolic: 130,
            diastolic: 85
          },
          heartRate: 75,
          temperature: 98.6
        },
        notes: 'Updated notes',
        symptoms: ['Updated symptom']
      };

      const response = await request(app)
        .put(`/api/health-records/${createdRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('updated successfully');
      expect(response.body.data.healthRecord.vitals.bloodPressure.systolic).toBe(130);
      expect(response.body.data.healthRecord.notes).toBe('Updated notes');
      
      // Verify update in database
      const updatedRecord = await HealthRecord.findById(createdRecord._id);
      expect(updatedRecord.vitals.bloodPressure.systolic).toBe(130);
      expect(updatedRecord.notes).toBe('Updated notes');
    });

    it('should not allow updating other users records', async () => {
      const otherUser = await User.create({
        ...TestDataGenerator.generateUser(),
        password: await AuthHelper.hashPassword('SecurePass123!'),
        isVerified: true
      });
      
      const otherUserRecord = await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(otherUser._id)
      });

      const response = await request(app)
        .put(`/api/health-records/${otherUserRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ notes: 'Unauthorized update' });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not authorized');
    });

    it('should validate update data', async () => {
      const invalidUpdateData = {
        vitals: {
          bloodPressure: {
            systolic: -50, // Invalid
            diastolic: 300 // Invalid
          }
        }
      };

      const response = await request(app)
        .put(`/api/health-records/${createdRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(invalidUpdateData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should track update history', async () => {
      const updateData = {
        notes: 'Updated notes with history tracking'
      };

      const response = await request(app)
        .put(`/api/health-records/${createdRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.data.healthRecord.updatedAt).toBeDefined();
      
      const updatedRecord = await HealthRecord.findById(createdRecord._id);
      expect(updatedRecord.updatedAt).toBeDefined();
      expect(new Date(updatedRecord.updatedAt).getTime()).toBeGreaterThan(
        new Date(updatedRecord.createdAt).getTime()
      );
    });
  });

  describe('DELETE /api/health-records/:id', () => {
    let createdRecord;

    beforeEach(async () => {
      createdRecord = await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(testUser._id)
      });
    });

    it('should delete health record successfully', async () => {
      const response = await request(app)
        .delete(`/api/health-records/${createdRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted successfully');
      
      // Verify deletion in database
      const deletedRecord = await HealthRecord.findById(createdRecord._id);
      expect(deletedRecord).toBeNull();
    });

    it('should not allow deleting other users records', async () => {
      const otherUser = await User.create({
        ...TestDataGenerator.generateUser(),
        password: await AuthHelper.hashPassword('SecurePass123!'),
        isVerified: true
      });
      
      const otherUserRecord = await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(otherUser._id)
      });

      const response = await request(app)
        .delete(`/api/health-records/${otherUserRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not authorized');
      
      // Verify record still exists
      const stillExists = await HealthRecord.findById(otherUserRecord._id);
      expect(stillExists).toBeTruthy();
    });

    it('should return 404 for non-existent record', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .delete(`/api/health-records/${nonExistentId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('GET /api/health-records/analytics', () => {
    beforeEach(async () => {
      // Create multiple records with different vitals for analytics
      const records = [];
      for (let i = 0; i < 10; i++) {
        const record = TestDataGenerator.generateHealthRecord(testUser._id);
        record.recordDate = new Date(Date.now() - (i * 24 * 60 * 60 * 1000));
        record.vitals.bloodPressure.systolic = 120 + (i * 2);
        record.vitals.heartRate = 70 + i;
        record.vitals.weight = 70 + (i * 0.5);
        records.push(record);
      }
      
      await HealthRecord.insertMany(records);
    });

    it('should get health analytics summary', async () => {
      const response = await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.analytics).toBeDefined();
      expect(response.body.data.analytics.totalRecords).toBe(10);
      expect(response.body.data.analytics.vitalsAverages).toBeDefined();
      expect(response.body.data.analytics.trends).toBeDefined();
    });

    it('should get analytics for specific date range', async () => {
      const startDate = new Date(Date.now() - (5 * 24 * 60 * 60 * 1000));
      const endDate = new Date();
      
      const response = await request(app)
        .get(`/api/health-records/analytics?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.analytics.totalRecords).toBeLessThanOrEqual(6);
    });

    it('should calculate vital signs trends', async () => {
      const response = await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.analytics.trends).toBeDefined();
      expect(response.body.data.analytics.trends.bloodPressure).toBeDefined();
      expect(response.body.data.analytics.trends.heartRate).toBeDefined();
      expect(response.body.data.analytics.trends.weight).toBeDefined();
    });
  });

  describe('Security and Performance Tests', () => {
    it('should handle rate limiting for health record creation', async () => {
      const promises = [];
      
      // Make multiple record creation requests
      for (let i = 0; i < 20; i++) {
        const record = TestDataGenerator.generateHealthRecord(testUser._id);
        promises.push(
          request(app)
            .post('/api/health-records')
            .set('Authorization', `Bearer ${userToken}`)
            .send(record)
        );
      }

      const responses = await Promise.all(promises);
      const successfulCreations = responses.filter(r => r.status === 201).length;
      const rateLimitedRequests = responses.filter(r => r.status === 429).length;

      expect(successfulCreations + rateLimitedRequests).toBe(20);
      expect(rateLimitedRequests).toBeGreaterThan(0);
    });

    it('should sanitize input data', async () => {
      const maliciousRecord = {
        ...testHealthRecord,
        notes: '<script>alert("xss")</script>',
        symptoms: ['<img src=x onerror=alert(1)>']
      };

      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(maliciousRecord);

      if (response.status === 201) {
        expect(response.body.data.healthRecord.notes).not.toContain('<script>');
        expect(response.body.data.healthRecord.symptoms[0]).not.toContain('<img');
      }
    });

    it('should handle concurrent record operations', async () => {
      // Create a record first
      const record = await HealthRecord.create({
        ...TestDataGenerator.generateHealthRecord(testUser._id)
      });

      const promises = [];
      
      // Concurrent read operations
      for (let i = 0; i < 10; i++) {
        promises.push(
          request(app)
            .get(`/api/health-records/${record._id}`)
            .set('Authorization', `Bearer ${userToken}`)
        );
      }

      const responses = await Promise.all(promises);
      const successfulReads = responses.filter(r => r.status === 200).length;
      
      expect(successfulReads).toBe(10);
    });

    it('should validate file upload security', async () => {
      const recordWithMaliciousFile = {
        ...testHealthRecord,
        attachments: [
          {
            filename: '../../../etc/passwd',
            fileType: 'text/plain',
            fileSize: 1024,
            description: 'Malicious file'
          }
        ]
      };

      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(recordWithMaliciousFile);

      // Should either reject the file or sanitize the filename
      if (response.status === 201) {
        expect(response.body.data.healthRecord.attachments[0].filename)
          .not.toContain('../');
      } else {
        expect(response.status).toBe(400);
      }
    });
  });

  describe('Data Export and Import', () => {
    beforeEach(async () => {
      // Create sample records for export
      const records = [];
      for (let i = 0; i < 5; i++) {
        records.push(TestDataGenerator.generateHealthRecord(testUser._id));
      }
      await HealthRecord.insertMany(records);
    });

    it('should export health records in JSON format', async () => {
      const response = await request(app)
        .get('/api/health-records/export?format=json')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('application/json');
      expect(response.body.data.records).toBeDefined();
      expect(response.body.data.records.length).toBe(5);
    });

    it('should export health records in CSV format', async () => {
      const response = await request(app)
        .get('/api/health-records/export?format=csv')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toContain('text/csv');
      expect(response.text).toContain('recordDate');
      expect(response.text).toContain('vitals');
    });
  });
});