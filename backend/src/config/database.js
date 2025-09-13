const mongoose = require('mongoose');
const logger = require('../utils/logger.js');

// Prisma is disabled for development - using MongoDB only
// const { PrismaClient } = require('@prisma/client');
// const prisma = new PrismaClient();

// MongoDB connection instance
let mongoConnection = null;

// Performance monitoring
const queryStats = {
  totalQueries: 0,
  slowQueries: 0,
  averageResponseTime: 0,
  connectionPool: {
    active: 0,
    idle: 0,
    total: 0
  }
};

// Connect to databases
const connectDatabases = async () => {
  try {
    logger.info('Attempting to connect to MongoDB database...');
    
    // Connect to MongoDB only (Prisma/PostgreSQL disabled for development)
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      logger.warn('MONGODB_URI environment variable is not set - running without database');
      return;
    }

    const mongoOptions = {
      // Connection pool settings
      maxPoolSize: 10, // Maximum number of connections
      minPoolSize: 2,  // Minimum number of connections
      maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
      
      // Performance settings
      bufferMaxEntries: 0, // Disable mongoose buffering
      bufferCommands: false, // Disable mongoose buffering
      
      // Timeout settings
      serverSelectionTimeoutMS: 5000, // How long to try selecting a server
      socketTimeoutMS: 45000, // How long to wait for a response
      connectTimeoutMS: 10000, // How long to wait for initial connection
      
      // Reliability settings
      heartbeatFrequencyMS: 10000, // How often to check server status
      retryWrites: true, // Retry failed writes
      retryReads: true, // Retry failed reads
      
      // Compression
      compressors: ['zlib'],
      zlibCompressionLevel: 6
    };

    try {
      mongoConnection = await mongoose.connect(mongoUri, mongoOptions);
      logger.info('MongoDB database connected successfully');
      
      // Create indexes for optimal performance
      await createIndexes();
      
      // Set up query monitoring
      setupQueryMonitoring();
      
    } catch (mongoError) {
      logger.warn('MongoDB connection failed - running without database:', { error: mongoError.message });
      return;
    }
    
    // MongoDB connection event handlers
    mongoose.connection.on('connected', () => {
      logger.info('MongoDB connection established');
    });

    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', { error: err.message });
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB database disconnected');
    });

    logger.info('Database connection setup completed');
    return { mongoose: mongoConnection };

  } catch (error) {
    logger.error('Database connection setup failed:', {
      error: error.message,
      stack: error.stack
    });
    // Don't throw error - allow server to start without database
    logger.warn('Server will continue without database connection');
  }
};

