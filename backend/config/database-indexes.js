// Database indexing configuration for MongoDB
// Optimizes query performance with strategic indexes

const mongoose = require('mongoose');
const logger = require('../utils/logger');

// Index definitions for each collection
const INDEX_DEFINITIONS = {
  // User collection indexes
  users: [
    // Unique indexes
    { fields: { email: 1 }, options: { unique: true, background: true } },
    { fields: { employeeId: 1 }, options: { unique: true, sparse: true, background: true } },
    
    // Query optimization indexes
    { fields: { role: 1, isActive: 1 }, options: { background: true } },
    { fields: { department: 1, role: 1 }, options: { background: true } },
    { fields: { createdAt: -1 }, options: { background: true } },
    { fields: { lastLogin: -1 }, options: { background: true } },
    
    // Text search index
    { fields: { firstName: 'text', lastName: 'text', email: 'text' }, options: { background: true } },
    
    // Compound indexes for common queries
    { fields: { isActive: 1, role: 1, createdAt: -1 }, options: { background: true } },
    { fields: { department: 1, isActive: 1, lastLogin: -1 }, options: { background: true } }
  ],
  
  // Patient collection indexes
  patients: [
    // Unique indexes
    { fields: { patientId: 1 }, options: { unique: true, background: true } },
    { fields: { email: 1 }, options: { unique: true, sparse: true, background: true } },
    { fields: { phoneNumber: 1 }, options: { unique: true, sparse: true, background: true } },
    
    // Query optimization indexes
    { fields: { firstName: 1, lastName: 1 }, options: { background: true } },
    { fields: { dateOfBirth: 1 }, options: { background: true } },
    { fields: { gender: 1 }, options: { background: true } },
    { fields: { bloodType: 1 }, options: { background: true } },
    { fields: { isActive: 1 }, options: { background: true } },
    { fields: { createdAt: -1 }, options: { background: true } },
    { fields: { updatedAt: -1 }, options: { background: true } },
    
    // Geographic indexes
    { fields: { 'address.location': '2dsphere' }, options: { background: true } },
    { fields: { 'address.city': 1, 'address.state': 1 }, options: { background: true } },
    
    // Text search index
    { 
      fields: { 
        firstName: 'text', 
        lastName: 'text', 
        email: 'text', 
        phoneNumber: 'text',
        patientId: 'text'
      }, 
      options: { background: true } 
    },
    
    // Compound indexes for common queries
    { fields: { isActive: 1, createdAt: -1 }, options: { background: true } },
    { fields: { gender: 1, bloodType: 1, isActive: 1 }, options: { background: true } },
    { fields: { 'address.city': 1, 'address.state': 1, isActive: 1 }, options: { background: true } },
    
    // Medical condition indexes
    { fields: { 'medicalInfo.allergies': 1 }, options: { background: true } },
    { fields: { 'medicalInfo.chronicConditions': 1 }, options: { background: true } }
  ],
  
  // Health records collection indexes
  healthrecords: [
    // Foreign key indexes
    { fields: { patientId: 1 }, options: { background: true } },
    { fields: { doctorId: 1 }, options: { background: true } },
    { fields: { facilityId: 1 }, options: { background: true } },
    
    // Query optimization indexes
    { fields: { recordType: 1 }, options: { background: true } },
    { fields: { status: 1 }, options: { background: true } },
    { fields: { createdAt: -1 }, options: { background: true } },
    { fields: { updatedAt: -1 }, options: { background: true } },
    { fields: { visitDate: -1 }, options: { background: true } },
    
    // Text search index
    { 
      fields: { 
        chiefComplaint: 'text', 
        diagnosis: 'text', 
        treatmentPlan: 'text',
        notes: 'text'
      }, 
      options: { background: true } 
    },
    
    // Compound indexes for common queries
    { fields: { patientId: 1, createdAt: -1 }, options: { background: true } },
    { fields: { patientId: 1, recordType: 1, createdAt: -1 }, options: { background: true } },
    { fields: { doctorId: 1, visitDate: -1 }, options: { background: true } },
    { fields: { patientId: 1, status: 1, visitDate: -1 }, options: { background: true } },
    { fields: { recordType: 1, status: 1, createdAt: -1 }, options: { background: true } },
    
    // Medical data indexes
    { fields: { 'vitalSigns.bloodPressure.systolic': 1 }, options: { background: true } },
    { fields: { 'vitalSigns.heartRate': 1 }, options: { background: true } },
    { fields: { 'vitalSigns.temperature': 1 }, options: { background: true } },
    
    // ICD-10 and medication indexes
    { fields: { 'icd10Codes.code': 1 }, options: { background: true } },
    { fields: { 'medications.name': 1 }, options: { background: true } }
  ],
  
  // Appointments collection indexes
  appointments: [
    // Foreign key indexes
    { fields: { patientId: 1 }, options: { background: true } },
    { fields: { doctorId: 1 }, options: { background: true } },
    { fields: { facilityId: 1 }, options: { background: true } },
    
    // Query optimization indexes
    { fields: { status: 1 }, options: { background: true } },
    { fields: { appointmentType: 1 }, options: { background: true } },
    { fields: { scheduledDate: 1 }, options: { background: true } },
    { fields: { createdAt: -1 }, options: { background: true } },
    
    // Compound indexes for common queries
    { fields: { doctorId: 1, scheduledDate: 1 }, options: { background: true } },
    { fields: { patientId: 1, scheduledDate: -1 }, options: { background: true } },
    { fields: { status: 1, scheduledDate: 1 }, options: { background: true } },
    { fields: { doctorId: 1, status: 1, scheduledDate: 1 }, options: { background: true } },
    { fields: { facilityId: 1, scheduledDate: 1, status: 1 }, options: { background: true } },
    
    // Time-based indexes for scheduling
    { fields: { scheduledDate: 1, duration: 1 }, options: { background: true } },
    { fields: { 'timeSlot.start': 1, 'timeSlot.end': 1 }, options: { background: true } }
  ],
  
  // Medications collection indexes
  medications: [
    // Foreign key indexes
    { fields: { patientId: 1 }, options: { background: true } },
    { fields: { prescribedBy: 1 }, options: { background: true } },
    { fields: { healthRecordId: 1 }, options: { background: true } },
    
    // Query optimization indexes
    { fields: { medicationName: 1 }, options: { background: true } },
    { fields: { status: 1 }, options: { background: true } },
    { fields: { isActive: 1 }, options: { background: true } },
    { fields: { startDate: 1 }, options: { background: true } },
    { fields: { endDate: 1 }, options: { background: true } },
    { fields: { createdAt: -1 }, options: { background: true } },
    
    // Text search index
    { 
      fields: { 
        medicationName: 'text', 
        genericName: 'text', 
        instructions: 'text'
      }, 
      options: { background: true } 
    },
    
    // Compound indexes for common queries
    { fields: { patientId: 1, isActive: 1, startDate: -1 }, options: { background: true } },
    { fields: { patientId: 1, status: 1, createdAt: -1 }, options: { background: true } },
    { fields: { prescribedBy: 1, createdAt: -1 }, options: { background: true } },
    { fields: { medicationName: 1, isActive: 1 }, options: { background: true } },
    
    // Expiration and refill indexes
    { fields: { endDate: 1, isActive: 1 }, options: { background: true } },
    { fields: { 'refills.remaining': 1, isActive: 1 }, options: { background: true } }
  ],
  
  // Audit logs collection indexes
  auditlogs: [
    // Query optimization indexes
    { fields: { userId: 1 }, options: { background: true } },
    { fields: { action: 1 }, options: { background: true } },
    { fields: { resource: 1 }, options: { background: true } },
    { fields: { resourceId: 1 }, options: { background: true } },
    { fields: { timestamp: -1 }, options: { background: true } },
    { fields: { ipAddress: 1 }, options: { background: true } },
    { fields: { userAgent: 1 }, options: { background: true } },
    
    // Compound indexes for common queries
    { fields: { userId: 1, timestamp: -1 }, options: { background: true } },
    { fields: { resource: 1, action: 1, timestamp: -1 }, options: { background: true } },
    { fields: { resourceId: 1, timestamp: -1 }, options: { background: true } },
    { fields: { action: 1, timestamp: -1 }, options: { background: true } },
    
    // Security and monitoring indexes
    { fields: { ipAddress: 1, timestamp: -1 }, options: { background: true } },
    { fields: { 'metadata.severity': 1, timestamp: -1 }, options: { background: true } },
    
    // TTL index for log retention (30 days)
    { fields: { timestamp: 1 }, options: { expireAfterSeconds: 2592000, background: true } }
  ],
  
  // Sessions collection indexes
  sessions: [
    // Primary lookup indexes
    { fields: { sessionId: 1 }, options: { unique: true, background: true } },
    { fields: { userId: 1 }, options: { background: true } },
    
    // Query optimization indexes
    { fields: { isActive: 1 }, options: { background: true } },
    { fields: { createdAt: -1 }, options: { background: true } },
    { fields: { lastAccessed: -1 }, options: { background: true } },
    { fields: { expiresAt: 1 }, options: { background: true } },
    
    // Compound indexes
    { fields: { userId: 1, isActive: 1, lastAccessed: -1 }, options: { background: true } },
    { fields: { isActive: 1, expiresAt: 1 }, options: { background: true } },
    
    // TTL index for automatic session cleanup
    { fields: { expiresAt: 1 }, options: { expireAfterSeconds: 0, background: true } }
  ],
  
  // Notifications collection indexes
  notifications: [
    // Foreign key indexes
    { fields: { userId: 1 }, options: { background: true } },
    { fields: { senderId: 1 }, options: { background: true } },
    
    // Query optimization indexes
    { fields: { type: 1 }, options: { background: true } },
    { fields: { priority: 1 }, options: { background: true } },
    { fields: { isRead: 1 }, options: { background: true } },
    { fields: { createdAt: -1 }, options: { background: true } },
    
    // Compound indexes for common queries
    { fields: { userId: 1, isRead: 1, createdAt: -1 }, options: { background: true } },
    { fields: { userId: 1, type: 1, createdAt: -1 }, options: { background: true } },
    { fields: { priority: 1, isRead: 1, createdAt: -1 }, options: { background: true } },
    
    // TTL index for notification cleanup (90 days)
    { fields: { createdAt: 1 }, options: { expireAfterSeconds: 7776000, background: true } }
  ]
};

