const logger = require('../utils/logger');
const { mongoose } = require('./database');

/**
 * Database indexing configuration for optimal query performance
 * This module creates and manages all database indexes
 */

/**
 * User collection indexes
 */
const userIndexes = [
  // Primary indexes for authentication and lookup
  { fields: { email: 1 }, options: { unique: true, background: true } },
  { fields: { username: 1 }, options: { unique: true, sparse: true, background: true } },
  { fields: { phoneNumber: 1 }, options: { unique: true, sparse: true, background: true } },
  
  // Compound indexes for common queries
  { fields: { email: 1, isActive: 1 }, options: { background: true } },
  { fields: { role: 1, isActive: 1 }, options: { background: true } },
  { fields: { createdAt: -1 }, options: { background: true } },
  { fields: { lastLoginAt: -1 }, options: { background: true } },
  
  // Profile and demographic indexes
  { fields: { 'profile.dateOfBirth': 1 }, options: { background: true } },
  { fields: { 'profile.gender': 1 }, options: { background: true } },
  { fields: { 'profile.location.city': 1 }, options: { background: true } },
  { fields: { 'profile.location.state': 1 }, options: { background: true } },
  
  // Health profile indexes
  { fields: { 'healthProfile.conditions': 1 }, options: { background: true } },
  { fields: { 'healthProfile.allergies': 1 }, options: { background: true } },
  { fields: { 'healthProfile.medications': 1 }, options: { background: true } },
  
  // Text search index for user search functionality
  { 
    fields: { 
      email: 'text', 
      username: 'text', 
      'profile.firstName': 'text', 
      'profile.lastName': 'text' 
    }, 
    options: { 
      background: true,
      weights: {
        email: 10,
        username: 8,
        'profile.firstName': 5,
        'profile.lastName': 5
      },
      name: 'user_text_search'
    } 
  },
  
  // TTL index for email verification tokens
  { fields: { 'emailVerification.expiresAt': 1 }, options: { expireAfterSeconds: 0, background: true } },
  { fields: { 'passwordReset.expiresAt': 1 }, options: { expireAfterSeconds: 0, background: true } }
];

/**
 * Health Records collection indexes
 */
const healthRecordIndexes = [
  // Primary lookup indexes
  { fields: { userId: 1 }, options: { background: true } },
  { fields: { userId: 1, recordType: 1 }, options: { background: true } },
  { fields: { userId: 1, createdAt: -1 }, options: { background: true } },
  
  // Date-based queries for analytics
  { fields: { recordDate: -1 }, options: { background: true } },
  { fields: { userId: 1, recordDate: -1 }, options: { background: true } },
  { fields: { userId: 1, recordType: 1, recordDate: -1 }, options: { background: true } },
  
  // Health metrics indexes
  { fields: { 'vitals.bloodPressure.systolic': 1 }, options: { background: true } },
  { fields: { 'vitals.bloodPressure.diastolic': 1 }, options: { background: true } },
  { fields: { 'vitals.heartRate': 1 }, options: { background: true } },
  { fields: { 'vitals.temperature': 1 }, options: { background: true } },
  { fields: { 'vitals.weight': 1 }, options: { background: true } },
  { fields: { 'vitals.height': 1 }, options: { background: true } },
  
  // Compound indexes for health analytics
  { fields: { userId: 1, 'vitals.bloodPressure.systolic': 1, recordDate: -1 }, options: { background: true } },
  { fields: { userId: 1, 'vitals.heartRate': 1, recordDate: -1 }, options: { background: true } },
  { fields: { userId: 1, 'vitals.weight': 1, recordDate: -1 }, options: { background: true } },
  
  // Symptoms and conditions
  { fields: { 'symptoms.name': 1 }, options: { background: true } },
  { fields: { 'symptoms.severity': 1 }, options: { background: true } },
  { fields: { 'conditions.name': 1 }, options: { background: true } },
  
  // Medication tracking
  { fields: { 'medications.name': 1 }, options: { background: true } },
  { fields: { 'medications.dosage': 1 }, options: { background: true } },
  
  // Text search for health records
  { 
    fields: { 
      'symptoms.name': 'text',
      'conditions.name': 'text',
      'medications.name': 'text',
      notes: 'text'
    }, 
    options: { 
      background: true,
      name: 'health_record_text_search'
    } 
  }
];

