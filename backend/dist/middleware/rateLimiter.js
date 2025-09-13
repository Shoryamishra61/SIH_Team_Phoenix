const rateLimit = require('express-rate-limit');
const MongoStore = require('rate-limit-mongo');
const RedisStore = require('rate-limit-redis');
const logger = require('../utils/logger');
const { mongoose } = require('../config/database');
const { cacheManager } = require('../config/cache');

/**
 * Advanced rate limiting middleware with MongoDB store
 * Implements multiple tiers of rate limiting for different endpoint types
 */

// Rate limiting store configuration with Redis priority
const createStore = () => {
  // Prefer Redis for better performance
  if (cacheManager.isRedisConnected) {
    try {
      return new RedisStore({
        sendCommand: (...args) => cacheManager.redisClient.call(...args),
        prefix: 'rl:', // rate limit prefix
        resetExpiryOnChange: true
      });
    } catch (error) {
      logger.warn('Failed to create Redis store for rate limiting:', error);
    }
  }
  
  // Fallback to MongoDB if Redis is not available
  if (mongoose.connection.readyState === 1) {
    return new MongoStore({
      uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/sih_health_platform',
      collectionName: 'ratelimits',
      expireTimeMs: 15 * 60 * 1000, // 15 minutes
      errorHandler: (err) => {
        logger.error('Rate limit store error:', err);
      }
    });
  }
  
  // Final fallback to memory store
  logger.warn('Using memory store for rate limiting - not recommended for production');
  return undefined;
};

// Custom key generator that considers user authentication
const createKeyGenerator = (includeUserId = false) => {
  return (req) => {
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent') || 'unknown';
    const userId = includeUserId && req.user ? req.user.id : '';
    
    // Create a composite key for more accurate rate limiting
    return `${ip}:${userId}:${userAgent.substring(0, 50)}`;
  };
};

// Custom handler for rate limit exceeded
const rateLimitHandler = (req, res) => {
  const retryAfter = Math.round(req.rateLimit.resetTime / 1000);
  
  logger.warn('Rate limit exceeded', {
    ip: req.ip,
    userId: req.user?.id,
    endpoint: req.path,
    method: req.method,
    userAgent: req.get('User-Agent'),
    limit: req.rateLimit.limit,
    current: req.rateLimit.current,
    remaining: req.rateLimit.remaining,
    resetTime: new Date(req.rateLimit.resetTime)
  });

  res.status(429).json({
    error: 'Too Many Requests',
    message: 'Rate limit exceeded. Please try again later.',
    retryAfter,
    limit: req.rateLimit.limit,
    remaining: req.rateLimit.remaining,
    resetTime: new Date(req.rateLimit.resetTime).toISOString()
  });
};

// Skip function for certain conditions
const createSkipFunction = (options = {}) => {
  return (req) => {
    // Skip rate limiting for health checks
    if (req.path === '/health' || req.path === '/api/health') {
      return true;
    }
    
    // Skip for admin users if specified
    if (options.skipAdmin && req.user?.role === 'admin') {
      return true;
    }
    
    // Skip for whitelisted IPs
    const whitelistedIPs = process.env.RATE_LIMIT_WHITELIST?.split(',') || [];
    if (whitelistedIPs.includes(req.ip)) {
      return true;
    }
    
    return false;
  };
};

// General API rate limiter - 100 requests per 15 minutes
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  store: createStore(),
  keyGenerator: createKeyGenerator(false),
  handler: rateLimitHandler,
  skip: createSkipFunction(),
  onLimitReached: (req) => {
    logger.warn('General rate limit reached', {
      ip: req.ip,
      path: req.path,
      method: req.method
    });
  }
});

// Authentication rate limiter - 5 attempts per 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login requests per windowMs
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  store: createStore(),
  keyGenerator: createKeyGenerator(false),
  handler: rateLimitHandler,
  skipSuccessfulRequests: true, // Don't count successful requests
  onLimitReached: (req) => {
    logger.warn('Auth rate limit reached', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      body: { email: req.body?.email } // Log email for security monitoring
    });
  }
});

// Strict rate limiter for sensitive operations - 10 requests per hour
const strictLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 requests per hour
  message: 'Too many requests for this sensitive operation, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  store: createStore(),
  keyGenerator: createKeyGenerator(true), // Include user ID for authenticated requests
  handler: rateLimitHandler,
  skip: createSkipFunction({ skipAdmin: true }),
  onLimitReached: (req) => {
    logger.error('Strict rate limit reached - potential abuse', {
      ip: req.ip,
      userId: req.user?.id,
      path: req.path,
      method: req.method
    });
  }
});

// API endpoint specific limiters
const apiLimiters = {
  // Health data endpoints - 200 requests per 15 minutes
  health: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: 'Too many health data requests, please try again later.',
    store: createStore(),
    keyGenerator: createKeyGenerator(true),
    handler: rateLimitHandler,
    skip: createSkipFunction()
  }),

  // Nutrition endpoints - 150 requests per 15 minutes
  nutrition: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 150,
    message: 'Too many nutrition requests, please try again later.',
    store: createStore(),
    keyGenerator: createKeyGenerator(true),
    handler: rateLimitHandler,
    skip: createSkipFunction()
  }),

  // Search endpoints - 50 requests per 15 minutes
  search: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: 'Too many search requests, please try again later.',
    store: createStore(),
    keyGenerator: createKeyGenerator(true),
    handler: rateLimitHandler,
    skip: createSkipFunction()
  }),

  // File upload endpoints - 20 requests per hour
  upload: rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 20,
    message: 'Too many upload requests, please try again later.',
    store: createStore(),
    keyGenerator: createKeyGenerator(true),
    handler: rateLimitHandler,
    skip: createSkipFunction()
  }),

  // Password reset - 3 requests per hour
  passwordReset: rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 3,
    message: 'Too many password reset requests, please try again later.',
    store: createStore(),
    keyGenerator: createKeyGenerator(false),
    handler: rateLimitHandler,
    skipSuccessfulRequests: true
  }),

  // Email verification - 5 requests per hour
  emailVerification: rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: 'Too many email verification requests, please try again later.',
    store: createStore(),
    keyGenerator: createKeyGenerator(false),
    handler: rateLimitHandler
  })
};

