// Redis cache configuration and utilities
// Implements caching strategies for improved performance

const redis = require('redis');
const logger = require('../utils/logger');

// Cache configuration
const CACHE_CONFIG = {
  // Redis connection settings
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD,
    db: process.env.REDIS_DB || 0,
    retryDelayOnFailover: 100,
    maxRetriesPerRequest: 3,
    lazyConnect: true,
    keepAlive: 30000,
    connectTimeout: 10000,
    commandTimeout: 5000
  },
  
  // Cache TTL settings (in seconds)
  ttl: {
    short: 300,      // 5 minutes
    medium: 1800,    // 30 minutes
    long: 3600,      // 1 hour
    veryLong: 86400, // 24 hours
    session: 7200    // 2 hours
  },
  
  // Cache key prefixes
  prefixes: {
    user: 'user:',
    patient: 'patient:',
    healthRecord: 'health_record:',
    medication: 'medication:',
    appointment: 'appointment:',
    session: 'session:',
    rateLimit: 'rate_limit:',
    analytics: 'analytics:',
    search: 'search:'
  }
};

// Redis client instance
let redisClient = null;

// Initialize Redis connection
const initializeCache = async () => {
  try {
    redisClient = redis.createClient(CACHE_CONFIG.redis);
    
    redisClient.on('connect', () => {
      logger.info('Redis client connected');
    });
    
    redisClient.on('ready', () => {
      logger.info('Redis client ready');
    });
    
    redisClient.on('error', (err) => {
      logger.error('Redis client error:', err);
    });
    
    redisClient.on('end', () => {
      logger.info('Redis client disconnected');
    });
    
    await redisClient.connect();
    
    // Test connection
    await redisClient.ping();
    logger.info('Redis cache initialized successfully');
    
    return redisClient;
  } catch (error) {
    logger.error('Failed to initialize Redis cache:', error);
    throw error;
  }
};

// Cache utility class
class CacheManager {
  constructor() {
    this.client = redisClient;
  }
  
  // Generate cache key with prefix
  generateKey(prefix, identifier) {
    return `${prefix}${identifier}`;
  }
  
  // Set cache value with TTL
  async set(key, value, ttl = CACHE_CONFIG.ttl.medium) {
    try {
      const serializedValue = JSON.stringify(value);
      await this.client.setEx(key, ttl, serializedValue);
      logger.debug(`Cache set: ${key} (TTL: ${ttl}s)`);
      return true;
    } catch (error) {
      logger.error(`Cache set error for key ${key}:`, error);
      return false;
    }
  }
  
  // Get cache value
  async get(key) {
    try {
      const value = await this.client.get(key);
      if (value) {
        logger.debug(`Cache hit: ${key}`);
        return JSON.parse(value);
      }
      logger.debug(`Cache miss: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Cache get error for key ${key}:`, error);
      return null;
    }
  }
  
  // Delete cache value
  async del(key) {
    try {
      const result = await this.client.del(key);
      logger.debug(`Cache deleted: ${key}`);
      return result;
    } catch (error) {
      logger.error(`Cache delete error for key ${key}:`, error);
      return 0;
    }
  }
  
