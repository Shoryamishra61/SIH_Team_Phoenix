/**
 * Integration Tests for API Endpoints
 * Tests complete workflows, service interactions, and end-to-end functionality
 */

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/server');
const User = require('../../src/models/User');
const Patient = require('../../src/models/Patient');
const HealthRecord = require('../../src/models/HealthRecord');
const Medication = require('../../src/models/Medication');
const testUtils = require('../utils/testUtils');

// Test database setup
const MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/sih_health_test';

describe('API Integration Tests', () => {
  describe('User Registration and Authentication Flow', () => {
    test('should complete full user registration and login flow', async () => {
      const userData = {
        name: 'Integration Test User',
        email: testUtils.randomEmail(),
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!',
        profile: {
          age: 28,
          gender: 'female',
          height: 165,
          weight: 60
        }
      };

      // Step 1: Register user
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(registerResponse.status).toBe(201);
      expect(registerResponse.body.data.user.email).toBe(userData.email);
      expect(registerResponse.body.data.token).toBeDefined();

      const registrationToken = registerResponse.body.data.token;

      // Step 2: Verify user can access protected routes
      const profileResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${registrationToken}`);

      expect(profileResponse.status).toBe(200);
      expect(profileResponse.body.data.user.email).toBe(userData.email);

      // Step 3: Login with credentials
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: userData.email,
          password: userData.password
        });

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.data.token).toBeDefined();
      expect(loginResponse.body.data.user.email).toBe(userData.email);

      // Step 4: Verify new token works
      const newProfileResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${loginResponse.body.data.token}`);

      expect(newProfileResponse.status).toBe(200);
    });

    test('should handle email verification flow', async () => {
      const userData = {
        name: 'Email Test User',
        email: testUtils.randomEmail(),
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!'
      };

      // Register user
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(registerResponse.status).toBe(201);
      const userId = registerResponse.body.data.user.id;

      // Check initial email verification status
      const user = await User.findById(userId);
      expect(user.isEmailVerified).toBe(false);
      expect(user.emailVerificationToken).toBeDefined();

      // Simulate email verification
      const verifyResponse = await request(app)
        .post('/api/auth/verify-email')
        .send({
          token: user.emailVerificationToken
        });

      expect(verifyResponse.status).toBe(200);

      // Check updated verification status
      const verifiedUser = await User.findById(userId);
      expect(verifiedUser.isEmailVerified).toBe(true);
      expect(verifiedUser.emailVerificationToken).toBeNull();
    });
  });

  describe('Health Records Management Flow', () => {
    let testUser, userToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser());
      await testUser.save();
      
      userToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should complete health record CRUD operations', async () => {
      // Step 1: Create health record
      const healthData = {
        type: 'vitals',
        data: {
          bloodPressure: {
            systolic: 120,
            diastolic: 80
          },
          heartRate: 72,
          weight: 70,
          height: 175
        },
        source: 'manual',
        notes: 'Morning checkup'
      };

      const createResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(healthData);

      expect(createResponse.status).toBe(201);
      const recordId = createResponse.body.data.record.id;
      expect(createResponse.body.data.record.data.bmi).toBeCloseTo(22.86, 2);

      // Step 2: Retrieve health records
      const getResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);

      expect(getResponse.status).toBe(200);
      expect(getResponse.body.data.records).toHaveLength(1);
      expect(getResponse.body.data.records[0].id).toBe(recordId);

      // Step 3: Update health record
      const updateData = {
        data: {
          ...healthData.data,
          heartRate: 75,
          notes: 'Updated after light exercise'
        },
        notes: 'Updated record'
      };

      const updateResponse = await request(app)
        .put(`/api/health-records/${recordId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData);

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.data.record.data.heartRate).toBe(75);

      // Step 4: Get analytics
      const analyticsResponse = await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${userToken}`);

      expect(analyticsResponse.status).toBe(200);
      expect(analyticsResponse.body.data.analytics).toBeDefined();

      // Step 5: Delete health record
      const deleteResponse = await request(app)
        .delete(`/api/health-records/${recordId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(deleteResponse.status).toBe(200);

      // Step 6: Verify deletion
      const finalGetResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);

      expect(finalGetResponse.body.data.records).toHaveLength(0);
    });

    test('should handle bulk health record import', async () => {
      const bulkData = {
        records: [
          {
            type: 'vitals',
            data: { heartRate: 70, temperature: 98.6 },
            recordedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
            source: 'device_import'
          },
          {
            type: 'vitals',
            data: { heartRate: 72, temperature: 98.8 },
            recordedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
            source: 'device_import'
          },
          {
            type: 'lab_results',
            data: {
              testName: 'Blood Glucose',
              results: {
                glucose: {
                  value: 95,
                  unit: 'mg/dL',
                  normalRange: '70-100'
                }
              }
            },
            recordedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
            source: 'lab_import'
          }
        ]
      };

      const bulkResponse = await request(app)
        .post('/api/health-records/bulk')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bulkData);

      expect(bulkResponse.status).toBe(201);
      expect(bulkResponse.body.data.imported).toBe(3);
      expect(bulkResponse.body.data.failed).toBe(0);

      // Verify records were created
      const getResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);

      expect(getResponse.body.data.records).toHaveLength(3);
    });
  });

  describe('Appointment Management Flow', () => {
    let testUser, testDoctor, userToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser());
      await testUser.save();
      
      testDoctor = new Doctor({
        name: 'Dr. Test Doctor',
        email: 'doctor@example.com',
        specialization: 'General Medicine',
        licenseNumber: 'DOC123456',
        phone: '+1234567890',
        availability: {
          monday: { start: '09:00', end: '17:00' },
          tuesday: { start: '09:00', end: '17:00' },
          wednesday: { start: '09:00', end: '17:00' },
          thursday: { start: '09:00', end: '17:00' },
          friday: { start: '09:00', end: '17:00' }
        },
        isActive: true
      });
      await testDoctor.save();
      
      userToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should complete appointment booking flow', async () => {
      // Step 1: Get available doctors
      const doctorsResponse = await request(app)
        .get('/api/doctors')
        .set('Authorization', `Bearer ${userToken}`);

      expect(doctorsResponse.status).toBe(200);
      expect(doctorsResponse.body.data.doctors).toHaveLength(1);
      expect(doctorsResponse.body.data.doctors[0].name).toBe('Dr. Test Doctor');

      // Step 2: Check doctor availability
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const availabilityResponse = await request(app)
        .get(`/api/doctors/${testDoctor._id}/availability?date=${tomorrow.toISOString().split('T')[0]}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(availabilityResponse.status).toBe(200);
      expect(availabilityResponse.body.data.slots).toBeDefined();
      expect(availabilityResponse.body.data.slots.length).toBeGreaterThan(0);

      // Step 3: Book appointment
      const appointmentData = {
        doctorId: testDoctor._id.toString(),
        type: 'consultation',
        scheduledAt: new Date(tomorrow.getTime() + 10 * 60 * 60 * 1000), // 10 AM tomorrow
        duration: 30,
        reason: 'Regular checkup',
        location: {
          type: 'virtual',
          details: 'Video call'
        }
      };

      const bookResponse = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${userToken}`)
        .send(appointmentData);

      expect(bookResponse.status).toBe(201);
      expect(bookResponse.body.data.appointment.status).toBe('scheduled');
      const appointmentId = bookResponse.body.data.appointment.id;

      // Step 4: Get user appointments
      const appointmentsResponse = await request(app)
        .get('/api/appointments')
        .set('Authorization', `Bearer ${userToken}`);

      expect(appointmentsResponse.status).toBe(200);
      expect(appointmentsResponse.body.data.appointments).toHaveLength(1);
      expect(appointmentsResponse.body.data.appointments[0].id).toBe(appointmentId);

      // Step 5: Update appointment
      const updateData = {
        reason: 'Updated: Regular checkup with blood pressure check',
        notes: 'Patient requested BP monitoring'
      };

      const updateResponse = await request(app)
        .put(`/api/appointments/${appointmentId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData);

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.data.appointment.reason).toBe(updateData.reason);

      // Step 6: Cancel appointment
      const cancelResponse = await request(app)
        .patch(`/api/appointments/${appointmentId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ reason: 'Schedule conflict' });

      expect(cancelResponse.status).toBe(200);
      expect(cancelResponse.body.data.appointment.status).toBe('cancelled');
    });

    test('should prevent double booking', async () => {
      const appointmentTime = new Date(Date.now() + 24 * 60 * 60 * 1000);
      
      const appointmentData = {
        doctorId: testDoctor._id.toString(),
        type: 'consultation',
        scheduledAt: appointmentTime,
        duration: 30,
        reason: 'First appointment'
      };

      // Book first appointment
      const firstBooking = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${userToken}`)
        .send(appointmentData);

      expect(firstBooking.status).toBe(201);

      // Try to book overlapping appointment
      const overlappingData = {
        ...appointmentData,
        scheduledAt: new Date(appointmentTime.getTime() + 15 * 60 * 1000), // 15 minutes later
        reason: 'Overlapping appointment'
      };

      const secondBooking = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${userToken}`)
        .send(overlappingData);

      expect(secondBooking.status).toBe(409);
      expect(secondBooking.body.error).toBe('Conflict');
      expect(secondBooking.body.message).toContain('not available');
    });
  });

  describe('User Profile Management Flow', () => {
    let testUser, userToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser());
      await testUser.save();
      
      userToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should complete profile update flow', async () => {
      // Step 1: Get current profile
      const profileResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`);

      expect(profileResponse.status).toBe(200);
      const originalProfile = profileResponse.body.data.user;

      // Step 2: Update profile
      const updateData = {
        name: 'Updated Name',
        profile: {
          ...originalProfile.profile,
          age: 30,
          height: 180,
          weight: 75,
          activityLevel: 'high',
          medicalHistory: {
            conditions: ['hypertension'],
            allergies: ['peanuts'],
            medications: ['lisinopril']
          }
        },
        preferences: {
          notifications: {
            email: false,
            push: true,
            sms: true
          },
          privacy: {
            profileVisibility: 'public',
            dataSharing: true
          }
        }
      };

      const updateResponse = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData);

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.data.user.name).toBe('Updated Name');
      expect(updateResponse.body.data.user.profile.age).toBe(30);
      expect(updateResponse.body.data.user.profile.medicalHistory.conditions).toContain('hypertension');

      // Step 3: Verify changes persisted
      const verifyResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`);

      expect(verifyResponse.status).toBe(200);
      expect(verifyResponse.body.data.user.name).toBe('Updated Name');
      expect(verifyResponse.body.data.user.preferences.notifications.email).toBe(false);
    });

    test('should handle password change flow', async () => {
      const currentPassword = 'password123';
      const newPassword = 'NewSecurePassword123!';

      // Update user with known password
      testUser.password = await testUtils.hashPassword(currentPassword);
      await testUser.save();

      // Step 1: Change password
      const changeResponse = await request(app)
        .put('/api/auth/change-password')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          currentPassword,
          newPassword,
          confirmNewPassword: newPassword
        });

      expect(changeResponse.status).toBe(200);

      // Step 2: Verify old password no longer works
      const oldLoginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: currentPassword
        });

      testUtils.expectAuthError(oldLoginResponse);

      // Step 3: Verify new password works
      const newLoginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: newPassword
        });

      expect(newLoginResponse.status).toBe(200);
      expect(newLoginResponse.body.data.token).toBeDefined();
    });
  });

  describe('Admin Operations Flow', () => {
    let adminUser, regularUser, adminToken, userToken;

    beforeEach(async () => {
      adminUser = new User(await testUtils.createTestUser({
        email: 'admin@example.com',
        role: 'admin'
      }));
      await adminUser.save();
      
      regularUser = new User(await testUtils.createTestUser());
      await regularUser.save();
      
      adminToken = testUtils.generateAdminToken({
        userId: adminUser._id.toString(),
        email: adminUser.email,
        role: adminUser.role
      });
      
      userToken = testUtils.generateTestToken({
        userId: regularUser._id.toString(),
        email: regularUser.email,
        role: regularUser.role
      });
    });

    test('should complete user management flow', async () => {
      // Step 1: Admin gets all users
      const usersResponse = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(usersResponse.status).toBe(200);
      expect(usersResponse.body.data.users.length).toBeGreaterThanOrEqual(2);

      // Step 2: Admin gets specific user
      const userResponse = await request(app)
        .get(`/api/admin/users/${regularUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(userResponse.status).toBe(200);
      expect(userResponse.body.data.user.email).toBe(regularUser.email);

      // Step 3: Admin updates user
      const updateData = {
        isActive: false,
        role: 'premium_user'
      };

      const updateResponse = await request(app)
        .put(`/api/admin/users/${regularUser._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData);

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.data.user.isActive).toBe(false);
      expect(updateResponse.body.data.user.role).toBe('premium_user');

      // Step 4: Verify regular user cannot access admin endpoints
      const forbiddenResponse = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${userToken}`);

      testUtils.expectForbiddenError(forbiddenResponse);
    });

    test('should handle system analytics', async () => {
      // Create some test data
      const healthRecord = new HealthRecord(testUtils.createTestHealthRecord(regularUser._id));
      await healthRecord.save();

      const analyticsResponse = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(analyticsResponse.status).toBe(200);
      expect(analyticsResponse.body.data.analytics).toBeDefined();
      expect(analyticsResponse.body.data.analytics.users).toBeDefined();
      expect(analyticsResponse.body.data.analytics.healthRecords).toBeDefined();
    });
  });

  describe('Error Handling and Edge Cases', () => {
    let testUser, userToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser());
      await testUser.save();
      
      userToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should handle invalid ObjectId gracefully', async () => {
      const response = await request(app)
        .get('/api/health-records/invalid-id')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Bad Request');
    });

    test('should handle non-existent resources', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/health-records/${nonExistentId}`)
        .set('Authorization', `Bearer ${userToken}`);

      testUtils.expectNotFoundError(response);
    });

    test('should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .set('Content-Type', 'application/json')
        .send('{ invalid json }');

      expect(response.status).toBe(400);
    });

    test('should handle rate limiting', async () => {
      // Make multiple rapid requests to trigger rate limiting
      const promises = [];
      for (let i = 0; i < 20; i++) {
        promises.push(
          request(app)
            .get('/api/auth/profile')
            .set('Authorization', `Bearer ${userToken}`)
        );
      }

      const responses = await Promise.all(promises);
      
      // Some requests should be rate limited
      const rateLimitedResponses = responses.filter(r => r.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });

    test('should handle database connection errors gracefully', async () => {
      // Temporarily close database connection
      await mongoose.connection.close();

      const response = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(500);
      expect(response.body.error).toBe('Internal Server Error');

      // Reconnect for cleanup
      await mongoose.connect(global.mongoServer.getUri());
    });
  });

  describe('Performance and Scalability', () => {
    let testUser, userToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser());
      await testUser.save();
      
      userToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should handle large dataset pagination', async () => {
      // Create many health records
      const records = [];
      for (let i = 0; i < 100; i++) {
        records.push(new HealthRecord(testUtils.createTestHealthRecord(
          testUser._id,
          {
            recordedAt: new Date(Date.now() - i * 60 * 60 * 1000),
            data: { heartRate: 70 + (i % 20) }
          }
        )));
      }
      await HealthRecord.insertMany(records);

      // Test pagination
      const response = await request(app)
        .get('/api/health-records?page=1&limit=10')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.records).toHaveLength(10);
      expect(response.body.data.pagination.total).toBe(100);
      expect(response.body.data.pagination.pages).toBe(10);
    });

    test('should handle concurrent requests', async () => {
      const concurrentRequests = 10;
      const promises = [];

      for (let i = 0; i < concurrentRequests; i++) {
        promises.push(
          request(app)
            .post('/api/health-records')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
              type: 'vitals',
              data: { heartRate: 70 + i },
              source: 'manual'
            })
        );
      }

      const responses = await Promise.all(promises);
      
      // All requests should succeed
      responses.forEach(response => {
        expect(response.status).toBe(201);
      });

      // Verify all records were created
      const getResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);

      expect(getResponse.body.data.records).toHaveLength(concurrentRequests);
    });
  });
});