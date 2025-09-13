// Rate limiting middleware for API protection
// Implements multiple rate limiting strategies

const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const { cache } = require('../config/cache');
const logger = require('../utils/logger');

// Rate limiting configurations
const RATE_LIMIT_CONFIG = {
  // Global API rate limits
  global: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // requests per window
    message: {
      error: 'Too many requests from this IP, please try again later.',
      retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false
  },
  
  // Authentication endpoints
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // login attempts per window
    message: {
      error: 'Too many authentication attempts, please try again later.',
      retryAfter: '15 minutes'
    },
    skipSuccessfulRequests: true,
    skipFailedRequests: false
  },
  
  // Password reset endpoints
  passwordReset: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // password reset attempts per hour
    message: {
      error: 'Too many password reset attempts, please try again later.',
      retryAfter: '1 hour'
    }
  },
  
  // Patient registration
  patientRegistration: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 50, // patient registrations per hour
    message: {
      error: 'Too many patient registrations, please try again later.',
      retryAfter: '1 hour'
    }
  },
  
  // Health record creation
  healthRecords: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 200, // health records per hour
    message: {
      error: 'Too many health record operations, please try again later.',
      retryAfter: '1 hour'
    }
  },
  
  // Search endpoints
  search: {
    windowMs: 60 * 1000, // 1 minute
    max: 30, // searches per minute
    message: {
      error: 'Too many search requests, please try again later.',
      retryAfter: '1 minute'
    }
  },
  
  // File upload endpoints
  fileUpload: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 100, // file uploads per hour
    message: {
      error: 'Too many file uploads, please try again later.',
      retryAfter: '1 hour'
    }
  },
  
  // API key endpoints (for integrations)
  apiKey: {
    windowMs: 60 * 1000, // 1 minute
    max: 1000, // requests per minute for API keys
    message: {
      error: 'API rate limit exceeded, please try again later.',
      retryAfter: '1 minute'
    }
  },
  
  // WebSocket connection attempts
  websocket: {
    windowMs: 60 * 1000, // 1 minute
    max: 10, // connection attempts per minute
    message: {
      error: 'Too many WebSocket connection attempts, please try again later.',
      retryAfter: '1 minute'
    }
  }
};

// Create Redis store for distributed rate limiting
const createRedisStore = () => {
  try {
    return new RedisStore({
      sendCommand: (...args) => cache.client.sendCommand(args),
      prefix: 'rate_limit:'
    });
  } catch (error) {
    logger.warn('Redis store not available for rate limiting, using memory store');
    return undefined;
  }
};

// Custom key generator based on user and IP
const generateKey = (req) => {
  const userId = req.user?.id || 'anonymous';
  const ip = req.ip || req.connection.remoteAddress;
  return `${userId}:${ip}`;
};

// Custom skip function for authenticated users
const skipAuthenticated = (req) => {
  // Skip rate limiting for admin users
  return req.user?.role === 'admin';
};

// Custom handler for rate limit exceeded
const rateLimitHandler = (req, res, next, options) => {
  logger.warn('Rate limit exceeded', {
    ip: req.ip,
    userId: req.user?.id,
    userAgent: req.get('User-Agent'),
    endpoint: req.originalUrl,
    method: req.method
  });
  
  res.status(429).json({
    success: false,
    error: options.message.error,
    retryAfter: options.message.retryAfter,
    timestamp: new Date().toISOString()
  });
};

// Create rate limiter instances
const createRateLimiter = (config, customOptions = {}) => {
  return rateLimit({
    ...config,
    store: createRedisStore(),
    keyGenerator: customOptions.keyGenerator || generateKey,
    skip: customOptions.skip || skipAuthenticated,
    handler: customOptions.handler || rateLimitHandler,
    onLimitReached: (req, res, options) => {
      logger.warn('Rate limit reached', {
        ip: req.ip,
        userId: req.user?.id,
        endpoint: req.originalUrl,
        limit: options.max,
        windowMs: options.windowMs
      });
    }
  });
};

// Rate limiter instances
const rateLimiters = {
  global: createRateLimiter(RATE_LIMIT_CONFIG.global),
  
  auth: createRateLimiter(RATE_LIMIT_CONFIG.auth, {
    keyGenerator: (req) => req.ip, // Use IP only for auth
    skip: () => false // Never skip auth rate limiting
  }),
  
  passwordReset: createRateLimiter(RATE_LIMIT_CONFIG.passwordReset, {
    keyGenerator: (req) => req.body.email || req.ip,
    skip: () => false
  }),
  
  patientRegistration: createRateLimiter(RATE_LIMIT_CONFIG.patientRegistration),
  
  healthRecords: createRateLimiter(RATE_LIMIT_CONFIG.healthRecords),
  
  search: createRateLimiter(RATE_LIMIT_CONFIG.search),
  
  fileUpload: createRateLimiter(RATE_LIMIT_CONFIG.fileUpload),
  
  apiKey: createRateLimiter(RATE_LIMIT_CONFIG.apiKey, {
    keyGenerator: (req) => req.headers['x-api-key'] || req.ip,
    skip: () => false
  }),
  
  websocket: createRateLimiter(RATE_LIMIT_CONFIG.websocket, {
    keyGenerator: (req) => req.ip,
    skip: () => false
  })
};

