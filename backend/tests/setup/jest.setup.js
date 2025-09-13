// Jest Setup Configuration
// Global test utilities, mocks, and environment setup

const { MongoMemoryServer } = require('mongodb-memory-server');
const Redis = require('ioredis-mock');
const mongoose = require('mongoose');

// Extend Jest matchers
require('jest-extended');

// Global test timeout
jest.setTimeout(30000);

// Mock console methods in test environment
if (process.env.NODE_ENV === 'test') {
  global.console = {
    ...console,
    // Uncomment to suppress console logs during tests
    // log: jest.fn(),
    // debug: jest.fn(),
    // info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };
}

// Global test utilities
global.testUtils = {
  // Generate test user data
  generateTestUser: (overrides = {}) => ({
    name: 'Test User',
    email: 'test@example.com',
    password: 'TestPassword123!',
    age: 25,
    gender: 'male',
    height: 175,
    weight: 70,
    activityLevel: 'moderate',
    healthGoals: ['weight_loss'],
    medicalConditions: [],
    allergies: [],
    ...overrides
  }),

  // Generate test health record
  generateHealthRecord: (userId, overrides = {}) => ({
    userId,
    date: new Date(),
    vitals: {
      heartRate: 72,
      bloodPressure: { systolic: 120, diastolic: 80 },
      temperature: 98.6,
      oxygenSaturation: 98
    },
    symptoms: [],
    medications: [],
    notes: 'Test health record',
    ...overrides
  }),

  // Generate test nutrition record
  generateNutritionRecord: (userId, overrides = {}) => ({
    userId,
    date: new Date(),
    meals: [
      {
        type: 'breakfast',
        foods: [
          {
            name: 'Oatmeal',
            quantity: 1,
            unit: 'cup',
            calories: 150,
            nutrients: {
              protein: 5,
              carbs: 27,
              fat: 3,
              fiber: 4
            }
          }
        ],
        totalCalories: 150
      }
    ],
    totalCalories: 150,
    totalNutrients: {
      protein: 5,
      carbs: 27,
      fat: 3,
      fiber: 4
    },
    ...overrides
  }),

  // Generate JWT token for testing
  generateTestToken: (payload = {}) => {
    const jwt = require('jsonwebtoken');
    return jwt.sign(
      {
        userId: 'test-user-id',
        email: 'test@example.com',
        ...payload
      },
      process.env.JWT_SECRET || 'test-jwt-secret',
      { expiresIn: '1h' }
    );
  },

  // Wait for async operations
  wait: (ms = 100) => new Promise(resolve => setTimeout(resolve, ms)),

  // Mock request object
  mockRequest: (overrides = {}) => ({
    body: {},
    params: {},
    query: {},
    headers: {},
    user: null,
    ...overrides
  }),

  // Mock response object
  mockResponse: () => {
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      cookie: jest.fn().mockReturnThis(),
      clearCookie: jest.fn().mockReturnThis(),
      redirect: jest.fn().mockReturnThis(),
      render: jest.fn().mockReturnThis(),
      end: jest.fn().mockReturnThis()
    };
    return res;
  },

  // Mock next function
  mockNext: () => jest.fn(),

  // Clean database collections
  cleanDatabase: async () => {
    if (mongoose.connection.readyState === 1) {
      const collections = mongoose.connection.collections;
      for (const key in collections) {
        await collections[key].deleteMany({});
      }
    }
  },

  // Create test database indexes
  createTestIndexes: async () => {
    if (mongoose.connection.readyState === 1) {
      const { createIndexes } = require('../../src/config/indexes');
      await createIndexes();
    }
  }
};

// Global mocks
global.mocks = {
  // Mock Redis client
  redis: new Redis(),

  // Mock email service
  emailService: {
    sendEmail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
    sendWelcomeEmail: jest.fn().mockResolvedValue(true),
    sendPasswordResetEmail: jest.fn().mockResolvedValue(true),
    sendHealthAlertEmail: jest.fn().mockResolvedValue(true)
  },

  // Mock SMS service
  smsService: {
    sendSMS: jest.fn().mockResolvedValue({ sid: 'test-sms-id' }),
    sendHealthAlert: jest.fn().mockResolvedValue(true),
    sendAppointmentReminder: jest.fn().mockResolvedValue(true)
  },

  // Mock AI service
  aiService: {
    generateHealthRecommendations: jest.fn().mockResolvedValue({
      recommendations: ['Test recommendation'],
      confidence: 0.8
    }),
    analyzeHealthData: jest.fn().mockResolvedValue({
      insights: ['Test insight'],
      riskFactors: []
    })
  },

  // Mock file upload
  fileUpload: {
    uploadFile: jest.fn().mockResolvedValue({
      filename: 'test-file.jpg',
      path: '/uploads/test-file.jpg',
      size: 1024
    }),
    deleteFile: jest.fn().mockResolvedValue(true)
  }
};

// Mock external APIs
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    get: jest.fn().mockResolvedValue({ data: {} }),
    post: jest.fn().mockResolvedValue({ data: {} }),
    put: jest.fn().mockResolvedValue({ data: {} }),
    delete: jest.fn().mockResolvedValue({ data: {} })
  })),
  get: jest.fn().mockResolvedValue({ data: {} }),
  post: jest.fn().mockResolvedValue({ data: {} }),
  put: jest.fn().mockResolvedValue({ data: {} }),
  delete: jest.fn().mockResolvedValue({ data: {} })
}));

// Mock WebSocket
jest.mock('socket.io', () => ({
  Server: jest.fn().mockImplementation(() => ({
    on: jest.fn(),
    emit: jest.fn(),
    to: jest.fn().mockReturnThis(),
    in: jest.fn().mockReturnThis(),
    use: jest.fn(),
    close: jest.fn()
  }))
}));

// Mock file system operations
jest.mock('fs', () => ({
  ...jest.requireActual('fs'),
  promises: {
    readFile: jest.fn().mockResolvedValue('test file content'),
    writeFile: jest.fn().mockResolvedValue(),
    unlink: jest.fn().mockResolvedValue(),
    mkdir: jest.fn().mockResolvedValue(),
    stat: jest.fn().mockResolvedValue({ size: 1024 })
  }
}));

// Mock crypto operations
jest.mock('crypto', () => ({
  ...jest.requireActual('crypto'),
  randomBytes: jest.fn().mockReturnValue(Buffer.from('test-random-bytes')),
  createHash: jest.fn().mockReturnValue({
    update: jest.fn().mockReturnThis(),
    digest: jest.fn().mockReturnValue('test-hash')
  })
}));

// Environment variables for testing
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
process.env.BCRYPT_ROUNDS = '4'; // Faster for testing
process.env.LOG_LEVEL = 'error'; // Reduce log noise
process.env.RATE_LIMIT_SKIP_TESTS = 'true';

// Global error handler for unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Global error handler for uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

// Cleanup function
global.cleanup = async () => {
  // Close database connections
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
  }
  
  // Clear all mocks
  jest.clearAllMocks();
  
  // Clear timers
  jest.clearAllTimers();
};

// Setup complete indicator
console.log('Jest setup completed successfully');