// Dynamic rate limiter based on user tier/subscription
const createDynamicLimiter = (baseLimits) => {
  return rateLimit({
    ...baseLimits,
    max: (req) => {
      // Adjust limits based on user subscription tier
      const userTier = req.user?.subscription?.tier || 'free';
      const baseMax = baseLimits.max;
      
      switch (userTier) {
        case 'premium':
          return baseMax * 3;
        case 'pro':
          return baseMax * 5;
        case 'enterprise':
          return baseMax * 10;
        default:
          return baseMax;
      }
    },
    keyGenerator: createKeyGenerator(true),
    handler: rateLimitHandler,
    skip: createSkipFunction({ skipAdmin: true })
  });
};

// Burst protection - very short window with high limit
const burstLimiter = rateLimit({
  windowMs: 1000, // 1 second
  max: 10, // 10 requests per second
  message: 'Request burst detected, please slow down.',
  store: createStore(),
  keyGenerator: createKeyGenerator(false),
  handler: rateLimitHandler,
  skip: createSkipFunction()
});

// Progressive rate limiter - increases restrictions for repeated violations
const createProgressiveLimiter = (baseConfig) => {
  const violationCounts = new Map();
  
  return rateLimit({
    ...baseConfig,
    max: (req) => {
      const key = createKeyGenerator(true)(req);
      const violations = violationCounts.get(key) || 0;
      
      // Reduce limit based on previous violations
      const reductionFactor = Math.max(0.1, 1 - (violations * 0.2));
      return Math.floor(baseConfig.max * reductionFactor);
    },
    onLimitReached: (req) => {
      const key = createKeyGenerator(true)(req);
      const currentViolations = violationCounts.get(key) || 0;
      violationCounts.set(key, currentViolations + 1);
      
      // Clean up old violations periodically
      if (violationCounts.size > 1000) {
        violationCounts.clear();
      }
      
      logger.warn('Progressive rate limit violation', {
        key,
        violations: currentViolations + 1,
        ip: req.ip,
        userId: req.user?.id
      });
    },
    handler: rateLimitHandler
  });
};

// Rate limit monitoring and analytics
const rateLimitAnalytics = {
  violations: new Map(),
  
  recordViolation(req, limiterType) {
    const key = `${req.ip}:${req.user?.id || 'anonymous'}`;
    const violation = {
      timestamp: new Date(),
      ip: req.ip,
      userId: req.user?.id,
      endpoint: req.path,
      method: req.method,
      userAgent: req.get('User-Agent'),
      limiterType
    };
    
    if (!this.violations.has(key)) {
      this.violations.set(key, []);
    }
    
    this.violations.get(key).push(violation);
    
    // Keep only last 100 violations per key
    if (this.violations.get(key).length > 100) {
      this.violations.get(key).shift();
    }
  },
  
  getViolationStats() {
    const stats = {
      totalViolations: 0,
      uniqueIPs: new Set(),
      topViolators: [],
      endpointStats: new Map(),
      hourlyStats: new Map()
    };
    
    for (const [key, violations] of this.violations) {
      stats.totalViolations += violations.length;
      
      violations.forEach(violation => {
        stats.uniqueIPs.add(violation.ip);
        
        // Endpoint statistics
        const endpoint = violation.endpoint;
        if (!stats.endpointStats.has(endpoint)) {
          stats.endpointStats.set(endpoint, 0);
        }
        stats.endpointStats.set(endpoint, stats.endpointStats.get(endpoint) + 1);
        
        // Hourly statistics
        const hour = new Date(violation.timestamp).getHours();
        if (!stats.hourlyStats.has(hour)) {
          stats.hourlyStats.set(hour, 0);
        }
        stats.hourlyStats.set(hour, stats.hourlyStats.get(hour) + 1);
      });
    }
    
    // Convert maps to objects for JSON serialization
    return {
      totalViolations: stats.totalViolations,
      uniqueIPs: stats.uniqueIPs.size,
      endpointStats: Object.fromEntries(stats.endpointStats),
      hourlyStats: Object.fromEntries(stats.hourlyStats)
    };
  },
  
  clearOldViolations() {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    for (const [key, violations] of this.violations) {
      const recentViolations = violations.filter(v => v.timestamp > oneDayAgo);
      if (recentViolations.length === 0) {
        this.violations.delete(key);
      } else {
        this.violations.set(key, recentViolations);
      }
    }
  }
};

// Clean up old violations every hour
setInterval(() => {
  rateLimitAnalytics.clearOldViolations();
}, 60 * 60 * 1000);

module.exports = {
  generalLimiter,
  authLimiter,
  strictLimiter,
  burstLimiter,
  apiLimiters,
  createDynamicLimiter,
  createProgressiveLimiter,
  rateLimitAnalytics,
  createKeyGenerator,
  rateLimitHandler
};