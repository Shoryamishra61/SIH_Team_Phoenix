/**
 * Unit Tests for Health Records Service
 * Tests CRUD operations, data validation, analytics, and business logic
 */

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/app');
const User = require('../../src/models/User');
const HealthRecord = require('../../src/models/HealthRecord');
const { calculateBMI, analyzeVitals, generateHealthInsights } = require('../../src/utils/healthAnalytics');

describe('Health Records Service', () => {
  let testUser, adminUser;
  let userToken, adminToken;

  beforeEach(async () => {
    // Create test users
    testUser = new User(await testUtils.createTestUser());
    await testUser.save();
    
    adminUser = new User(await testUtils.createTestUser({
      email: 'admin@example.com',
      role: 'admin'
    }));
    await adminUser.save();
    
    userToken = testUtils.generateTestToken({
      userId: testUser._id.toString(),
      email: testUser.email,
      role: testUser.role
    });
    
    adminToken = testUtils.generateAdminToken({
      userId: adminUser._id.toString(),
      email: adminUser.email,
      role: adminUser.role
    });
  });

  describe('Health Record Creation', () => {
    test('should create health record with valid data', async () => {
      const healthData = {
        type: 'vitals',
        data: {
          bloodPressure: {
            systolic: 120,
            diastolic: 80
          },
          heartRate: 72,
          temperature: 98.6,
          weight: 70,
          height: 175
        },
        source: 'manual',
        notes: 'Regular checkup'
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(healthData);
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.record.type).toBe(healthData.type);
      expect(response.body.data.record.userId).toBe(testUser._id.toString());
      expect(response.body.data.record.data.bloodPressure.systolic).toBe(120);
      expect(response.body.data.record.recordedAt).toBeDefined();
    });

    test('should auto-calculate BMI when height and weight provided', async () => {
      const healthData = {
        type: 'vitals',
        data: {
          weight: 70, // kg
          height: 175 // cm
        },
        source: 'manual'
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(healthData);
      
      expect(response.status).toBe(201);
      expect(response.body.data.record.data.bmi).toBeDefined();
      expect(response.body.data.record.data.bmi).toBeCloseTo(22.86, 2);
    });

    test('should reject health record with invalid type', async () => {
      const healthData = {
        type: 'invalid-type',
        data: {
          heartRate: 72
        },
        source: 'manual'
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(healthData);
      
      testUtils.expectValidationError(response, 'type');
    });

    test('should reject health record with invalid vital signs', async () => {
      const healthData = {
        type: 'vitals',
        data: {
          bloodPressure: {
            systolic: -10, // Invalid negative value
            diastolic: 80
          },
          heartRate: 300 // Invalid high value
        },
        source: 'manual'
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(healthData);
      
      testUtils.expectValidationError(response, 'data');
    });

    test('should require authentication for creating records', async () => {
      const healthData = {
        type: 'vitals',
        data: {
          heartRate: 72
        },
        source: 'manual'
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .send(healthData);
      
      testUtils.expectAuthError(response);
    });

    test('should create lab result record', async () => {
      const labData = {
        type: 'lab_results',
        data: {
          testName: 'Complete Blood Count',
          results: {
            hemoglobin: {
              value: 14.5,
              unit: 'g/dL',
              normalRange: '12.0-15.5'
            },
            whiteBloodCells: {
              value: 7200,
              unit: 'cells/μL',
              normalRange: '4500-11000'
            }
          },
          labName: 'City Medical Lab',
          testDate: new Date().toISOString()
        },
        source: 'lab_import',
        verified: true
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(labData);
      
      expect(response.status).toBe(201);
      expect(response.body.data.record.type).toBe('lab_results');
      expect(response.body.data.record.data.testName).toBe(labData.data.testName);
      expect(response.body.data.record.verified).toBe(true);
    });
  });

  describe('Health Record Retrieval', () => {
    let healthRecords;

    beforeEach(async () => {
      // Create multiple health records for testing
      healthRecords = [];
      
      for (let i = 0; i < 5; i++) {
        const record = new HealthRecord(testUtils.createTestHealthRecord(
          testUser._id,
          {
            recordedAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000), // Different days
            data: {
              heartRate: 70 + i,
              bloodPressure: {
                systolic: 120 + i,
                diastolic: 80 + i
              }
            }
          }
        ));
        await record.save();
        healthRecords.push(record);
      }
    });

    test('should retrieve user health records', async () => {
      const response = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.records).toHaveLength(5);
      expect(response.body.data.pagination).toBeDefined();
    });

    test('should filter records by type', async () => {
      // Create a medication record
      const medicationRecord = new HealthRecord(testUtils.createTestHealthRecord(
        testUser._id,
        {
          type: 'medication',
          data: {
            name: 'Aspirin',
            dosage: '100mg',
            frequency: 'daily'
          }
        }
      ));
      await medicationRecord.save();
      
      const response = await request(app)
        .get('/api/health-records?type=medication')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.data.records).toHaveLength(1);
      expect(response.body.data.records[0].type).toBe('medication');
    });

    test('should filter records by date range', async () => {
      const startDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();
      
      const response = await request(app)
        .get(`/api/health-records?startDate=${startDate}&endDate=${endDate}`)
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.data.records.length).toBeLessThanOrEqual(3);
    });

    test('should paginate results', async () => {
      const response = await request(app)
        .get('/api/health-records?page=1&limit=2')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.data.records).toHaveLength(2);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(2);
      expect(response.body.data.pagination.total).toBe(5);
      expect(response.body.data.pagination.pages).toBe(3);
    });

    test('should sort records by date (newest first)', async () => {
      const response = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      const records = response.body.data.records;
      
      for (let i = 1; i < records.length; i++) {
        const currentDate = new Date(records[i].recordedAt);
        const previousDate = new Date(records[i - 1].recordedAt);
        expect(currentDate.getTime()).toBeLessThanOrEqual(previousDate.getTime());
      }
    });

    test('should not retrieve other users records', async () => {
      // Create another user with records
      const otherUser = new User(await testUtils.createTestUser({
        email: 'other@example.com'
      }));
      await otherUser.save();
      
      const otherRecord = new HealthRecord(testUtils.createTestHealthRecord(otherUser._id));
      await otherRecord.save();
      
      const response = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      // Should only return testUser's records, not otherUser's
      expect(response.body.data.records).toHaveLength(5);
      response.body.data.records.forEach(record => {
        expect(record.userId).toBe(testUser._id.toString());
      });
    });
  });

  describe('Health Record Update', () => {
    let healthRecord;

    beforeEach(async () => {
      healthRecord = new HealthRecord(testUtils.createTestHealthRecord(testUser._id));
      await healthRecord.save();
    });

    test('should update own health record', async () => {
      const updateData = {
        data: {
          ...healthRecord.data,
          heartRate: 85,
          notes: 'Updated after exercise'
        },
        notes: 'Updated record'
      };
      
      const response = await request(app)
        .put(`/api/health-records/${healthRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.record.data.heartRate).toBe(85);
      expect(response.body.data.record.notes).toBe('Updated record');
    });

    test('should not update other users health record', async () => {
      const otherUser = new User(await testUtils.createTestUser({
        email: 'other@example.com'
      }));
      await otherUser.save();
      
      const otherUserToken = testUtils.generateTestToken({
        userId: otherUser._id.toString(),
        email: otherUser.email,
        role: otherUser.role
      });
      
      const updateData = {
        data: {
          heartRate: 85
        }
      };
      
      const response = await request(app)
        .put(`/api/health-records/${healthRecord._id}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send(updateData);
      
      testUtils.expectForbiddenError(response);
    });

    test('should allow admin to update any health record', async () => {
      const updateData = {
        data: {
          ...healthRecord.data,
          heartRate: 85
        },
        verified: true
      };
      
      const response = await request(app)
        .put(`/api/health-records/${healthRecord._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData);
      
      expect(response.status).toBe(200);
      expect(response.body.data.record.verified).toBe(true);
    });

    test('should reject update with invalid data', async () => {
      const updateData = {
        data: {
          heartRate: -50 // Invalid value
        }
      };
      
      const response = await request(app)
        .put(`/api/health-records/${healthRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData);
      
      testUtils.expectValidationError(response, 'data');
    });
  });

  describe('Health Record Deletion', () => {
    let healthRecord;

    beforeEach(async () => {
      healthRecord = new HealthRecord(testUtils.createTestHealthRecord(testUser._id));
      await healthRecord.save();
    });

    test('should delete own health record', async () => {
      const response = await request(app)
        .delete(`/api/health-records/${healthRecord._id}`)
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      // Verify record is deleted
      const deletedRecord = await HealthRecord.findById(healthRecord._id);
      expect(deletedRecord).toBeNull();
    });

    test('should not delete other users health record', async () => {
      const otherUser = new User(await testUtils.createTestUser({
        email: 'other@example.com'
      }));
      await otherUser.save();
      
      const otherUserToken = testUtils.generateTestToken({
        userId: otherUser._id.toString(),
        email: otherUser.email,
        role: otherUser.role
      });
      
      const response = await request(app)
        .delete(`/api/health-records/${healthRecord._id}`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      
      testUtils.expectForbiddenError(response);
      
      // Verify record still exists
      const existingRecord = await HealthRecord.findById(healthRecord._id);
      expect(existingRecord).not.toBeNull();
    });

    test('should allow admin to delete any health record', async () => {
      const response = await request(app)
        .delete(`/api/health-records/${healthRecord._id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(response.status).toBe(200);
      
      // Verify record is deleted
      const deletedRecord = await HealthRecord.findById(healthRecord._id);
      expect(deletedRecord).toBeNull();
    });
  });

  describe('Health Analytics', () => {
    beforeEach(async () => {
      // Create health records with trends
      const dates = [
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      ];
      
      for (let i = 0; i < dates.length; i++) {
        const record = new HealthRecord(testUtils.createTestHealthRecord(
          testUser._id,
          {
            recordedAt: dates[i],
            data: {
              heartRate: 70 + i * 2,
              bloodPressure: {
                systolic: 120 + i,
                diastolic: 80 + i
              },
              weight: 70 - i * 0.5
            }
          }
        ));
        await record.save();
      }
    });

    test('should calculate BMI correctly', () => {
      const bmi = calculateBMI(70, 175); // 70kg, 175cm
      expect(bmi).toBeCloseTo(22.86, 2);
    });

    test('should analyze vital signs', () => {
      const vitals = {
        bloodPressure: {
          systolic: 140,
          diastolic: 90
        },
        heartRate: 100,
        temperature: 99.5
      };
      
      const analysis = analyzeVitals(vitals);
      
      expect(analysis.bloodPressure.status).toBe('high');
      expect(analysis.heartRate.status).toBe('elevated');
      expect(analysis.temperature.status).toBe('elevated');
    });

    test('should get health analytics', async () => {
      const response = await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.analytics).toBeDefined();
      expect(response.body.data.analytics.trends).toBeDefined();
      expect(response.body.data.analytics.averages).toBeDefined();
      expect(response.body.data.analytics.insights).toBeDefined();
    });

    test('should get health trends', async () => {
      const response = await request(app)
        .get('/api/health-records/trends?metric=heartRate&period=7d')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.data.trends).toBeDefined();
      expect(response.body.data.trends.data).toHaveLength(4);
      expect(response.body.data.trends.trend).toBeDefined(); // 'increasing', 'decreasing', 'stable'
    });

    test('should generate health insights', async () => {
      const response = await request(app)
        .get('/api/health-records/insights')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.data.insights).toBeDefined();
      expect(Array.isArray(response.body.data.insights)).toBe(true);
    });
  });

  describe('Health Record Validation', () => {
    test('should validate blood pressure ranges', async () => {
      const invalidData = {
        type: 'vitals',
        data: {
          bloodPressure: {
            systolic: 300, // Too high
            diastolic: 200  // Too high
          }
        },
        source: 'manual'
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(invalidData);
      
      testUtils.expectValidationError(response, 'data');
    });

    test('should validate heart rate ranges', async () => {
      const invalidData = {
        type: 'vitals',
        data: {
          heartRate: 300 // Too high
        },
        source: 'manual'
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(invalidData);
      
      testUtils.expectValidationError(response, 'data');
    });

    test('should validate temperature ranges', async () => {
      const invalidData = {
        type: 'vitals',
        data: {
          temperature: 150 // Too high
        },
        source: 'manual'
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(invalidData);
      
      testUtils.expectValidationError(response, 'data');
    });

    test('should validate weight and height ranges', async () => {
      const invalidData = {
        type: 'vitals',
        data: {
          weight: -10, // Negative weight
          height: 500  // Too tall
        },
        source: 'manual'
      };
      
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(invalidData);
      
      testUtils.expectValidationError(response, 'data');
    });
  });

  describe('Bulk Operations', () => {
    test('should import multiple health records', async () => {
      const bulkData = {
        records: [
          {
            type: 'vitals',
            data: { heartRate: 72 },
            recordedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
            source: 'device_import'
          },
          {
            type: 'vitals',
            data: { heartRate: 75 },
            recordedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
            source: 'device_import'
          }
        ]
      };
      
      const response = await request(app)
        .post('/api/health-records/bulk')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bulkData);
      
      expect(response.status).toBe(201);
      expect(response.body.data.imported).toBe(2);
      expect(response.body.data.failed).toBe(0);
    });

    test('should handle partial failures in bulk import', async () => {
      const bulkData = {
        records: [
          {
            type: 'vitals',
            data: { heartRate: 72 },
            source: 'device_import'
          },
          {
            type: 'invalid-type', // This should fail
            data: { heartRate: 75 },
            source: 'device_import'
          }
        ]
      };
      
      const response = await request(app)
        .post('/api/health-records/bulk')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bulkData);
      
      expect(response.status).toBe(207); // Multi-status
      expect(response.body.data.imported).toBe(1);
      expect(response.body.data.failed).toBe(1);
      expect(response.body.data.errors).toHaveLength(1);
    });
  });
});