/**
 * Nutrition Records collection indexes
 */
const nutritionRecordIndexes = [
  // Primary lookup indexes
  { fields: { userId: 1 }, options: { background: true } },
  { fields: { userId: 1, date: -1 }, options: { background: true } },
  { fields: { userId: 1, mealType: 1, date: -1 }, options: { background: true } },
  
  // Food item indexes
  { fields: { 'foods.name': 1 }, options: { background: true } },
  { fields: { 'foods.category': 1 }, options: { background: true } },
  
  // Nutritional analysis indexes
  { fields: { 'totalNutrition.calories': 1 }, options: { background: true } },
  { fields: { 'totalNutrition.protein': 1 }, options: { background: true } },
  { fields: { 'totalNutrition.carbs': 1 }, options: { background: true } },
  { fields: { 'totalNutrition.fat': 1 }, options: { background: true } },
  
  // Compound indexes for nutrition analytics
  { fields: { userId: 1, 'totalNutrition.calories': 1, date: -1 }, options: { background: true } },
  { fields: { userId: 1, mealType: 1, 'totalNutrition.calories': 1 }, options: { background: true } },
  
  // Text search for food items
  { 
    fields: { 
      'foods.name': 'text',
      'foods.brand': 'text',
      'foods.category': 'text'
    }, 
    options: { 
      background: true,
      name: 'nutrition_text_search'
    } 
  }
];

/**
 * Appointments collection indexes
 */
const appointmentIndexes = [
  // Primary lookup indexes
  { fields: { userId: 1 }, options: { background: true } },
  { fields: { doctorId: 1 }, options: { background: true } },
  { fields: { userId: 1, status: 1 }, options: { background: true } },
  { fields: { doctorId: 1, status: 1 }, options: { background: true } },
  
  // Date and time indexes
  { fields: { appointmentDate: 1 }, options: { background: true } },
  { fields: { appointmentDate: 1, status: 1 }, options: { background: true } },
  { fields: { userId: 1, appointmentDate: -1 }, options: { background: true } },
  { fields: { doctorId: 1, appointmentDate: 1 }, options: { background: true } },
  
  // Compound indexes for scheduling
  { fields: { doctorId: 1, appointmentDate: 1, status: 1 }, options: { background: true } },
  { fields: { userId: 1, appointmentDate: 1, status: 1 }, options: { background: true } },
  
  // Specialty and type indexes
  { fields: { specialty: 1 }, options: { background: true } },
  { fields: { appointmentType: 1 }, options: { background: true } },
  
  // Created and updated timestamps
  { fields: { createdAt: -1 }, options: { background: true } },
  { fields: { updatedAt: -1 }, options: { background: true } }
];

/**
 * Notifications collection indexes
 */
const notificationIndexes = [
  // Primary lookup indexes
  { fields: { userId: 1 }, options: { background: true } },
  { fields: { userId: 1, isRead: 1 }, options: { background: true } },
  { fields: { userId: 1, createdAt: -1 }, options: { background: true } },
  
  // Type and priority indexes
  { fields: { type: 1 }, options: { background: true } },
  { fields: { priority: 1 }, options: { background: true } },
  { fields: { userId: 1, type: 1, isRead: 1 }, options: { background: true } },
  
  // TTL index for automatic cleanup of old notifications
  { fields: { createdAt: 1 }, options: { expireAfterSeconds: 2592000, background: true } }, // 30 days
  
  // Scheduled notifications
  { fields: { scheduledFor: 1 }, options: { background: true } },
  { fields: { scheduledFor: 1, sent: 1 }, options: { background: true } }
];

/**
 * Audit Logs collection indexes
 */