// Disconnect from databases
const disconnectDatabases = async () => {
  try {
    logger.info('Disconnecting from databases...');
    
    // Disconnect from MongoDB
    if (mongoConnection) {
      await mongoose.connection.close();
      logger.info('MongoDB disconnected');
    }
    
    logger.info('All databases disconnected successfully');
  } catch (error) {
    logger.error('Error disconnecting from databases:', {
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
};

// Create optimized indexes for all collections
const createIndexes = async () => {
  try {
    const db = mongoose.connection.db;
    
    // Users collection indexes
    await db.collection('users').createIndexes([
      { key: { email: 1 }, unique: true, background: true },
      { key: { username: 1 }, unique: true, background: true },
      { key: { createdAt: 1 }, background: true },
      { key: { isActive: 1, lastLogin: -1 }, background: true },
      { key: { 'profile.age': 1, 'profile.gender': 1 }, background: true }
    ]);

    // Health records collection indexes
    await db.collection('healthrecords').createIndexes([
      { key: { userId: 1, timestamp: -1 }, background: true },
      { key: { userId: 1, recordType: 1, timestamp: -1 }, background: true },
      { key: { timestamp: -1 }, background: true },
      { key: { 'vitals.heartRate': 1 }, background: true },
      { key: { 'vitals.bloodPressure.systolic': 1 }, background: true },
      { key: { userId: 1, 'alerts.type': 1, 'alerts.resolved': 1 }, background: true },
      // Compound index for analytics queries
      { key: { userId: 1, timestamp: -1, recordType: 1 }, background: true },
      // TTL index for old records (optional - keep 2 years)
      { key: { timestamp: 1 }, expireAfterSeconds: 63072000, background: true }
    ]);

    // Food items collection indexes
    await db.collection('foods').createIndexes([
      { key: { name: 'text', description: 'text' }, background: true },
      { key: { category: 1, name: 1 }, background: true },
      { key: { 'nutrition.calories': 1 }, background: true },
      { key: { 'nutrition.protein': 1 }, background: true },
      { key: { barcode: 1 }, sparse: true, background: true },
      { key: { isVerified: 1, category: 1 }, background: true },
      // Compound index for nutrition searches
      { key: { category: 1, 'nutrition.calories': 1, 'nutrition.protein': 1 }, background: true }
    ]);

    // Meal plans collection indexes
    await db.collection('mealplans').createIndexes([
      { key: { userId: 1, date: -1 }, unique: true, background: true },
      { key: { userId: 1, createdAt: -1 }, background: true },
      { key: { 'meals.breakfast.foodId': 1 }, background: true },
      { key: { 'meals.lunch.foodId': 1 }, background: true },
      { key: { 'meals.dinner.foodId': 1 }, background: true },
      { key: { userId: 1, 'totalNutrition.calories': 1 }, background: true },
      // TTL index for old meal plans (keep 1 year)
      { key: { date: 1 }, expireAfterSeconds: 31536000, background: true }
    ]);

    // Nutrition logs collection indexes
    await db.collection('nutritionlogs').createIndexes([
      { key: { userId: 1, timestamp: -1 }, background: true },
      { key: { userId: 1, mealType: 1, timestamp: -1 }, background: true },
      { key: { foodId: 1, timestamp: -1 }, background: true },
      { key: { userId: 1, 'nutrition.calories': 1 }, background: true },
      // Compound index for daily summaries
      { key: { userId: 1, date: -1, mealType: 1 }, background: true },
      // TTL index for old logs (keep 2 years)
      { key: { timestamp: 1 }, expireAfterSeconds: 63072000, background: true }
    ]);

    // Sessions collection indexes (for authentication)
    await db.collection('sessions').createIndexes([
      { key: { sessionId: 1 }, unique: true, background: true },
      { key: { userId: 1, createdAt: -1 }, background: true },
      { key: { expiresAt: 1 }, expireAfterSeconds: 0, background: true } // TTL index
    ]);

    // Rate limiting collection indexes
    await db.collection('ratelimits').createIndexes([
      { key: { key: 1 }, unique: true, background: true },
      { key: { expiresAt: 1 }, expireAfterSeconds: 0, background: true } // TTL index
    ]);

    logger.info('Database indexes created successfully');
  } catch (error) {
    logger.error('Failed to create database indexes:', error);
    // Don't throw error - allow server to continue
  }
};

// Set up query performance monitoring
const setupQueryMonitoring = () => {
  // Monitor slow queries
  mongoose.set('debug', (collectionName, method, query, doc, options) => {
    const startTime = Date.now();
    
    // Log slow queries (> 100ms)
    setTimeout(() => {
      const duration = Date.now() - startTime;
      if (duration > 100) {
        queryStats.slowQueries++;
        logger.warn('Slow query detected', {
          collection: collectionName,
          method,
          query: JSON.stringify(query),
          duration: `${duration}ms`
        });
      }
      
      queryStats.totalQueries++;
      queryStats.averageResponseTime = 
        (queryStats.averageResponseTime + duration) / 2;
    }, 0);
  });

  // Monitor connection pool
  setInterval(() => {
    if (mongoose.connection.readyState === 1) {
      const poolStats = mongoose.connection.db?.serverConfig?.s?.pool;
      if (poolStats) {
        queryStats.connectionPool = {
          active: poolStats.totalConnectionCount - poolStats.availableConnectionCount,
          idle: poolStats.availableConnectionCount,
          total: poolStats.totalConnectionCount
        };
      }
    }
  }, 30000); // Check every 30 seconds
};

// Get database performance statistics
const getDatabaseStats = async () => {
  try {
    const db = mongoose.connection.db;
    const stats = await db.stats();
    
    return {
      connection: {
        isConnected: mongoose.connection.readyState === 1,
        host: mongoose.connection.host,
        port: mongoose.connection.port,
        name: mongoose.connection.name,
        readyState: mongoose.connection.readyState
      },
      database: {
        collections: stats.collections,
        dataSize: stats.dataSize,
        storageSize: stats.storageSize,
        indexes: stats.indexes,
        indexSize: stats.indexSize,
        objects: stats.objects
      },
      performance: queryStats
    };
  } catch (error) {
    logger.error('Failed to get database stats:', error);
    return null;
  }
};

// Query optimization helpers
const QueryOptimizer = {
  /**
   * Build optimized aggregation pipeline for health analytics
   */
  buildHealthAnalyticsPipeline(userId, startDate, endDate, groupBy = 'day') {
    const matchStage = {
      $match: {
        userId: mongoose.Types.ObjectId(userId),
        timestamp: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }
    };

    const groupStage = {
      $group: {
        _id: {
          $dateToString: {
            format: groupBy === 'day' ? '%Y-%m-%d' : '%Y-%m',
            date: '$timestamp'
          }
        },
        avgHeartRate: { $avg: '$vitals.heartRate' },
        avgSystolic: { $avg: '$vitals.bloodPressure.systolic' },
        avgDiastolic: { $avg: '$vitals.bloodPressure.diastolic' },
        avgWeight: { $avg: '$vitals.weight' },
        totalSteps: { $sum: '$activity.steps' },
        recordCount: { $sum: 1 }
      }
    };

    const sortStage = { $sort: { _id: 1 } };

    return [matchStage, groupStage, sortStage];
  },

  /**
   * Build optimized query for nutrition summaries
   */
  buildNutritionSummaryPipeline(userId, startDate, endDate) {
    return [
      {
        $match: {
          userId: mongoose.Types.ObjectId(userId),
          date: {
            $gte: new Date(startDate),
            $lte: new Date(endDate)
          }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$date' }
          },
          totalCalories: { $sum: '$totalNutrition.calories' },
          totalProtein: { $sum: '$totalNutrition.protein' },
          totalCarbs: { $sum: '$totalNutrition.carbs' },
          totalFat: { $sum: '$totalNutrition.fat' },
          mealCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ];
  },

  /**
   * Build text search query with proper indexing
   */
  buildFoodSearchQuery(searchTerm, category = null, limit = 20, skip = 0) {
    const query = {
      $text: { $search: searchTerm }
    };

    if (category) {
      query.category = category;
    }

    return {
      query,
      options: {
        score: { $meta: 'textScore' },
        limit,
        skip,
        sort: { score: { $meta: 'textScore' } }
      }
    };
  }
};

// Check database health
const checkDatabaseHealth = async () => {
  const health = {
    postgresql: { status: 'disconnected', latency: null },
    mongodb: { status: 'disconnected', latency: null }
  };

  try {
    // Check PostgreSQL health
    const pgStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    health.postgresql = {
      status: 'connected',
      latency: Date.now() - pgStart
    };
  } catch (error) {
    health.postgresql = {
      status: 'error',
      error: error.message,
      latency: null
    };
  }

  try {
    // Check MongoDB health
    const mongoStart = Date.now();
    await mongoose.connection.db.admin().ping();
    health.mongodb = {
      status: 'connected',
      latency: Date.now() - mongoStart
    };
  } catch (error) {
    health.mongodb = {
      status: 'error',
      error: error.message,
      latency: null
    };
  }

  return health;
};

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  try {
    await disconnectDatabases();
    logger.info('Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    logger.error('Error during graceful shutdown:', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  }
};

// Register shutdown handlers
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Prisma event listeners removed - using MongoDB only

module.exports = {
  mongoose,
  mongoConnection,
  connectDatabases,
  disconnectDatabases,
  checkDatabaseHealth,
  gracefulShutdown,
  getDatabaseStats,
  QueryOptimizer,
  queryStats
};