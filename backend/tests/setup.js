/**
 * Test Setup and Configuration
 * Configures Jest environment, database connections, and test utilities
 */

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const Redis = require('ioredis-mock');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Test environment configuration
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
process.env.JWT_EXPIRES_IN = '1h';
process.env.BCRYPT_ROUNDS = '4'; // Faster for tests
process.env.LOG_LEVEL = 'error'; // Reduce test noise

// Global test variables
let mongoServer;
let redisClient;

// Test database setup
const setupTestDatabase = async () => {
  try {
    // Start in-memory MongoDB instance
    mongoServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'sih_health_platform_test',
        port: 27017,
      },
      binary: {
        version: '6.0.0',
      },
    });

    const mongoUri = mongoServer.getUri();
    
    // Connect to test database
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log('✅ Test MongoDB connected successfully');
  } catch (error) {
    console.error('❌ Test MongoDB connection failed:', error);
    throw error;
  }
};

// Test Redis setup
const setupTestRedis = () => {
  try {
    // Use Redis mock for testing
    redisClient = new Redis({
      data: {},
      lazyConnect: true,
    });

    // Make Redis client available globally for tests
    global.redisClient = redisClient;
    
    console.log('✅ Test Redis mock initialized');
  } catch (error) {
    console.error('❌ Test Redis setup failed:', error);
    throw error;
  }
};

// Cleanup test database
const cleanupTestDatabase = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      // Clear all collections
      const collections = mongoose.connection.collections;
      for (const key in collections) {
        await collections[key].deleteMany({});
      }
      
      // Close mongoose connection
      await mongoose.connection.close();
    }

    if (mongoServer) {
      await mongoServer.stop();
    }

    console.log('✅ Test database cleanup completed');
  } catch (error) {
    console.error('❌ Test database cleanup failed:', error);
  }
};

// Cleanup test Redis
const cleanupTestRedis = async () => {
  try {
    if (redisClient) {
      await redisClient.flushall();
      redisClient.disconnect();
    }
    console.log('✅ Test Redis cleanup completed');
  } catch (error) {
    console.error('❌ Test Redis cleanup failed:', error);
  }
};

// Test utilities
const testUtils = {
  // Generate test JWT token
  generateTestToken: (payload = { userId: 'test-user-id', role: 'user' }) => {
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
  },

  // Generate admin test token
  generateAdminToken: (payload = { userId: 'admin-user-id', role: 'admin' }) => {
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
  },

  // Hash password for testing
  hashPassword: async (password) => {
    return await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS));
  },

  // Create test user data
  createTestUser: async (overrides = {}) => {
    const defaultUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: await testUtils.hashPassword('password123'),
      role: 'user',
      isEmailVerified: true,
      profile: {
        age: 25,
        gender: 'male',
        height: 175,
        weight: 70,
        activityLevel: 'moderate',
      },
      preferences: {
        notifications: {
          email: true,
          push: true,
          sms: false,
        },
        privacy: {
          profileVisibility: 'private',
          dataSharing: false,
        },
      },
    };

    return { ...defaultUser, ...overrides };
  },

  // Create test health record
  createTestHealthRecord: (userId, overrides = {}) => {
    const defaultRecord = {
      userId,
      type: 'vitals',
      data: {
        bloodPressure: {
          systolic: 120,
          diastolic: 80,
        },
        heartRate: 72,
        temperature: 98.6,
        weight: 70,
      },
      recordedAt: new Date(),
      source: 'manual',
      verified: false,
    };

    return { ...defaultRecord, ...overrides };
  },

  // Create test appointment
  createTestAppointment: (userId, doctorId, overrides = {}) => {
    const defaultAppointment = {
      userId,
      doctorId,
      type: 'consultation',
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      duration: 30,
      status: 'scheduled',
      notes: 'Test appointment',
      location: {
        type: 'virtual',
        details: 'Video call',
      },
    };

    return { ...defaultAppointment, ...overrides };
  },

  // Wait for async operations
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),

  // Mock external API responses
  mockApiResponse: (data, status = 200) => {
    return {
      status,
      data,
      headers: {
        'content-type': 'application/json',
      },
    };
  },

  // Generate random test data
  randomString: (length = 10) => {
    return Math.random().toString(36).substring(2, length + 2);
  },

  randomEmail: () => {
    return `test-${testUtils.randomString(8)}@example.com`;
  },

  randomPhoneNumber: () => {
    return `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`;
  },

  // Database helpers
  clearCollection: async (collectionName) => {
    if (mongoose.connection.collections[collectionName]) {
      await mongoose.connection.collections[collectionName].deleteMany({});
    }
  },

  // Redis helpers
  clearRedis: async () => {
    if (redisClient) {
      await redisClient.flushall();
    }
  },

  // HTTP test helpers
  expectValidationError: (response, field) => {
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation Error');
    expect(response.body.details).toContain(field);
  },

  expectAuthError: (response) => {
    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Unauthorized');
  },

  expectForbiddenError: (response) => {
    expect(response.status).toBe(403);
    expect(response.body.error).toBe('Forbidden');
  },

  expectNotFoundError: (response) => {
    expect(response.status).toBe(404);
    expect(response.body.error).toBe('Not Found');
  },

  expectSuccessResponse: (response, expectedData = null) => {
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    if (expectedData) {
      expect(response.body.data).toMatchObject(expectedData);
    }
  },
};

// Jest setup hooks
beforeAll(async () => {
  console.log('🚀 Starting test environment setup...');
  await setupTestDatabase();
  setupTestRedis();
  console.log('✅ Test environment ready');
}, 30000); // 30 second timeout for setup

beforeEach(async () => {
  // Clear all collections before each test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
  
  // Clear Redis cache
  if (redisClient) {
    await redisClient.flushall();
  }
});

afterAll(async () => {
  console.log('🧹 Cleaning up test environment...');
  await cleanupTestDatabase();
  await cleanupTestRedis();
  console.log('✅ Test environment cleanup completed');
}, 10000); // 10 second timeout for cleanup

// Handle unhandled promise rejections in tests
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Make test utilities available globally
global.testUtils = testUtils;
global.mongoServer = mongoServer;

// Export for direct imports
module.exports = {
  testUtils,
  setupTestDatabase,
  cleanupTestDatabase,
  setupTestRedis,
  cleanupTestRedis,
};

console.log('📋 Test setup configuration loaded');