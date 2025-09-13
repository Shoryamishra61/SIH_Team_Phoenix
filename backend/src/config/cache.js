const Redis = require('ioredis');
const NodeCache = require('node-cache');
const logger = require('../utils/logger');

/**
 * Advanced multi-tier caching system with Redis and in-memory cache
 * Implements cache-aside pattern with TTL management, cache tags, and performance optimizations
 */
class CacheManager {
  constructor() {
    this.redisClient = null;
    this.memoryCache = new NodeCache({
      stdTTL: 300, // 5 minutes default TTL
      checkperiod: 60, // Check for expired keys every minute
      useClones: false, // Better performance, but be careful with object mutations
      maxKeys: 10000 // Limit memory usage
    });
    
    this.isRedisConnected = false;
    this.cacheStats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
      errors: 0
    };
    
    // Performance monitoring
    this.performanceMetrics = {
      avgGetTime: 0,
      avgSetTime: 0,
      totalOperations: 0
    };
    
    this.initializeRedis();
  }

  async initializeRedis() {
    try {
      // Use Redis mock for tests
      if (process.env.NODE_ENV === 'test') {
        const RedisMock = require('ioredis-mock');
        this.redisClient = new RedisMock();
        this.isRedisConnected = true;
        logger.info('Using Redis mock for testing');
        return;
      }

      // Skip Redis connection for development if not available
      if (!process.env.REDIS_HOST && process.env.NODE_ENV === 'development') {
        logger.info('Redis not configured for development - using memory cache only');
        this.isRedisConnected = false;
        return;
      }
      
      const redisConfig = {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD,
        db: process.env.REDIS_DB || 0,
        retryDelayOnFailover: 100,
        enableReadyCheck: false,
        maxRetriesPerRequest: 1,
        lazyConnect: true,
        connectTimeout: 5000,
        commandTimeout: 3000,
        keyPrefix: process.env.REDIS_KEY_PREFIX || 'sih:',
      };

      this.redisClient = new Redis(redisConfig);

      this.redisClient.on('connect', () => {
        logger.info('Redis client connected successfully');
        this.isRedisConnected = true;
      });

      this.redisClient.on('error', (err) => {
        logger.warn('Redis client error - falling back to memory cache:', err.message);
        this.isRedisConnected = false;
      });

      this.redisClient.on('end', () => {
        logger.warn('Redis client disconnected - using memory cache');
        this.isRedisConnected = false;
      });

      // Try to connect with timeout
      const connectPromise = this.redisClient.connect();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Redis connection timeout')), 3000)
      );
      
      await Promise.race([connectPromise, timeoutPromise]);
    } catch (error) {
      logger.warn('Redis not available - using memory cache only:', error.message);
      this.isRedisConnected = false;
    }
  }

  /**
   * Get value from cache (Redis first, then memory cache)
   */
  async get(key, options = {}) {
    const startTime = Date.now();
    
    try {
      const { useMemoryOnly = false, deserialize = true } = options;
      
      // Try Redis first if connected and not memory-only
      if (this.isRedisConnected && !useMemoryOnly) {
        const redisValue = await this.redisClient.get(key);
        if (redisValue !== null) {
          this.cacheStats.hits++;
          this._updatePerformanceMetrics('get', startTime);
          logger.debug(`Cache HIT (Redis): ${key}`);
          return deserialize ? JSON.parse(redisValue) : redisValue;
        }
      }

      // Fallback to memory cache
      const memoryValue = this.memoryCache.get(key);
      if (memoryValue !== undefined) {
        this.cacheStats.hits++;
        this._updatePerformanceMetrics('get', startTime);
        logger.debug(`Cache HIT (Memory): ${key}`);
        return memoryValue;
      }

      this.cacheStats.misses++;
      this._updatePerformanceMetrics('get', startTime);
      logger.debug(`Cache MISS: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Cache get error for key ${key}:`, error);
      this.cacheStats.errors++;
      this.cacheStats.misses++;
      this._updatePerformanceMetrics('get', startTime);
      return null;
    }
  }

  /**
   * Set value in cache (both Redis and memory)
   */
  async set(key, value, ttl = 300, options = {}) {
    const startTime = Date.now();
    
    try {
      const { 
        useMemoryOnly = false, 
        useRedisOnly = false,
        tags = [],
        serialize = true
      } = options;
      
      const serializedValue = serialize ? JSON.stringify(value) : value;

      // Set in Redis if connected and not memory-only
      if (this.isRedisConnected && !useMemoryOnly) {
        if (ttl > 0) {
          await this.redisClient.setex(key, ttl, serializedValue);
        } else {
          await this.redisClient.set(key, serializedValue);
        }
        
        // Add tags for cache invalidation
        if (tags.length > 0) {
          const pipeline = this.redisClient.pipeline();
          for (const tag of tags) {
            pipeline.sadd(`tag:${tag}`, key);
            if (ttl > 0) {
              pipeline.expire(`tag:${tag}`, ttl);
            }
          }
          await pipeline.exec();
        }
        
        logger.debug(`Cache SET (Redis): ${key}, TTL: ${ttl}`);
      }

      // Set in memory cache if not Redis-only
      if (!useRedisOnly) {
        this.memoryCache.set(key, value, ttl);
        logger.debug(`Cache SET (Memory): ${key}, TTL: ${ttl}`);
      }
      
      this.cacheStats.sets++;
      this._updatePerformanceMetrics('set', startTime);
      return true;
    } catch (error) {
      logger.error(`Cache set error for key ${key}:`, error);
      this.cacheStats.errors++;
      this._updatePerformanceMetrics('set', startTime);
      return false;
    }
  }

  /**
   * Delete key from cache
   */
  async del(key) {
    try {
      if (this.isRedisConnected) {
        await this.redisClient.del(key);
      }
      
      this.memoryCache.del(key);
      this.cacheStats.deletes++;
      return true;
    } catch (error) {
      logger.error('Cache delete error:', error);
      return false;
    }
  }

  /**
   * Delete keys matching pattern
   */
  async delPattern(pattern) {
    try {
      if (this.isRedisConnected) {
        const keys = await this.redisClient.keys(pattern);
        if (keys.length > 0) {
          await this.redisClient.del(keys);
        }
      }

      // For memory cache, get all keys and filter
      const memoryKeys = this.memoryCache.keys();
      const matchingKeys = memoryKeys.filter(key => 
        new RegExp(pattern.replace(/\*/g, '.*')).test(key)
      );
      
      matchingKeys.forEach(key => this.memoryCache.del(key));
      
      this.cacheStats.deletes += matchingKeys.length;
      return true;
    } catch (error) {
      logger.error('Cache pattern delete error:', error);
      return false;
    }
  }

  /**
   * Check if key exists in cache
   */
  async exists(key) {
    try {
      if (this.isRedisConnected) {
        const exists = await this.redisClient.exists(key);
        if (exists) return true;
      }
      
      return this.memoryCache.has(key);
    } catch (error) {
      logger.error('Cache exists error:', error);
      return false;
    }
  }

  /**
   * Update performance metrics
   */
  _updatePerformanceMetrics(operation, startTime) {
    const duration = Date.now() - startTime;
    this.performanceMetrics.totalOperations++;
    
    if (operation === 'get') {
      this.performanceMetrics.avgGetTime = 
        (this.performanceMetrics.avgGetTime + duration) / 2;
    } else if (operation === 'set') {
      this.performanceMetrics.avgSetTime = 
        (this.performanceMetrics.avgSetTime + duration) / 2;
    }
  }

  /**
   * Invalidate cache by tags
   */
  async invalidateByTag(tag) {
    try {
      if (!this.isRedisConnected) {
        logger.warn('Cannot invalidate by tag: Redis not connected');
        return false;
      }

      const keys = await this.redisClient.smembers(`tag:${tag}`);
      if (keys.length > 0) {
        // Delete all keys with this tag
        await this.redisClient.del(...keys);
        // Delete the tag set itself
        await this.redisClient.del(`tag:${tag}`);
        
        // Also remove from memory cache
        for (const key of keys) {
          this.memoryCache.del(key);
        }
        
        logger.info(`Invalidated ${keys.length} cache entries with tag: ${tag}`);
      }
      
      return true;
    } catch (error) {
      logger.error(`Cache invalidation error for tag ${tag}:`, error);
      this.cacheStats.errors++;
      return false;
    }
  }

  /**
   * Get or set pattern (cache-aside)
   */
  async getOrSet(key, fetchFunction, ttl = 300, options = {}) {
    try {
      // Try to get from cache first
      let value = await this.get(key, options);
      
      if (value === null) {
        // Cache miss - fetch data
        logger.debug(`Cache miss for ${key}, fetching data...`);
        value = await fetchFunction();
        
        if (value !== null && value !== undefined) {
          // Store in cache
          await this.set(key, value, ttl, options);
        }
      }
      
      return value;
    } catch (error) {
      logger.error(`Cache getOrSet error for key ${key}:`, error);
      this.cacheStats.errors++;
      
      // Fallback to direct fetch
      try {
        return await fetchFunction();
      } catch (fetchError) {
        logger.error(`Fallback fetch error for key ${key}:`, fetchError);
        throw fetchError;
      }
    }
  }

  /**
   * Increment counter in cache
   */
  async increment(key, amount = 1, ttl = 3600) {
    try {
      if (this.isRedisConnected) {
        const result = await this.redisClient.incrby(key, amount);
        if (ttl > 0) {
          await this.redisClient.expire(key, ttl);
        }
        return result;
      } else {
        // Fallback to memory cache
        const current = this.memoryCache.get(key) || 0;
        const newValue = current + amount;
        this.memoryCache.set(key, newValue, ttl);
        return newValue;
      }
    } catch (error) {
      logger.error(`Cache increment error for key ${key}:`, error);
      this.cacheStats.errors++;
      return null;
    }
  }

  /**
   * Get multiple keys at once
   */
  async mget(keys) {
    try {
      const results = {};
      
      if (this.isRedisConnected) {
        const values = await this.redisClient.mget(...keys);
        keys.forEach((key, index) => {
          results[key] = values[index] ? JSON.parse(values[index]) : null;
        });
      } else {
        keys.forEach(key => {
          results[key] = this.memoryCache.get(key) || null;
        });
      }
      
      return results;
    } catch (error) {
      logger.error('Cache mget error:', error);
      this.cacheStats.errors++;
      return {};
    }
  }

  /**
   * Set multiple keys at once
   */
  async mset(keyValuePairs, ttl = 300) {
    try {
      if (this.isRedisConnected) {
        const pipeline = this.redisClient.pipeline();
        
        Object.entries(keyValuePairs).forEach(([key, value]) => {
          const serializedValue = JSON.stringify(value);
          if (ttl > 0) {
            pipeline.setex(key, ttl, serializedValue);
          } else {
            pipeline.set(key, serializedValue);
          }
        });
        
        await pipeline.exec();
      }
      
      // Also set in memory cache
      Object.entries(keyValuePairs).forEach(([key, value]) => {
        this.memoryCache.set(key, value, ttl);
      });
      
      return true;
    } catch (error) {
      logger.error('Cache mset error:', error);
      this.cacheStats.errors++;
      return false;
    }
  }

  /**
   * Health check for cache system
   */
  async healthCheck() {
    const health = {
      redis: { status: 'down', latency: null },
      memory: { status: 'up', keys: 0 }
    };

    try {
      // Test Redis
      if (this.isRedisConnected) {
        const start = Date.now();
        await this.redisClient.ping();
        health.redis.status = 'up';
        health.redis.latency = Date.now() - start;
      }
    } catch (error) {
      logger.error('Redis health check failed:', error);
    }

    try {
      // Test memory cache
      const testKey = 'health_check_' + Date.now();
      this.memoryCache.set(testKey, 'test', 1);
      const value = this.memoryCache.get(testKey);
      this.memoryCache.del(testKey);
      
      if (value === 'test') {
        health.memory.status = 'up';
        health.memory.keys = this.memoryCache.keys().length;
      } else {
        health.memory.status = 'down';
      }
    } catch (error) {
      logger.error('Memory cache health check failed:', error);
      health.memory.status = 'down';
    }

    return health;
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const hitRate = this.cacheStats.hits / (this.cacheStats.hits + this.cacheStats.misses) || 0;
    
    return {
      ...this.cacheStats,
      hitRate: Math.round(hitRate * 100) / 100,
      redisConnected: this.isRedisConnected,
      memoryKeys: this.memoryCache.keys().length,
      memoryStats: this.memoryCache.getStats(),
      performance: this.performanceMetrics
    };
  }

  /**
   * Clear all cache
   */
  async clear() {
    try {
      if (this.isRedisConnected) {
        await this.redisClient.flushDb();
      }
      
      this.memoryCache.flushAll();
      
      // Reset stats
      this.cacheStats = {
        hits: 0,
        misses: 0,
        sets: 0,
        deletes: 0
      };
      
      return true;
    } catch (error) {
      logger.error('Cache clear error:', error);
      return false;
    }
  }

  /**
   * Graceful shutdown
   */
  async disconnect() {
    try {
      if (this.redisClient && this.isRedisConnected) {
        await this.redisClient.quit();
      }
      
      this.memoryCache.close();
      logger.info('Cache manager disconnected');
    } catch (error) {
      logger.error('Cache disconnect error:', error);
    }
  }
}

