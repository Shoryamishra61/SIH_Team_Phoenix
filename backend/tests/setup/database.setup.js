// Database Setup for Testing
// Configures MongoDB Memory Server for isolated testing

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const { createIndexes } = require('../../src/config/indexes');

let mongoServer;

// Setup database before all tests
beforeAll(async () => {
  // Skip database setup if SKIP_DB is true
  if (process.env.SKIP_DB === 'true') {
    console.log('Skipping database setup due to SKIP_DB=true');
    return;
  }
  
  try {
    // Create MongoDB Memory Server instance
    mongoServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'sih_health_test',
        port: 27018, // Different port for testing
        storageEngine: 'wiredTiger'
      },
      binary: {
        version: '6.0.0',
        downloadDir: './mongodb-binaries'
      }
    });

    const mongoUri = mongoServer.getUri();
    
    // Connect to the in-memory database
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: false,
      bufferMaxEntries: 0
    });

    // Create database indexes
    await createIndexes();
    
    console.log('Test database connected and indexes created');
  } catch (error) {
    console.error('Database setup failed:', error);
    throw error;
  }
});

// Clean up after each test
afterEach(async () => {
  // Skip cleanup if SKIP_DB is true
  if (process.env.SKIP_DB === 'true') {
    return;
  }
  try {
    if (mongoose.connection.readyState === 1) {
      // Clear all collections
      const collections = mongoose.connection.collections;
      for (const key in collections) {
        await collections[key].deleteMany({});
      }
    }
  } catch (error) {
    console.error('Database cleanup failed:', error);
  }
});

// Teardown database after all tests
afterAll(async () => {
  // Skip teardown if SKIP_DB is true
  if (process.env.SKIP_DB === 'true') {
    return;
  }
  
  try {
    // Close mongoose connection
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
    
    // Stop MongoDB Memory Server
    if (mongoServer) {
      await mongoServer.stop();
    }
    
    console.log('Test database disconnected');
  } catch (error) {
    console.error('Database teardown failed:', error);
  }
});

// Database utilities for testing
global.dbUtils = {
  // Get database connection
  getConnection: () => mongoose.connection,
  
  // Get database instance
  getDatabase: () => mongoose.connection.db,
  
  // Create test data
  createTestData: async () => {
    const User = require('../../src/models/User');
    const HealthRecord = require('../../src/models/HealthRecord');
    const NutritionRecord = require('../../src/models/NutritionRecord');
    
    // Create test user
    const testUser = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: 'hashedpassword',
      age: 25,
      gender: 'male',
      height: 175,
      weight: 70,
      activityLevel: 'moderate',
      healthGoals: ['weight_loss'],
      isEmailVerified: true
    });
    await testUser.save();
    
    // Create test health record
    const testHealthRecord = new HealthRecord({
      userId: testUser._id,
      date: new Date(),
      vitals: {
        heartRate: 72,
        bloodPressure: { systolic: 120, diastolic: 80 },
        temperature: 98.6,
        oxygenSaturation: 98
      },
      symptoms: [],
      medications: []
    });
    await testHealthRecord.save();
    
    // Create test nutrition record
    const testNutritionRecord = new NutritionRecord({
      userId: testUser._id,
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
      }
    });
    await testNutritionRecord.save();
    
    return {
      user: testUser,
      healthRecord: testHealthRecord,
      nutritionRecord: testNutritionRecord
    };
  },
  
  // Clear specific collection
  clearCollection: async (collectionName) => {
    if (mongoose.connection.readyState === 1) {
      const collection = mongoose.connection.collections[collectionName];
      if (collection) {
        await collection.deleteMany({});
      }
    }
  },
  
  // Get collection stats
  getCollectionStats: async (collectionName) => {
    if (mongoose.connection.readyState === 1) {
      const collection = mongoose.connection.collections[collectionName];
      if (collection) {
        return await collection.stats();
      }
    }
    return null;
  },
  
  // Check if collection exists
  collectionExists: async (collectionName) => {
    if (mongoose.connection.readyState === 1) {
      const collections = await mongoose.connection.db.listCollections().toArray();
      return collections.some(col => col.name === collectionName);
    }
    return false;
  },
  
  // Get all collections
  getAllCollections: async () => {
    if (mongoose.connection.readyState === 1) {
      return await mongoose.connection.db.listCollections().toArray();
    }
    return [];
  },
  
  // Drop database
  dropDatabase: async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.dropDatabase();
    }
  },
  
  // Create indexes for testing
  createTestIndexes: async () => {
    await createIndexes();
  },
  
  // Seed test data
  seedTestData: async () => {
    const User = require('../../src/models/User');
    const bcrypt = require('bcryptjs');
    
    const users = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: await bcrypt.hash('password123', 4),
        age: 30,
        gender: 'male',
        height: 180,
        weight: 75,
        activityLevel: 'active',
        healthGoals: ['muscle_gain'],
        isEmailVerified: true
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: await bcrypt.hash('password123', 4),
        age: 28,
        gender: 'female',
        height: 165,
        weight: 60,
        activityLevel: 'moderate',
        healthGoals: ['weight_loss', 'fitness'],
        isEmailVerified: true
      }
    ];
    
    const createdUsers = await User.insertMany(users);
    return createdUsers;
  }
};

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('Test database connected');
});

mongoose.connection.on('error', (err) => {
  console.error('Test database connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Test database disconnected');
});

// Export for use in tests
module.exports = {
  mongoServer,
  dbUtils: global.dbUtils
};