// Advanced rate limiting with sliding window
class SlidingWindowRateLimiter {
  constructor(options) {
    this.windowSize = options.windowMs || 60000; // 1 minute
    this.maxRequests = options.max || 100;
    this.keyPrefix = options.keyPrefix || 'sliding_window:';
  }
  
  async isAllowed(key) {
    try {
      const now = Date.now();
      const windowStart = now - this.windowSize;
      const cacheKey = `${this.keyPrefix}${key}`;
      
      // Remove old entries
      await cache.client.zRemRangeByScore(cacheKey, 0, windowStart);
      
      // Count current requests
      const currentCount = await cache.client.zCard(cacheKey);
      
      if (currentCount >= this.maxRequests) {
        return {
          allowed: false,
          remaining: 0,
          resetTime: windowStart + this.windowSize
        };
      }
      
      // Add current request
      await cache.client.zAdd(cacheKey, {
        score: now,
        value: `${now}-${Math.random()}`
      });
      
      // Set expiration
      await cache.client.expire(cacheKey, Math.ceil(this.windowSize / 1000));
      
      return {
        allowed: true,
        remaining: this.maxRequests - currentCount - 1,
        resetTime: now + this.windowSize
      };
    } catch (error) {
      logger.error('Sliding window rate limiter error:', error);
      // Allow request on error
      return { allowed: true, remaining: this.maxRequests, resetTime: Date.now() + this.windowSize };
    }
  }
  
  middleware() {
    return async (req, res, next) => {
      try {
        const key = generateKey(req);
        const result = await this.isAllowed(key);
        
        // Set rate limit headers
        res.set({
          'X-RateLimit-Limit': this.maxRequests,
          'X-RateLimit-Remaining': result.remaining,
          'X-RateLimit-Reset': new Date(result.resetTime).toISOString()
        });
        
        if (!result.allowed) {
          logger.warn('Sliding window rate limit exceeded', {
            ip: req.ip,
            userId: req.user?.id,
            endpoint: req.originalUrl
          });
          
          return res.status(429).json({
            success: false,
            error: 'Rate limit exceeded',
            retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000)
          });
        }
        
        next();
      } catch (error) {
        logger.error('Sliding window middleware error:', error);
        next(); // Allow request on error
      }
    };
  }
}

// Token bucket rate limiter for burst handling
class TokenBucketRateLimiter {
  constructor(options) {
    this.capacity = options.capacity || 100;
    this.refillRate = options.refillRate || 10; // tokens per second
    this.keyPrefix = options.keyPrefix || 'token_bucket:';
  }
  
  async consumeToken(key, tokens = 1) {
    try {
      const cacheKey = `${this.keyPrefix}${key}`;
      const now = Date.now();
      
      // Get current bucket state
      const bucketData = await cache.get(cacheKey) || {
        tokens: this.capacity,
        lastRefill: now
      };
      
      // Calculate tokens to add based on time elapsed
      const timeDiff = (now - bucketData.lastRefill) / 1000;
      const tokensToAdd = Math.floor(timeDiff * this.refillRate);
      
      // Refill bucket
      bucketData.tokens = Math.min(this.capacity, bucketData.tokens + tokensToAdd);
      bucketData.lastRefill = now;
      
      // Check if enough tokens available
      if (bucketData.tokens >= tokens) {
        bucketData.tokens -= tokens;
        
        // Save updated bucket state
        await cache.set(cacheKey, bucketData, 3600); // 1 hour TTL
        
        return {
          allowed: true,
          remaining: bucketData.tokens,
          retryAfter: 0
        };
      } else {
        // Calculate retry after time
        const tokensNeeded = tokens - bucketData.tokens;
        const retryAfter = Math.ceil(tokensNeeded / this.refillRate);
        
        return {
          allowed: false,
          remaining: bucketData.tokens,
          retryAfter
        };
      }
    } catch (error) {
      logger.error('Token bucket rate limiter error:', error);
      return { allowed: true, remaining: this.capacity, retryAfter: 0 };
    }
  }
  