const auditLogIndexes = [
  // Primary lookup indexes
  { fields: { userId: 1 }, options: { background: true } },
  { fields: { action: 1 }, options: { background: true } },
  { fields: { resource: 1 }, options: { background: true } },
  { fields: { timestamp: -1 }, options: { background: true } },
  
  // Compound indexes for audit queries
  { fields: { userId: 1, action: 1, timestamp: -1 }, options: { background: true } },
  { fields: { resource: 1, action: 1, timestamp: -1 }, options: { background: true } },
  { fields: { ipAddress: 1, timestamp: -1 }, options: { background: true } },
  
  // TTL index for automatic cleanup of old audit logs
  { fields: { timestamp: 1 }, options: { expireAfterSeconds: 7776000, background: true } }, // 90 days
  
  // Security monitoring indexes
  { fields: { 'metadata.suspicious': 1 }, options: { background: true } },
  { fields: { 'metadata.riskLevel': 1 }, options: { background: true } }
];

/**
 * Rate Limits collection indexes (for MongoDB store)
 */
const rateLimitIndexes = [
  // Primary lookup index
  { fields: { key: 1 }, options: { unique: true, background: true } },
  
  // TTL index for automatic cleanup
  { fields: { resetTime: 1 }, options: { expireAfterSeconds: 0, background: true } }
];

/**
 * Sessions collection indexes
 */
const sessionIndexes = [
  // Primary lookup index
  { fields: { _id: 1 }, options: { background: true } },
  
  // TTL index for automatic session cleanup
  { fields: { expires: 1 }, options: { expireAfterSeconds: 0, background: true } }
];

/**
 * Collection index mapping
 */
const collectionIndexes = {
  users: userIndexes,
  healthrecords: healthRecordIndexes,
  nutritionrecords: nutritionRecordIndexes,
  appointments: appointmentIndexes,
  notifications: notificationIndexes,
  auditlogs: auditLogIndexes,
  ratelimits: rateLimitIndexes,
  sessions: sessionIndexes
};

/**
 * Create indexes for a specific collection
 */
async function createCollectionIndexes(collectionName, indexes) {
  try {
    const db = mongoose.connection.db;
    const collection = db.collection(collectionName);
    
    logger.info(`Creating indexes for collection: ${collectionName}`);
    
    for (const indexConfig of indexes) {
      try {
        const result = await collection.createIndex(indexConfig.fields, indexConfig.options);
        logger.debug(`Created index: ${result} for ${collectionName}`);
      } catch (error) {
        if (error.code === 85) {
          // Index already exists with different options
          logger.warn(`Index already exists with different options for ${collectionName}:`, error.message);
        } else if (error.code === 11000) {
          // Duplicate key error - index already exists
          logger.debug(`Index already exists for ${collectionName}`);
        } else {
          logger.error(`Failed to create index for ${collectionName}:`, error);
        }
      }
    }
    
    logger.info(`Completed index creation for collection: ${collectionName}`);
  } catch (error) {
    logger.error(`Error creating indexes for collection ${collectionName}:`, error);
    throw error;
  }
}

/**
 * Create all database indexes
 */
async function createAllIndexes() {
  try {
    logger.info('Starting database index creation...');
    
    // Wait for database connection
    if (mongoose.connection.readyState !== 1) {
      logger.info('Waiting for database connection...');
      await new Promise((resolve) => {
        mongoose.connection.once('connected', resolve);
      });
    }
    
    // Create indexes for each collection
    for (const [collectionName, indexes] of Object.entries(collectionIndexes)) {
      await createCollectionIndexes(collectionName, indexes);
    }
    
    logger.info('Database index creation completed successfully');
  } catch (error) {
    logger.error('Failed to create database indexes:', error);
    throw error;
  }
}

/**
 * Drop all indexes for a collection (useful for development)
 */