// Performance monitoring indexes
const PERFORMANCE_INDEXES = {
  // Slow query analysis
  slowQueries: [
    { fields: { timestamp: -1 }, options: { background: true } },
    { fields: { duration: -1 }, options: { background: true } },
    { fields: { collection: 1, operation: 1 }, options: { background: true } }
  ],
  
  // Query statistics
  queryStats: [
    { fields: { collection: 1, operation: 1, timestamp: -1 }, options: { background: true } },
    { fields: { avgDuration: -1 }, options: { background: true } }
  ]
};

// Index creation utility
class IndexManager {
  constructor() {
    this.db = mongoose.connection.db;
  }
  
  // Create all indexes
  async createAllIndexes() {
    try {
      logger.info('Starting database index creation...');
      
      const collections = Object.keys(INDEX_DEFINITIONS);
      const results = [];
      
      for (const collectionName of collections) {
        const result = await this.createCollectionIndexes(collectionName);
        results.push({ collection: collectionName, ...result });
      }
      
      logger.info('Database index creation completed', { results });
      return results;
    } catch (error) {
      logger.error('Error creating database indexes:', error);
      throw error;
    }
  }
  
  // Create indexes for a specific collection
  async createCollectionIndexes(collectionName) {
    try {
      const collection = this.db.collection(collectionName);
      const indexes = INDEX_DEFINITIONS[collectionName] || [];
      
      let created = 0;
      let skipped = 0;
      const errors = [];
      
      for (const indexDef of indexes) {
        try {
          await collection.createIndex(indexDef.fields, indexDef.options);
          created++;
          logger.debug(`Index created for ${collectionName}:`, indexDef.fields);
        } catch (error) {
          if (error.code === 85) { // Index already exists
            skipped++;
            logger.debug(`Index already exists for ${collectionName}:`, indexDef.fields);
          } else {
            errors.push({ index: indexDef.fields, error: error.message });
            logger.error(`Error creating index for ${collectionName}:`, error);
          }
        }
      }
      
      return { created, skipped, errors, total: indexes.length };
    } catch (error) {
      logger.error(`Error creating indexes for collection ${collectionName}:`, error);
      throw error;
    }
  }
  