  middleware(tokensPerRequest = 1) {
    return async (req, res, next) => {
      try {
        const key = generateKey(req);
        const result = await this.consumeToken(key, tokensPerRequest);
        
        // Set rate limit headers
        res.set({
          'X-RateLimit-Limit': this.capacity,
          'X-RateLimit-Remaining': result.remaining,
          'X-RateLimit-Type': 'token-bucket'
        });
        
        if (!result.allowed) {
          res.set('Retry-After', result.retryAfter);
          
          logger.warn('Token bucket rate limit exceeded', {
            ip: req.ip,
            userId: req.user?.id,
            endpoint: req.originalUrl,
            tokensRequested: tokensPerRequest
          });
          
          return res.status(429).json({
            success: false,
            error: 'Rate limit exceeded',
            retryAfter: result.retryAfter
          });
        }
        
        next();
      } catch (error) {
        logger.error('Token bucket middleware error:', error);
        next();
      }
    };
  }
}

// Rate limiting analytics
class RateLimitAnalytics {
  constructor() {
    this.keyPrefix = 'rate_limit_analytics:';
  }
  
  async recordViolation(req, limiterType) {
    try {
      const key = `${this.keyPrefix}violations:${limiterType}`;
      const data = {
        timestamp: new Date(),
        ip: req.ip,
        userId: req.user?.id,
        userAgent: req.get('User-Agent'),
        endpoint: req.originalUrl,
        method: req.method
      };
      
      await cache.client.lPush(key, JSON.stringify(data));
      await cache.client.lTrim(key, 0, 999); // Keep last 1000 violations
      await cache.client.expire(key, 86400); // 24 hours
    } catch (error) {
      logger.error('Rate limit analytics error:', error);
    }
  }
  
  async getViolationStats(limiterType, hours = 24) {
    try {
      const key = `${this.keyPrefix}violations:${limiterType}`;
      const violations = await cache.client.lRange(key, 0, -1);
      
      const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
      const recentViolations = violations
        .map(v => JSON.parse(v))
        .filter(v => new Date(v.timestamp) > cutoff);
      
      // Group by IP
      const byIP = {};
      const byEndpoint = {};
      
      recentViolations.forEach(v => {
        byIP[v.ip] = (byIP[v.ip] || 0) + 1;
        byEndpoint[v.endpoint] = (byEndpoint[v.endpoint] || 0) + 1;
      });
      
      return {
        total: recentViolations.length,
        byIP: Object.entries(byIP).sort((a, b) => b[1] - a[1]).slice(0, 10),
        byEndpoint: Object.entries(byEndpoint).sort((a, b) => b[1] - a[1]).slice(0, 10),
        timeRange: `${hours} hours`
      };
    } catch (error) {
      logger.error('Rate limit stats error:', error);
      return null;
    }
  }
}

// Create analytics instance
const analytics = new RateLimitAnalytics();

// Enhanced rate limiter with analytics
const createAnalyticsRateLimiter = (config, limiterType) => {
  const limiter = createRateLimiter(config, {
    handler: (req, res, next, options) => {
      analytics.recordViolation(req, limiterType);
      rateLimitHandler(req, res, next, options);
    }
  });
  
  return limiter;
};

// Export rate limiters with analytics
const analyticsRateLimiters = {
  global: createAnalyticsRateLimiter(RATE_LIMIT_CONFIG.global, 'global'),
  auth: createAnalyticsRateLimiter(RATE_LIMIT_CONFIG.auth, 'auth'),
  passwordReset: createAnalyticsRateLimiter(RATE_LIMIT_CONFIG.passwordReset, 'passwordReset'),
  patientRegistration: createAnalyticsRateLimiter(RATE_LIMIT_CONFIG.patientRegistration, 'patientRegistration'),
  healthRecords: createAnalyticsRateLimiter(RATE_LIMIT_CONFIG.healthRecords, 'healthRecords'),
  search: createAnalyticsRateLimiter(RATE_LIMIT_CONFIG.search, 'search'),
  fileUpload: createAnalyticsRateLimiter(RATE_LIMIT_CONFIG.fileUpload, 'fileUpload'),
  apiKey: createAnalyticsRateLimiter(RATE_LIMIT_CONFIG.apiKey, 'apiKey'),
  websocket: createAnalyticsRateLimiter(RATE_LIMIT_CONFIG.websocket, 'websocket')
};

module.exports = {
  rateLimiters,
  analyticsRateLimiters,
  SlidingWindowRateLimiter,
  TokenBucketRateLimiter,
  RateLimitAnalytics,
  analytics,
  RATE_LIMIT_CONFIG
};