async function dropCollectionIndexes(collectionName) {
  try {
    const db = mongoose.connection.db;
    const collection = db.collection(collectionName);
    
    const indexes = await collection.indexes();
    
    for (const index of indexes) {
      if (index.name !== '_id_') { // Don't drop the default _id index
        try {
          await collection.dropIndex(index.name);
          logger.info(`Dropped index: ${index.name} from ${collectionName}`);
        } catch (error) {
          logger.warn(`Failed to drop index ${index.name} from ${collectionName}:`, error.message);
        }
      }
    }
  } catch (error) {
    logger.error(`Error dropping indexes for collection ${collectionName}:`, error);
    throw error;
  }
}

/**
 * Get index statistics for performance monitoring
 */
async function getIndexStats() {
  try {
    const db = mongoose.connection.db;
    const stats = {};
    
    for (const collectionName of Object.keys(collectionIndexes)) {
      try {
        const collection = db.collection(collectionName);
        const indexes = await collection.indexes();
        const indexStats = await collection.aggregate([
          { $indexStats: {} }
        ]).toArray();
        
        stats[collectionName] = {
          indexCount: indexes.length,
          indexes: indexes.map(idx => ({
            name: idx.name,
            keys: idx.key,
            unique: idx.unique || false,
            sparse: idx.sparse || false,
            background: idx.background || false
          })),
          usage: indexStats
        };
      } catch (error) {
        logger.warn(`Failed to get stats for collection ${collectionName}:`, error.message);
        stats[collectionName] = { error: error.message };
      }
    }
    
    return stats;
  } catch (error) {
    logger.error('Error getting index statistics:', error);
    throw error;
  }
}

/**
 * Analyze slow queries and suggest index improvements
 */
async function analyzeSlowQueries() {
  try {
    const db = mongoose.connection.db;
    
    // Enable profiling for slow operations (> 100ms)
    await db.command({ profile: 2, slowms: 100 });
    
    // Get slow query data
    const profileCollection = db.collection('system.profile');
    const slowQueries = await profileCollection.find({
      ts: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // Last 24 hours
      millis: { $gte: 100 } // Queries taking more than 100ms
    }).sort({ ts: -1 }).limit(100).toArray();
    
    const analysis = {
      totalSlowQueries: slowQueries.length,
      averageExecutionTime: 0,
      slowestQueries: [],
      suggestedIndexes: []
    };
    
    if (slowQueries.length > 0) {
      analysis.averageExecutionTime = slowQueries.reduce((sum, query) => sum + query.millis, 0) / slowQueries.length;
      analysis.slowestQueries = slowQueries.slice(0, 10).map(query => ({
        namespace: query.ns,
        operation: query.op,
        executionTime: query.millis,
        command: query.command,
        timestamp: query.ts
      }));
      
      // Analyze query patterns and suggest indexes
      const queryPatterns = new Map();
      
      slowQueries.forEach(query => {
        if (query.command && query.command.find) {
          const collection = query.ns.split('.')[1];
          const filter = query.command.find;
          const sort = query.command.sort;
          
          const pattern = {
            collection,
            filter: Object.keys(filter || {}),
            sort: Object.keys(sort || {})
          };
          
          const key = JSON.stringify(pattern);
          queryPatterns.set(key, (queryPatterns.get(key) || 0) + 1);
        }
      });
      
      // Generate index suggestions based on common patterns
      for (const [pattern, count] of queryPatterns.entries()) {
        if (count >= 3) { // Suggest indexes for patterns that appear 3+ times
          const parsedPattern = JSON.parse(pattern);
          analysis.suggestedIndexes.push({
            collection: parsedPattern.collection,
            suggestedIndex: [...parsedPattern.filter, ...parsedPattern.sort],
            frequency: count,
            reason: 'Frequent slow query pattern detected'
          });
        }
      }
    }
    
    return analysis;
  } catch (error) {
    logger.error('Error analyzing slow queries:', error);
    throw error;
  }
}

module.exports = {
  collectionIndexes,
  createAllIndexes,
  createCollectionIndexes,
  dropCollectionIndexes,
  getIndexStats,
  analyzeSlowQueries
};