  // Delete multiple cache values
  async delPattern(pattern) {
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        const result = await this.client.del(keys);
        logger.debug(`Cache pattern deleted: ${pattern} (${keys.length} keys)`);
        return result;
      }
      return 0;
    } catch (error) {
      logger.error(`Cache pattern delete error for pattern ${pattern}:`, error);
      return 0;
    }
  }
  
  // Check if key exists
  async exists(key) {
    try {
      return await this.client.exists(key);
    } catch (error) {
      logger.error(`Cache exists error for key ${key}:`, error);
      return false;
    }
  }
  
  // Set cache with hash
  async hSet(key, field, value, ttl = CACHE_CONFIG.ttl.medium) {
    try {
      const serializedValue = JSON.stringify(value);
      await this.client.hSet(key, field, serializedValue);
      await this.client.expire(key, ttl);
      logger.debug(`Cache hash set: ${key}.${field} (TTL: ${ttl}s)`);
      return true;
    } catch (error) {
      logger.error(`Cache hash set error for key ${key}.${field}:`, error);
      return false;
    }
  }
  
  // Get cache hash value
  async hGet(key, field) {
    try {
      const value = await this.client.hGet(key, field);
      if (value) {
        logger.debug(`Cache hash hit: ${key}.${field}`);
        return JSON.parse(value);
      }
      logger.debug(`Cache hash miss: ${key}.${field}`);
      return null;
    } catch (error) {
      logger.error(`Cache hash get error for key ${key}.${field}:`, error);
      return null;
    }
  }
  
  // Get all hash fields
  async hGetAll(key) {
    try {
      const hash = await this.client.hGetAll(key);
      const result = {};
      for (const [field, value] of Object.entries(hash)) {
        result[field] = JSON.parse(value);
      }
      logger.debug(`Cache hash get all: ${key}`);
      return result;
    } catch (error) {
      logger.error(`Cache hash get all error for key ${key}:`, error);
      return {};
    }
  }
  
  // Increment counter
  async incr(key, ttl = CACHE_CONFIG.ttl.medium) {
    try {
      const result = await this.client.incr(key);
      if (result === 1) {
        await this.client.expire(key, ttl);
      }
      return result;
    } catch (error) {
      logger.error(`Cache increment error for key ${key}:`, error);
      return 0;
    }
  }
  
  // Get cache statistics
  async getStats() {
    try {
      const info = await this.client.info('memory');
      const keyspace = await this.client.info('keyspace');
      
      return {
        memory: info,
        keyspace: keyspace,
        connected: this.client.isReady
      };
    } catch (error) {
      logger.error('Cache stats error:', error);
      return null;
    }
  }
  
  // Flush all cache
  async flushAll() {
    try {
      await this.client.flushAll();
      logger.info('Cache flushed');
      return true;
    } catch (error) {
      logger.error('Cache flush error:', error);
      return false;
    }
  }
}

// Cache middleware for Express
const cacheMiddleware = (ttl = CACHE_CONFIG.ttl.medium, keyGenerator = null) => {
  return async (req, res, next) => {
    try {
      // Skip caching for non-GET requests
      if (req.method !== 'GET') {
        return next();
      }
      
      // Generate cache key
      const cacheKey = keyGenerator 
        ? keyGenerator(req) 
        : `${req.originalUrl}_${req.user?.id || 'anonymous'}`;
      
      // Try to get from cache
      const cachedData = await cache.get(cacheKey);
      if (cachedData) {
        res.set('X-Cache', 'HIT');
        return res.json(cachedData);
      }
      
      // Store original res.json
      const originalJson = res.json;
      
      // Override res.json to cache response
      res.json = function(data) {
        // Cache successful responses only
        if (res.statusCode >= 200 && res.statusCode < 300) {
          cache.set(cacheKey, data, ttl).catch(err => {
            logger.error('Cache middleware set error:', err);
          });
        }
        
        res.set('X-Cache', 'MISS');
        return originalJson.call(this, data);
      };
      
      next();
    } catch (error) {
      logger.error('Cache middleware error:', error);
      next();
    }
  };
};

// Cache invalidation utilities
const invalidateCache = {
  // Invalidate user-related cache
  user: async (userId) => {
    const patterns = [
      `${CACHE_CONFIG.prefixes.user}${userId}*`,
      `${CACHE_CONFIG.prefixes.session}*${userId}*`
    ];
    
    for (const pattern of patterns) {
      await cache.delPattern(pattern);
    }
  },
  
  // Invalidate patient-related cache
  patient: async (patientId) => {
    const patterns = [
      `${CACHE_CONFIG.prefixes.patient}${patientId}*`,
      `${CACHE_CONFIG.prefixes.healthRecord}*${patientId}*`,
      `${CACHE_CONFIG.prefixes.appointment}*${patientId}*`
    ];
    
    for (const pattern of patterns) {
      await cache.delPattern(pattern);
    }
  },
  
  // Invalidate search cache
  search: async () => {
    await cache.delPattern(`${CACHE_CONFIG.prefixes.search}*`);
  },
  
  // Invalidate analytics cache
  analytics: async () => {
    await cache.delPattern(`${CACHE_CONFIG.prefixes.analytics}*`);
  }
};

// Create cache instance
const cache = new CacheManager();

// Graceful shutdown
const closeCache = async () => {
  try {
    if (redisClient && redisClient.isReady) {
      await redisClient.quit();
      logger.info('Redis cache connection closed');
    }
  } catch (error) {
    logger.error('Error closing Redis cache:', error);
  }
};

module.exports = {
  initializeCache,
  cache,
  cacheMiddleware,
  invalidateCache,
  closeCache,
  CACHE_CONFIG
};