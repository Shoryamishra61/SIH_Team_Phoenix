// Test Utilities
// Common helper functions and utilities for testing

const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { faker } = require('@faker-js/faker');
const request = require('supertest');

// Test data generators
class TestDataGenerator {
  // Generate user data
  static generateUser(overrides = {}) {
    return {
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      password: 'TestPassword123!',
      phone: faker.phone.number('+91##########'),
      dateOfBirth: faker.date.birthdate({ min: 18, max: 80, mode: 'age' }),
      gender: faker.helpers.arrayElement(['male', 'female', 'other']),
      bloodGroup: faker.helpers.arrayElement(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
      height: faker.number.int({ min: 140, max: 200 }),
      weight: faker.number.int({ min: 40, max: 150 }),
      emergencyContact: {
        name: faker.person.fullName(),
        phone: faker.phone.number('+91##########'),
        relationship: faker.helpers.arrayElement(['spouse', 'parent', 'sibling', 'friend'])
      },
      medicalHistory: {
        allergies: faker.helpers.arrayElements(['peanuts', 'shellfish', 'dairy', 'pollen'], { min: 0, max: 2 }),
        chronicConditions: faker.helpers.arrayElements(['diabetes', 'hypertension', 'asthma'], { min: 0, max: 1 }),
        medications: []
      },
      preferences: {
        notifications: {
          email: true,
          sms: faker.datatype.boolean(),
          push: true
        },
        privacy: {
          shareData: faker.datatype.boolean(),
          publicProfile: false
        }
      },
      isVerified: true,
      isActive: true,
      role: 'user',
      ...overrides
    };
  }

  // Generate health record data
  static generateHealthRecord(userId, overrides = {}) {
    return {
      userId: userId || new mongoose.Types.ObjectId(),
      type: faker.helpers.arrayElement(['vitals', 'symptoms', 'medication', 'exercise', 'sleep']),
      data: {
        heartRate: faker.number.int({ min: 60, max: 100 }),
        bloodPressure: {
          systolic: faker.number.int({ min: 110, max: 140 }),
          diastolic: faker.number.int({ min: 70, max: 90 })
        },
        temperature: faker.number.float({ min: 36.0, max: 37.5, precision: 0.1 }),
        weight: faker.number.float({ min: 50, max: 120, precision: 0.1 }),
        bloodSugar: faker.number.int({ min: 80, max: 120 })
      },
      timestamp: faker.date.recent({ days: 30 }),
      source: faker.helpers.arrayElement(['manual', 'device', 'wearable']),
      deviceId: faker.string.uuid(),
      notes: faker.lorem.sentence(),
      tags: faker.helpers.arrayElements(['morning', 'evening', 'exercise', 'medication'], { min: 0, max: 2 }),
      ...overrides
    };
  }

  // Generate nutrition record data
  static generateNutritionRecord(userId, overrides = {}) {
    return {
      userId: userId || new mongoose.Types.ObjectId(),
      date: faker.date.recent({ days: 7 }),
      meals: [
        {
          type: 'breakfast',
          foods: [
            {
              name: faker.helpers.arrayElement(['oatmeal', 'eggs', 'toast', 'fruit']),
              quantity: faker.number.int({ min: 1, max: 3 }),
              unit: 'serving',
              calories: faker.number.int({ min: 100, max: 400 })
            }
          ],
          totalCalories: faker.number.int({ min: 200, max: 600 }),
          timestamp: faker.date.recent({ days: 1 })
        }
      ],
      totalCalories: faker.number.int({ min: 1500, max: 2500 }),
      macros: {
        protein: faker.number.int({ min: 50, max: 150 }),
        carbs: faker.number.int({ min: 150, max: 300 }),
        fat: faker.number.int({ min: 40, max: 100 })
      },
      waterIntake: faker.number.int({ min: 6, max: 12 }),
      ...overrides
    };
  }

  // Generate appointment data
  static generateAppointment(userId, doctorId, overrides = {}) {
    const appointmentDate = faker.date.future({ years: 1 });
    return {
      userId: userId || new mongoose.Types.ObjectId(),
      doctorId: doctorId || new mongoose.Types.ObjectId(),
      type: faker.helpers.arrayElement(['consultation', 'checkup', 'followup', 'emergency']),
      status: faker.helpers.arrayElement(['scheduled', 'confirmed', 'completed', 'cancelled']),
      scheduledAt: appointmentDate,
      duration: faker.number.int({ min: 15, max: 60 }),
      reason: faker.lorem.sentence(),
      notes: faker.lorem.paragraph(),
      location: {
        type: faker.helpers.arrayElement(['clinic', 'hospital', 'online']),
        address: faker.location.streetAddress(),
        city: faker.location.city(),
        coordinates: {
          lat: faker.location.latitude(),
          lng: faker.location.longitude()
        }
      },
      reminder: {
        enabled: true,
        time: new Date(appointmentDate.getTime() - 24 * 60 * 60 * 1000) // 24 hours before
      },
      ...overrides
    };
  }

  // Generate notification data
  static generateNotification(userId, overrides = {}) {
    return {
      userId: userId || new mongoose.Types.ObjectId(),
      type: faker.helpers.arrayElement(['reminder', 'alert', 'update', 'emergency']),
      title: faker.lorem.words(3),
      message: faker.lorem.sentence(),
      priority: faker.helpers.arrayElement(['low', 'medium', 'high', 'urgent']),
      category: faker.helpers.arrayElement(['health', 'appointment', 'medication', 'system']),
      data: {
        actionUrl: faker.internet.url(),
        metadata: {
          source: faker.helpers.arrayElement(['system', 'doctor', 'device']),
          timestamp: faker.date.recent()
        }
      },
      channels: faker.helpers.arrayElements(['email', 'sms', 'push', 'in-app'], { min: 1, max: 3 }),
      scheduledFor: faker.date.future({ days: 7 }),
      isRead: faker.datatype.boolean(),
      isDelivered: true,
      deliveredAt: faker.date.recent(),
      ...overrides
    };
  }

  // Generate doctor data
  static generateDoctor(overrides = {}) {
    return {
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      password: 'DoctorPassword123!',
      phone: faker.phone.number('+91##########'),
      specialization: faker.helpers.arrayElement([
        'cardiology', 'dermatology', 'endocrinology', 'gastroenterology',
        'neurology', 'orthopedics', 'pediatrics', 'psychiatry'
      ]),
      qualification: faker.helpers.arrayElements(['MBBS', 'MD', 'MS', 'DM'], { min: 1, max: 2 }),
      experience: faker.number.int({ min: 1, max: 30 }),
      license: faker.string.alphanumeric(10).toUpperCase(),
      hospital: faker.company.name() + ' Hospital',
      address: {
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state(),
        pincode: faker.location.zipCode('######')
      },
      availability: {
        days: faker.helpers.arrayElements(['monday', 'tuesday', 'wednesday', 'thursday', 'friday'], { min: 3, max: 5 }),
        hours: {
          start: '09:00',
          end: '17:00'
        }
      },
      rating: faker.number.float({ min: 3.0, max: 5.0, precision: 0.1 }),
      consultationFee: faker.number.int({ min: 500, max: 2000 }),
      isVerified: true,
      isActive: true,
      role: 'doctor',
      ...overrides
    };
  }

  // Generate device data
  static generateDevice(userId, overrides = {}) {
    return {
      userId: userId || new mongoose.Types.ObjectId(),
      deviceId: faker.string.uuid(),
      name: faker.helpers.arrayElement(['Fitness Tracker', 'Smart Watch', 'Blood Pressure Monitor', 'Glucometer']),
      type: faker.helpers.arrayElement(['wearable', 'medical_device', 'sensor']),
      manufacturer: faker.helpers.arrayElement(['Apple', 'Samsung', 'Fitbit', 'Garmin']),
      model: faker.commerce.productName(),
      serialNumber: faker.string.alphanumeric(12).toUpperCase(),
      firmwareVersion: faker.system.semver(),
      batteryLevel: faker.number.int({ min: 20, max: 100 }),
      lastSync: faker.date.recent({ days: 1 }),
      isActive: true,
      capabilities: faker.helpers.arrayElements([
        'heart_rate', 'blood_pressure', 'temperature', 'steps', 'sleep', 'calories'
      ], { min: 2, max: 4 }),
      settings: {
        syncInterval: faker.number.int({ min: 5, max: 60 }),
        notifications: true,
        autoSync: true
      },
      ...overrides
    };
  }
}

// Authentication helpers
class AuthHelper {
  // Create JWT token
  static createToken(payload, expiresIn = '24h') {
    return jwt.sign(payload, process.env.JWT_SECRET || 'test-secret', { expiresIn });
  }