// Cache key generators
const CacheKeys = {
  // User-related keys
  user: (userId) => `user:${userId}`,
  userProfile: (userId) => `user:profile:${userId}`,
  userPreferences: (userId) => `user:preferences:${userId}`,
  
  // Health-related keys
  healthRecords: (userId, page = 1, limit = 10) => `health:records:${userId}:${page}:${limit}`,
  healthAnalytics: (userId, period = '7d') => `health:analytics:${userId}:${period}`,
  healthInsights: (userId) => `health:insights:${userId}`,
  
  // Nutrition-related keys
  foodSearch: (query, page = 1) => `food:search:${encodeURIComponent(query)}:${page}`,
  foodDetails: (foodId) => `food:details:${foodId}`,
  mealPlan: (userId, date) => `meal:plan:${userId}:${date}`,
  nutritionAnalysis: (foodIds) => `nutrition:analysis:${foodIds.sort().join(',')}`,
  recommendations: (userId, type = 'general') => `recommendations:${userId}:${type}`,
  
  // Session and auth keys
  session: (sessionId) => `session:${sessionId}`,
  rateLimitUser: (userId, endpoint) => `ratelimit:user:${userId}:${endpoint}`,
  rateLimitIP: (ip, endpoint) => `ratelimit:ip:${ip}:${endpoint}`,
  
  // API response caching
  apiResponse: (endpoint, params) => {
    const paramString = Object.keys(params)
      .sort()
      .map(key => `${key}=${params[key]}`)
      .join('&');
    return `api:${endpoint}:${Buffer.from(paramString).toString('base64')}`;
  }
};

