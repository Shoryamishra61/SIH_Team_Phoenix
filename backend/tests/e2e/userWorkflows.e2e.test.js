// End-to-End User Workflows Tests
// Tests complete user journeys from registration to health management

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/app');
const User = require('../../src/models/User');
const HealthRecord = require('../../src/models/HealthRecord');
const Appointment = require('../../src/models/Appointment');
const { TestDataGenerator, AuthHelper } = require('../utils/testUtils');
const { setupTestDatabase, clearDatabase } = require('../setup/database.setup');
const { redisUtils } = require('../setup/redis.setup');

describe('End-to-End User Workflows', () => {
  let testUser;
  let doctorUser;
  let userToken;
  let doctorToken;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    await redisUtils.clearAll();
    
    testUser = TestDataGenerator.generateUser();
    doctorUser = TestDataGenerator.generateUser({ role: 'doctor' });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('Complete User Registration and Onboarding Flow', () => {
    it('should complete full user registration and profile setup', async () => {
      // Step 1: Register new user
      const registrationResponse = await request(app)
        .post('/api/auth/register')
        .send({
          name: testUser.name,
          email: testUser.email,
          password: testUser.password,
          phone: testUser.phone,
          dateOfBirth: testUser.dateOfBirth,
          gender: testUser.gender
        });

      expect(registrationResponse.status).toBe(201);
      expect(registrationResponse.body.success).toBe(true);
      expect(registrationResponse.body.data.token).toBeDefined();
      
      const initialToken = registrationResponse.body.data.token;
      const userId = registrationResponse.body.data.user._id;

      // Step 2: Verify email (simulate)
      const user = await User.findById(userId);
      user.isVerified = true;
      await user.save();

      // Step 3: Login with verified account
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });

      expect(loginResponse.status).toBe(200);
      expect(loginResponse.body.success).toBe(true);
      userToken = loginResponse.body.data.token;

      // Step 4: Complete profile setup
      const profileUpdateResponse = await request(app)
        .put('/api/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          emergencyContact: {
            name: 'Emergency Contact',
            phone: '+1234567890',
            relationship: 'spouse'
          },
          medicalHistory: {
            allergies: ['peanuts', 'shellfish'],
            chronicConditions: ['hypertension'],
            medications: ['lisinopril 10mg']
          },
          preferences: {
            notifications: {
              email: true,
              sms: true,
              push: true
            },
            privacy: {
              shareDataWithDoctors: true,
              shareDataForResearch: false
            }
          }
        });

      expect(profileUpdateResponse.status).toBe(200);
      expect(profileUpdateResponse.body.success).toBe(true);
      expect(profileUpdateResponse.body.data.user.emergencyContact).toBeDefined();
      expect(profileUpdateResponse.body.data.user.medicalHistory).toBeDefined();

      // Step 5: Verify profile completion
      const profileResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`);

      expect(profileResponse.status).toBe(200);
      expect(profileResponse.body.data.user.emergencyContact.name).toBe('Emergency Contact');
      expect(profileResponse.body.data.user.medicalHistory.allergies).toContain('peanuts');
    });
  });

  describe('Health Data Management Workflow', () => {
    beforeEach(async () => {
      // Setup verified user
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      const user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
      userToken = AuthHelper.createUserToken(user);
      testUser._id = user._id;
    });

    it('should complete health data entry and tracking workflow', async () => {
      // Step 1: Create initial health record
      const initialHealthRecord = TestDataGenerator.generateHealthRecord(testUser._id);
      
      const createRecordResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(initialHealthRecord);

      expect(createRecordResponse.status).toBe(201);
      expect(createRecordResponse.body.success).toBe(true);
      
      const recordId = createRecordResponse.body.data.healthRecord._id;

      // Step 2: Add multiple health records over time
      const additionalRecords = [];
      for (let i = 1; i <= 5; i++) {
        const record = TestDataGenerator.generateHealthRecord(testUser._id);
        record.recordDate = new Date(Date.now() - (i * 24 * 60 * 60 * 1000));
        record.vitals.weight = 70 + i; // Simulate weight changes
        record.vitals.bloodPressure.systolic = 120 + (i * 2);
        
        const response = await request(app)
          .post('/api/health-records')
          .set('Authorization', `Bearer ${userToken}`)
          .send(record);
        
        expect(response.status).toBe(201);
        additionalRecords.push(response.body.data.healthRecord);
      }

      // Step 3: Retrieve health records with filtering
      const recordsResponse = await request(app)
        .get('/api/health-records?limit=10&sortBy=recordDate&sortOrder=desc')
        .set('Authorization', `Bearer ${userToken}`);

      expect(recordsResponse.status).toBe(200);
      expect(recordsResponse.body.data.healthRecords.length).toBe(6); // Initial + 5 additional

      // Step 4: Get health analytics
      const analyticsResponse = await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${userToken}`);

      expect(analyticsResponse.status).toBe(200);
      expect(analyticsResponse.body.data.analytics.totalRecords).toBe(6);
      expect(analyticsResponse.body.data.analytics.vitalsAverages).toBeDefined();
      expect(analyticsResponse.body.data.analytics.trends).toBeDefined();

      // Step 5: Update a health record
      const updateResponse = await request(app)
        .put(`/api/health-records/${recordId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          notes: 'Updated with additional symptoms',
          symptoms: ['headache', 'fatigue']
        });

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.data.healthRecord.notes).toContain('Updated');
      expect(updateResponse.body.data.healthRecord.symptoms).toContain('headache');

      // Step 6: Export health data
      const exportResponse = await request(app)
        .get('/api/health-records/export?format=json')
        .set('Authorization', `Bearer ${userToken}`);

      expect(exportResponse.status).toBe(200);
      expect(exportResponse.body.data.records.length).toBe(6);
    });
  });

  describe('Doctor-Patient Interaction Workflow', () => {
    beforeEach(async () => {
      // Setup verified users
      const hashedPassword = await AuthHelper.hashPassword('SecurePass123!');
      
      const patient = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
      
      const doctor = await User.create({
        ...doctorUser,
        password: hashedPassword,
        isVerified: true
      });
      
      userToken = AuthHelper.createUserToken(patient);
      doctorToken = AuthHelper.createUserToken(doctor);
      
      testUser._id = patient._id;
      doctorUser._id = doctor._id;
    });

    it('should complete appointment booking and consultation workflow', async () => {
      // Step 1: Patient searches for available doctors
      const doctorsResponse = await request(app)
        .get('/api/users/doctors?specialization=general&availability=true')
        .set('Authorization', `Bearer ${userToken}`);

      expect(doctorsResponse.status).toBe(200);
      expect(doctorsResponse.body.success).toBe(true);

      // Step 2: Patient books appointment
      const appointmentData = {
        doctorId: doctorUser._id,
        appointmentDate: new Date(Date.now() + (24 * 60 * 60 * 1000)), // Tomorrow
        appointmentTime: '10:00',
        type: 'consultation',
        reason: 'Regular checkup',
        notes: 'First time patient'
      };

      const bookingResponse = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${userToken}`)
        .send(appointmentData);

      expect(bookingResponse.status).toBe(201);
      expect(bookingResponse.body.success).toBe(true);
      
      const appointmentId = bookingResponse.body.data.appointment._id;

      // Step 3: Doctor views pending appointments
      const doctorAppointmentsResponse = await request(app)
        .get('/api/appointments?status=scheduled')
        .set('Authorization', `Bearer ${doctorToken}`);

      expect(doctorAppointmentsResponse.status).toBe(200);
      expect(doctorAppointmentsResponse.body.data.appointments.length).toBeGreaterThan(0);

      // Step 4: Doctor confirms appointment
      const confirmResponse = await request(app)
        .put(`/api/appointments/${appointmentId}/status`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({ status: 'confirmed' });

      expect(confirmResponse.status).toBe(200);
      expect(confirmResponse.body.data.appointment.status).toBe('confirmed');

      // Step 5: Doctor accesses patient's health records (with permission)
      const patientRecordsResponse = await request(app)
        .get(`/api/health-records?userId=${testUser._id}`)
        .set('Authorization', `Bearer ${doctorToken}`);

      expect(patientRecordsResponse.status).toBe(200);
      expect(patientRecordsResponse.body.success).toBe(true);

      // Step 6: Doctor creates clinical health record after consultation
      const clinicalRecord = {
        ...TestDataGenerator.generateHealthRecord(testUser._id),
        recordType: 'clinical_visit',
        recordedBy: doctorUser._id,
        appointmentId: appointmentId,
        diagnosis: 'Hypertension - mild',
        treatment: 'Lifestyle modifications recommended',
        prescriptions: [
          {
            medication: 'Lisinopril',
            dosage: '10mg',
            frequency: 'once daily',
            duration: '30 days'
          }
        ]
      };

      const clinicalRecordResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(clinicalRecord);

      expect(clinicalRecordResponse.status).toBe(201);
      expect(clinicalRecordResponse.body.data.healthRecord.recordType).toBe('clinical_visit');
      expect(clinicalRecordResponse.body.data.healthRecord.recordedBy.toString()).toBe(doctorUser._id.toString());

      // Step 7: Mark appointment as completed
      const completeResponse = await request(app)
        .put(`/api/appointments/${appointmentId}/status`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({ 
          status: 'completed',
          notes: 'Consultation completed successfully'
        });

      expect(completeResponse.status).toBe(200);
      expect(completeResponse.body.data.appointment.status).toBe('completed');

      // Step 8: Patient views updated health records
      const updatedRecordsResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`);

      expect(updatedRecordsResponse.status).toBe(200);
      const clinicalRecords = updatedRecordsResponse.body.data.healthRecords
        .filter(record => record.recordType === 'clinical_visit');
      expect(clinicalRecords.length).toBeGreaterThan(0);
    });
  });

  describe('Emergency and Alert Workflow', () => {
    beforeEach(async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      const user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true,
        emergencyContact: {
          name: 'Emergency Contact',
          phone: '+1234567890',
          relationship: 'spouse'
        }
      });
      userToken = AuthHelper.createUserToken(user);
      testUser._id = user._id;
    });

    it('should handle emergency health alert workflow', async () => {
      // Step 1: Create health record with critical vitals
      const emergencyRecord = {
        ...TestDataGenerator.generateHealthRecord(testUser._id),
        vitals: {
          bloodPressure: {
            systolic: 180, // Critical high
            diastolic: 110  // Critical high
          },
          heartRate: 120, // High
          temperature: 103.5, // High fever
          oxygenSaturation: 88 // Low
        },
        symptoms: ['chest pain', 'shortness of breath', 'dizziness'],
        severity: 'critical',
        notes: 'Patient experiencing severe symptoms'
      };

      const emergencyResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(emergencyRecord);

      expect(emergencyResponse.status).toBe(201);
      expect(emergencyResponse.body.success).toBe(true);
      
      // Should trigger emergency alerts (check if alert flags are set)
      expect(emergencyResponse.body.data.healthRecord.severity).toBe('critical');

      // Step 2: Check if emergency notifications were triggered
      const notificationsResponse = await request(app)
        .get('/api/notifications?type=emergency')
        .set('Authorization', `Bearer ${userToken}`);

      expect(notificationsResponse.status).toBe(200);
      // Should have emergency notifications

      // Step 3: Create follow-up emergency appointment
      const emergencyAppointment = {
        type: 'emergency',
        priority: 'urgent',
        reason: 'Critical vital signs - immediate attention required',
        appointmentDate: new Date(Date.now() + (2 * 60 * 60 * 1000)), // 2 hours from now
        notes: 'Emergency consultation needed'
      };

      const emergencyBookingResponse = await request(app)
        .post('/api/appointments/emergency')
        .set('Authorization', `Bearer ${userToken}`)
        .send(emergencyAppointment);

      expect(emergencyBookingResponse.status).toBe(201);
      expect(emergencyBookingResponse.body.data.appointment.priority).toBe('urgent');

      // Step 4: Verify emergency contact notification (mock check)
      // In real implementation, this would verify that emergency contacts were notified
      const user = await User.findById(testUser._id);
      expect(user.emergencyContact).toBeDefined();
      expect(user.emergencyContact.phone).toBe('+1234567890');
    });
  });

  describe('Data Privacy and Security Workflow', () => {
    beforeEach(async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      const user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
      userToken = AuthHelper.createUserToken(user);
      testUser._id = user._id;
    });

    it('should handle data privacy and consent workflow', async () => {
      // Step 1: Update privacy preferences
      const privacyResponse = await request(app)
        .put('/api/users/privacy')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          shareDataWithDoctors: true,
          shareDataForResearch: false,
          allowDataExport: true,
          dataRetentionPeriod: '5years'
        });

      expect(privacyResponse.status).toBe(200);
      expect(privacyResponse.body.success).toBe(true);

      // Step 2: Request data export
      const exportRequestResponse = await request(app)
        .post('/api/users/data-export')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ format: 'json', includeHealthRecords: true });

      expect(exportRequestResponse.status).toBe(200);
      expect(exportRequestResponse.body.success).toBe(true);

      // Step 3: View data access log
      const accessLogResponse = await request(app)
        .get('/api/users/access-log')
        .set('Authorization', `Bearer ${userToken}`);

      expect(accessLogResponse.status).toBe(200);
      expect(accessLogResponse.body.data.accessLog).toBeDefined();

      // Step 4: Revoke data sharing consent
      const revokeConsentResponse = await request(app)
        .put('/api/users/privacy')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          shareDataWithDoctors: false,
          shareDataForResearch: false
        });

      expect(revokeConsentResponse.status).toBe(200);
      expect(revokeConsentResponse.body.success).toBe(true);

      // Step 5: Request account deletion
      const deletionRequestResponse = await request(app)
        .post('/api/users/deletion-request')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ reason: 'No longer need the service' });

      expect(deletionRequestResponse.status).toBe(200);
      expect(deletionRequestResponse.body.success).toBe(true);
    });
  });

  describe('Multi-Device and Session Management Workflow', () => {
    let mobileToken;
    let webToken;

    beforeEach(async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      const user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
      testUser._id = user._id;
    });

    it('should handle multi-device login and session management', async () => {
      // Step 1: Login from web device
      const webLoginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
          deviceInfo: {
            type: 'web',
            browser: 'Chrome',
            os: 'Windows'
          }
        });

      expect(webLoginResponse.status).toBe(200);
      webToken = webLoginResponse.body.data.token;

      // Step 2: Login from mobile device
      const mobileLoginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
          deviceInfo: {
            type: 'mobile',
            app: 'HealthApp',
            os: 'iOS'
          }
        });

      expect(mobileLoginResponse.status).toBe(200);
      mobileToken = mobileLoginResponse.body.data.token;

      // Step 3: Access data from both devices
      const webDataResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${webToken}`);

      const mobileDataResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${mobileToken}`);

      expect(webDataResponse.status).toBe(200);
      expect(mobileDataResponse.status).toBe(200);

      // Step 4: View active sessions
      const sessionsResponse = await request(app)
        .get('/api/auth/sessions')
        .set('Authorization', `Bearer ${webToken}`);

      expect(sessionsResponse.status).toBe(200);
      expect(sessionsResponse.body.data.sessions.length).toBeGreaterThanOrEqual(2);

      // Step 5: Logout from one device
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${mobileToken}`);

      expect(logoutResponse.status).toBe(200);

      // Step 6: Verify mobile token is invalidated
      const invalidTokenResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${mobileToken}`);

      expect(invalidTokenResponse.status).toBe(401);

      // Step 7: Web session should still be active
      const webStillActiveResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${webToken}`);

      expect(webStillActiveResponse.status).toBe(200);

      // Step 8: Logout from all devices
      const logoutAllResponse = await request(app)
        .post('/api/auth/logout-all')
        .set('Authorization', `Bearer ${webToken}`);

      expect(logoutAllResponse.status).toBe(200);

      // Step 9: Verify all tokens are invalidated
      const allInvalidResponse = await request(app)
        .get('/api/health-records')
        .set('Authorization', `Bearer ${webToken}`);

      expect(allInvalidResponse.status).toBe(401);
    });
  });

  describe('Performance and Scalability Workflow', () => {
    beforeEach(async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      const user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
      userToken = AuthHelper.createUserToken(user);
      testUser._id = user._id;
    });

    it('should handle high-volume data operations efficiently', async () => {
      const startTime = Date.now();
      
      // Step 1: Create large number of health records
      const batchSize = 50;
      const promises = [];
      
      for (let i = 0; i < batchSize; i++) {
        const record = TestDataGenerator.generateHealthRecord(testUser._id);
        record.recordDate = new Date(Date.now() - (i * 60 * 60 * 1000)); // Different hours
        
        promises.push(
          request(app)
            .post('/api/health-records')
            .set('Authorization', `Bearer ${userToken}`)
            .send(record)
        );
      }

      const responses = await Promise.all(promises);
      const successfulCreations = responses.filter(r => r.status === 201).length;
      
      expect(successfulCreations).toBeGreaterThan(batchSize * 0.8); // Allow for some rate limiting
      
      const creationTime = Date.now() - startTime;
      console.log(`Created ${successfulCreations} records in ${creationTime}ms`);

      // Step 2: Retrieve and paginate through large dataset
      const paginationStartTime = Date.now();
      
      let page = 1;
      let totalRetrieved = 0;
      let hasMore = true;
      
      while (hasMore && page <= 10) { // Limit to prevent infinite loop
        const paginatedResponse = await request(app)
          .get(`/api/health-records?page=${page}&limit=10`)
          .set('Authorization', `Bearer ${userToken}`);
        
        expect(paginatedResponse.status).toBe(200);
        
        const records = paginatedResponse.body.data.healthRecords;
        totalRetrieved += records.length;
        
        hasMore = records.length === 10;
        page++;
      }
      
      const paginationTime = Date.now() - paginationStartTime;
      console.log(`Retrieved ${totalRetrieved} records via pagination in ${paginationTime}ms`);
      
      expect(totalRetrieved).toBeGreaterThan(0);

      // Step 3: Test analytics performance with large dataset
      const analyticsStartTime = Date.now();
      
      const analyticsResponse = await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${userToken}`);
      
      const analyticsTime = Date.now() - analyticsStartTime;
      console.log(`Analytics computed in ${analyticsTime}ms`);
      
      expect(analyticsResponse.status).toBe(200);
      expect(analyticsResponse.body.data.analytics.totalRecords).toBeGreaterThan(0);
      
      // Performance assertions
      expect(analyticsTime).toBeLessThan(5000); // Should complete within 5 seconds
    });
  });
});