  // Create user token
  static createUserToken(user) {
    return this.createToken({
      id: user._id || user.id,
      email: user.email,
      role: user.role || 'user'
    });
  }

  // Create doctor token
  static createDoctorToken(doctor) {
    return this.createToken({
      id: doctor._id || doctor.id,
      email: doctor.email,
      role: 'doctor',
      specialization: doctor.specialization
    });
  }

  // Create admin token
  static createAdminToken(admin) {
    return this.createToken({
      id: admin._id || admin.id,
      email: admin.email,
      role: 'admin'
    });
  }

  // Hash password
  static async hashPassword(password) {
    return await bcrypt.hash(password, 12);
  }

  // Compare password
  static async comparePassword(password, hash) {
    return await bcrypt.compare(password, hash);
  }

  // Create authenticated request
  static authenticatedRequest(app, token) {
    return request(app).set('Authorization', `Bearer ${token}`);
  }
}

// Database helpers
class DatabaseHelper {
  // Clear all collections
  static async clearDatabase() {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  }

  // Clear specific collection
  static async clearCollection(collectionName) {
    if (mongoose.connection.collections[collectionName]) {
      await mongoose.connection.collections[collectionName].deleteMany({});
    }
  }

  // Create indexes
  static async createIndexes() {
    const collections = mongoose.connection.collections;
    for (const collection of Object.values(collections)) {
      try {
        await collection.createIndexes();
      } catch (error) {
        // Ignore index creation errors in tests
      }
    }
  }