// Cache TTL constants (in seconds)
const CacheTTL = {
  SHORT: 60,        // 1 minute
  MEDIUM: 300,      // 5 minutes
  LONG: 1800,       // 30 minutes
  VERY_LONG: 3600,  // 1 hour
  DAY: 86400,       // 24 hours
  WEEK: 604800      // 7 days
};

// Middleware for caching API responses
const cacheMiddleware = (ttl = CacheTTL.MEDIUM, keyGenerator = null) => {
  return async (req, res, next) => {
    try {
      const cacheKey = keyGenerator 
        ? keyGenerator(req) 
        : CacheKeys.apiResponse(req.route.path, { ...req.query, ...req.params });
      
      // Try to get from cache
      const cachedResponse = await cacheManager.get(cacheKey);
      if (cachedResponse) {
        res.set('X-Cache', 'HIT');
        return res.json(cachedResponse);
      }
      
      // Store original res.json
      const originalJson = res.json;
      
      // Override res.json to cache the response
      res.json = function(data) {
        // Cache successful responses only
        if (res.statusCode >= 200 && res.statusCode < 300) {
          cacheManager.set(cacheKey, data, ttl).catch(err => {
            logger.error('Failed to cache response:', err);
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

// Cache invalidation helpers
const invalidateUserCache = async (userId) => {
  await cacheManager.delPattern(`user:${userId}:*`);
  await cacheManager.delPattern(`health:*:${userId}:*`);
  await cacheManager.delPattern(`meal:*:${userId}:*`);
  await cacheManager.delPattern(`recommendations:${userId}:*`);
};

const invalidateFoodCache = async (foodId = null) => {
  if (foodId) {
    await cacheManager.del(CacheKeys.foodDetails(foodId));
  }
  await cacheManager.delPattern('food:search:*');
  await cacheManager.delPattern('nutrition:analysis:*');
};

// Create singleton instance
const cacheManager = new CacheManager();

module.exports = {
  cacheManager,
  CacheKeys,
  CacheTTL,
  cacheMiddleware,
  invalidateUserCache,
  invalidateFoodCache
};