  // List all indexes for a collection
  async listIndexes(collectionName) {
    try {
      const collection = this.db.collection(collectionName);
      const indexes = await collection.listIndexes().toArray();
      return indexes;
    } catch (error) {
      logger.error(`Error listing indexes for ${collectionName}:`, error);
      throw error;
    }
  }
  
  // Drop an index
  async dropIndex(collectionName, indexName) {
    try {
      const collection = this.db.collection(collectionName);
      await collection.dropIndex(indexName);
      logger.info(`Index dropped: ${collectionName}.${indexName}`);
      return true;
    } catch (error) {
      logger.error(`Error dropping index ${indexName} from ${collectionName}:`, error);
      throw error;
    }
  }
  
  // Get index statistics
  async getIndexStats(collectionName) {
    try {
      const collection = this.db.collection(collectionName);
      const stats = await collection.aggregate([
        { $indexStats: {} }
      ]).toArray();
      
      return stats;
    } catch (error) {
      logger.error(`Error getting index stats for ${collectionName}:`, error);
      throw error;
    }
  }
  
  // Analyze query performance
  async analyzeQuery(collectionName, query, options = {}) {
    try {
      const collection = this.db.collection(collectionName);
      const explanation = await collection.find(query, options).explain('executionStats');
      
      return {
        executionTimeMillis: explanation.executionStats.executionTimeMillis,
        totalDocsExamined: explanation.executionStats.totalDocsExamined,
        totalDocsReturned: explanation.executionStats.totalDocsReturned,
        indexesUsed: explanation.executionStats.executionStages?.indexName || 'COLLSCAN',
        isEfficient: explanation.executionStats.totalDocsExamined <= explanation.executionStats.totalDocsReturned * 2
      };
    } catch (error) {
      logger.error(`Error analyzing query for ${collectionName}:`, error);
      throw error;
    }
  }
  