  // Get collection stats
  static async getCollectionStats(collectionName) {
    const collection = mongoose.connection.collections[collectionName];
    if (!collection) return null;
    
    return {
      count: await collection.countDocuments(),
      indexes: await collection.indexes()
    };
  }

  // Seed test data
  static async seedTestData() {
    // Create test users
    const User = mongoose.model('User');
    const testUsers = [];
    
    for (let i = 0; i < 5; i++) {
      const userData = TestDataGenerator.generateUser();
      userData.password = await AuthHelper.hashPassword(userData.password);
      const user = new User(userData);
      await user.save();
      testUsers.push(user);
    }
    
    // Create test doctors
    const Doctor = mongoose.model('Doctor') || User;
    const testDoctors = [];
    
    for (let i = 0; i < 3; i++) {
      const doctorData = TestDataGenerator.generateDoctor();
      doctorData.password = await AuthHelper.hashPassword(doctorData.password);
      const doctor = new Doctor(doctorData);
      await doctor.save();
      testDoctors.push(doctor);
    }
    
    return { testUsers, testDoctors };
  }
}

// API testing helpers
class APIHelper {
  // Make authenticated GET request
  static async authenticatedGet(app, endpoint, token) {
    return request(app)
      .get(endpoint)
      .set('Authorization', `Bearer ${token}`)
      .expect('Content-Type', /json/);
  }

  // Make authenticated POST request
  static async authenticatedPost(app, endpoint, data, token) {
    return request(app)
      .post(endpoint)
      .set('Authorization', `Bearer ${token}`)
      .send(data)
      .expect('Content-Type', /json/);
  }

  // Make authenticated PUT request
  static async authenticatedPut(app, endpoint, data, token) {
    return request(app)
      .put(endpoint)
      .set('Authorization', `Bearer ${token}`)
      .send(data)
      .expect('Content-Type', /json/);
  }

  // Make authenticated DELETE request
  static async authenticatedDelete(app, endpoint, token) {
    return request(app)
      .delete(endpoint)
      .set('Authorization', `Bearer ${token}`);
  }

  // Test API endpoint with various scenarios
  static async testEndpoint(app, method, endpoint, scenarios) {
    const results = [];
    
    for (const scenario of scenarios) {
      const { name, token, data, expectedStatus, expectedResponse } = scenario;
      
      let response;
      switch (method.toLowerCase()) {
        case 'get':
          response = await this.authenticatedGet(app, endpoint, token);
          break;
        case 'post':
          response = await this.authenticatedPost(app, endpoint, data, token);
          break;
        case 'put':
          response = await this.authenticatedPut(app, endpoint, data, token);
          break;
        case 'delete':
          response = await this.authenticatedDelete(app, endpoint, token);
          break;
        default:
          throw new Error(`Unsupported method: ${method}`);
      }
      
      results.push({
        name,
        status: response.status,
        body: response.body,
        passed: response.status === expectedStatus
      });
    }
    
    return results;
  }
}

// Mock helpers
class MockHelper {
  // Mock external API responses
  static mockExternalAPI(url, response, status = 200) {
    const axios = require('axios');
    axios.get = jest.fn().mockResolvedValue({
      status,
      data: response
    });
    axios.post = jest.fn().mockResolvedValue({
      status,
      data: response
    });
  }

  // Mock email service
  static mockEmailService() {
    return {
      sendEmail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
      sendBulkEmail: jest.fn().mockResolvedValue({ sent: true }),
      verifyEmail: jest.fn().mockResolvedValue({ valid: true })
    };
  }

  // Mock SMS service
  static mockSMSService() {
    return {
      sendSMS: jest.fn().mockResolvedValue({ sid: 'test-sms-id' }),
      sendBulkSMS: jest.fn().mockResolvedValue({ sent: true }),
      verifyPhone: jest.fn().mockResolvedValue({ valid: true })
    };
  }

  // Mock push notification service
  static mockPushService() {
    return {
      sendPush: jest.fn().mockResolvedValue({ success: true }),
      sendBulkPush: jest.fn().mockResolvedValue({ sent: true }),
      registerDevice: jest.fn().mockResolvedValue({ registered: true })
    };
  }

  // Mock AI service
  static mockAIService() {
    return {
      analyzeHealthData: jest.fn().mockResolvedValue({
        insights: ['Normal heart rate', 'Good sleep pattern'],
        recommendations: ['Continue current routine'],
        riskScore: 0.2
      }),
      generateRecommendations: jest.fn().mockResolvedValue([
        'Drink more water',
        'Get 8 hours of sleep'
      ]),
      detectAnomalies: jest.fn().mockResolvedValue({
        anomalies: [],
        confidence: 0.95
      })
    };
  }

  // Mock file upload
  static mockFileUpload() {
    return {
      uploadFile: jest.fn().mockResolvedValue({
        url: 'https://example.com/file.jpg',
        key: 'uploads/file.jpg',
        size: 1024
      }),
      deleteFile: jest.fn().mockResolvedValue({ deleted: true })
    };
  }
}

// Performance testing helpers
class PerformanceHelper {
  // Measure execution time
  static async measureTime(fn) {
    const start = process.hrtime.bigint();
    const result = await fn();
    const end = process.hrtime.bigint();
    const duration = Number(end - start) / 1000000; // Convert to milliseconds
    
    return { result, duration };
  }

  // Load test endpoint
  static async loadTest(app, endpoint, options = {}) {
    const {
      method = 'GET',
      data = {},
      token = null,
      concurrent = 10,
      requests = 100
    } = options;
    
    const results = [];
    const batches = Math.ceil(requests / concurrent);
    
    for (let batch = 0; batch < batches; batch++) {
      const batchPromises = [];
      const batchSize = Math.min(concurrent, requests - batch * concurrent);
      
      for (let i = 0; i < batchSize; i++) {
        const promise = this.measureTime(async () => {
          let req = request(app)[method.toLowerCase()](endpoint);
          if (token) req = req.set('Authorization', `Bearer ${token}`);
          if (data && (method === 'POST' || method === 'PUT')) req = req.send(data);
          return await req;
        });
        batchPromises.push(promise);
      }
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
    }
    
    // Calculate statistics
    const durations = results.map(r => r.duration);
    const successful = results.filter(r => r.result.status < 400).length;
    
    return {
      totalRequests: requests,
      successful,
      failed: requests - successful,
      averageTime: durations.reduce((a, b) => a + b, 0) / durations.length,
      minTime: Math.min(...durations),
      maxTime: Math.max(...durations),
      requestsPerSecond: requests / (Math.max(...durations) / 1000)
    };
  }
}

// Validation helpers
class ValidationHelper {
  // Validate email format
  static isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate phone format
  static isValidPhone(phone) {
    const phoneRegex = /^\+91[6-9]\d{9}$/;
    return phoneRegex.test(phone);
  }

  // Validate password strength
  static isValidPassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
  }

  // Validate ObjectId
  static isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  // Validate date range
  static isValidDateRange(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return start <= end && start <= new Date();
  }
}

module.exports = {
  TestDataGenerator,
  AuthHelper,
  DatabaseHelper,
  APIHelper,
  MockHelper,
  PerformanceHelper,
  ValidationHelper
};