  // Monitor slow queries
  async getSlowQueries(threshold = 100) {
    try {
      // This would typically integrate with MongoDB's profiler
      // For now, return a placeholder structure
      return {
        threshold,
        queries: [],
        recommendations: []
      };
    } catch (error) {
      logger.error('Error getting slow queries:', error);
      throw error;
    }
  }
  
  // Optimize collection
  async optimizeCollection(collectionName) {
    try {
      const collection = this.db.collection(collectionName);
      
      // Get collection stats
      const stats = await collection.stats();
      
      // Analyze index usage
      const indexStats = await this.getIndexStats(collectionName);
      
      // Provide optimization recommendations
      const recommendations = [];
      
      // Check for unused indexes
      const unusedIndexes = indexStats.filter(stat => stat.accesses.ops === 0);
      if (unusedIndexes.length > 0) {
        recommendations.push({
          type: 'unused_indexes',
          message: `Found ${unusedIndexes.length} unused indexes`,
          indexes: unusedIndexes.map(idx => idx.name)
        });
      }
      
      // Check collection size vs index size
      const indexSizeRatio = stats.totalIndexSize / stats.size;
      if (indexSizeRatio > 0.5) {
        recommendations.push({
          type: 'index_overhead',
          message: 'Index size is more than 50% of collection size',
          ratio: indexSizeRatio
        });
      }
      
      return {
        collectionStats: stats,
        indexStats,
        recommendations
      };
    } catch (error) {
      logger.error(`Error optimizing collection ${collectionName}:`, error);
      throw error;
    }
  }
}

// Initialize index manager
const indexManager = new IndexManager();

// Auto-create indexes on startup
const initializeIndexes = async () => {
  try {
    // Wait for database connection
    if (mongoose.connection.readyState !== 1) {
      await new Promise((resolve) => {
        mongoose.connection.once('connected', resolve);
      });
    }
    
    await indexManager.createAllIndexes();
    logger.info('Database indexes initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize database indexes:', error);
    throw error;
  }
};

module.exports = {
  INDEX_DEFINITIONS,
  PERFORMANCE_INDEXES,
  IndexManager,
  indexManager,
  initializeIndexes
};