const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const validator = require('validator');
const xss = require('xss');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const cors = require('cors');
const logger = require('../utils/logger');
const User = require('../models/User');

/**
 * Comprehensive security middleware suite
 * Implements authentication, authorization, input validation, and security headers
 */

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

// Security Headers Configuration
const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https:'],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'", 'ws:', 'wss:'],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  },
  crossOriginEmbedderPolicy: false, // Disable for development
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  frameguard: { action: 'deny' },
  xssFilter: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
});

// CORS Configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'https://localhost:3000',
      'https://localhost:5173',
      process.env.FRONTEND_URL
    ].filter(Boolean);
    
    // Allow requests with no origin (mobile apps, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      logger.warn('CORS blocked request from origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'X-API-Key',
    'X-Device-ID',
    'X-App-Version'
  ],
  exposedHeaders: ['X-Total-Count', 'X-Rate-Limit-Remaining'],
  maxAge: 86400 // 24 hours
};

// Input Sanitization Middleware
const sanitizeInput = (req, res, next) => {
  try {
    // Sanitize all string inputs recursively
    const sanitizeObject = (obj) => {
      if (typeof obj === 'string') {
        // XSS protection
        obj = xss(obj, {
          whiteList: {}, // No HTML tags allowed
          stripIgnoreTag: true,
          stripIgnoreTagBody: ['script']
        });
        
        // Additional sanitization
        obj = obj.trim();
        
        return obj;
      } else if (Array.isArray(obj)) {
        return obj.map(sanitizeObject);
      } else if (obj && typeof obj === 'object') {
        const sanitized = {};
        for (const [key, value] of Object.entries(obj)) {
          // Sanitize key names
          const cleanKey = key.replace(/[^a-zA-Z0-9_]/g, '');
          sanitized[cleanKey] = sanitizeObject(value);
        }
        return sanitized;
      }
      return obj;
    };

    if (req.body) {
      req.body = sanitizeObject(req.body);
    }
    if (req.query) {
      req.query = sanitizeObject(req.query);
    }
    if (req.params) {
      req.params = sanitizeObject(req.params);
    }

    next();
  } catch (error) {
    logger.error('Input sanitization error:', error);
    res.status(400).json({ error: 'Invalid input format' });
  }
};

// Input Validation Middleware
const validateInput = {
  // Email validation
  email: (req, res, next) => {
    const { email } = req.body;
    if (email && !validator.isEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    next();
  },

  // Password strength validation
  password: (req, res, next) => {
    const { password } = req.body;
    if (password) {
      if (password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters long' });
      }
      if (!validator.isStrongPassword(password, {
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1
      })) {
        return res.status(400).json({
          error: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
        });
      }
    }
    next();
  },

  // MongoDB ObjectId validation
  objectId: (paramName) => (req, res, next) => {
    const id = req.params[paramName];
    if (id && !validator.isMongoId(id)) {
      return res.status(400).json({ error: `Invalid ${paramName} format` });
    }
    next();
  },

  // Numeric validation
  numeric: (fieldName, options = {}) => (req, res, next) => {
    const value = req.body[fieldName] || req.query[fieldName];
    if (value !== undefined) {
      const num = Number(value);
      if (isNaN(num)) {
        return res.status(400).json({ error: `${fieldName} must be a valid number` });
      }
      if (options.min !== undefined && num < options.min) {
        return res.status(400).json({ error: `${fieldName} must be at least ${options.min}` });
      }
      if (options.max !== undefined && num > options.max) {
        return res.status(400).json({ error: `${fieldName} must be at most ${options.max}` });
      }
    }
    next();
  },

  // Date validation
  date: (fieldName) => (req, res, next) => {
    const value = req.body[fieldName] || req.query[fieldName];
    if (value && !validator.isISO8601(value)) {
      return res.status(400).json({ error: `${fieldName} must be a valid ISO 8601 date` });
    }
    next();
  },

  // URL validation
  url: (fieldName) => (req, res, next) => {
    const value = req.body[fieldName];
    if (value && !validator.isURL(value, { protocols: ['http', 'https'] })) {
      return res.status(400).json({ error: `${fieldName} must be a valid URL` });
    }
    next();
  }
};

// JWT Token Generation
const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId, type: 'access' },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
  
  const refreshToken = jwt.sign(
    { userId, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRES_IN }
  );
  
  return { accessToken, refreshToken };
};

// JWT Token Verification
const verifyToken = (token, type = 'access') => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.type !== type) {
      throw new Error('Invalid token type');
    }
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

// Authentication Middleware
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access token required' });
    }
    
    const token = authHeader.substring(7);
    const decoded = verifyToken(token, 'access');
    
    // Fetch user from database
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }
    
    // Check if email is verified for sensitive operations
    if (!user.emailVerified && req.path.includes('/sensitive/')) {
      return res.status(403).json({ error: 'Email verification required' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Optional Authentication (for public endpoints that can benefit from user context)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token, 'access');
      
      const user = await User.findById(decoded.userId).select('-password');
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Silently continue without authentication
    next();
  }
};

// Authorization Middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (!roles.includes(req.user.role)) {
      logger.warn('Authorization failed', {
        userId: req.user.id,
        userRole: req.user.role,
        requiredRoles: roles,
        endpoint: req.path
      });
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
};

// Resource ownership check
const checkOwnership = (resourceModel, resourceIdParam = 'id') => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[resourceIdParam];
      const resource = await resourceModel.findById(resourceId);
      
      if (!resource) {
        return res.status(404).json({ error: 'Resource not found' });
      }
      
      // Check if user owns the resource or is an admin
      if (resource.userId?.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      req.resource = resource;
      next();
    } catch (error) {
      logger.error('Ownership check error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
};

// API Key Authentication (for external integrations)
const apiKeyAuth = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      return res.status(401).json({ error: 'API key required' });
    }
    
    // In production, store API keys in database with proper hashing
    const validApiKeys = process.env.API_KEYS?.split(',') || [];
    
    if (!validApiKeys.includes(apiKey)) {
      logger.warn('Invalid API key attempt', {
        apiKey: apiKey.substring(0, 8) + '...',
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
      return res.status(401).json({ error: 'Invalid API key' });
    }
    
    // Set a special user context for API key requests
    req.user = {
      id: 'api-key-user',
      role: 'api',
      isApiKey: true
    };
    
    next();
  } catch (error) {
    logger.error('API key authentication error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Device fingerprinting for additional security
const deviceFingerprint = (req, res, next) => {
  const userAgent = req.get('User-Agent') || '';
  const acceptLanguage = req.get('Accept-Language') || '';
  const acceptEncoding = req.get('Accept-Encoding') || '';
  const deviceId = req.get('X-Device-ID') || '';
  
  // Create a simple fingerprint
  const fingerprint = Buffer.from(
    `${userAgent}:${acceptLanguage}:${acceptEncoding}:${deviceId}`
  ).toString('base64');
  
  req.deviceFingerprint = fingerprint;
  next();
};

// Security event logging
const logSecurityEvent = (eventType, details = {}) => {
  return (req, res, next) => {
    logger.warn('Security event', {
      type: eventType,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id,
      endpoint: req.path,
      method: req.method,
      timestamp: new Date().toISOString(),
      ...details
    });
    next();
  };
};

// Brute force protection
const bruteForceProtection = new Map();

const checkBruteForce = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
  return (req, res, next) => {
    const key = `${req.ip}:${req.body.email || req.body.username || 'unknown'}`;
    const now = Date.now();
    
    if (!bruteForceProtection.has(key)) {
      bruteForceProtection.set(key, { attempts: 0, lastAttempt: now });
    }
    
    const record = bruteForceProtection.get(key);
    
    // Reset if window has passed
    if (now - record.lastAttempt > windowMs) {
      record.attempts = 0;
      record.lastAttempt = now;
    }
    
    if (record.attempts >= maxAttempts) {
      logger.warn('Brute force attempt blocked', {
        key,
        attempts: record.attempts,
        ip: req.ip
      });
      return res.status(429).json({
        error: 'Too many failed attempts. Please try again later.',
        retryAfter: Math.ceil((record.lastAttempt + windowMs - now) / 1000)
      });
    }
    
    // Increment attempts on failed authentication
    const originalSend = res.send;
    res.send = function(data) {
      if (res.statusCode === 401 || res.statusCode === 403) {
        record.attempts++;
        record.lastAttempt = now;
      } else if (res.statusCode === 200) {
        // Reset on successful authentication
        bruteForceProtection.delete(key);
      }
      originalSend.call(this, data);
    };
    
    next();
  };
};

// Clean up old brute force records
setInterval(() => {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  
  for (const [key, record] of bruteForceProtection) {
    if (now - record.lastAttempt > windowMs) {
      bruteForceProtection.delete(key);
    }
  }
}, 5 * 60 * 1000); // Clean up every 5 minutes

module.exports = {
  securityHeaders,
  corsOptions,
  sanitizeInput,
  validateInput,
  generateTokens,
  verifyToken,
  authenticate,
  optionalAuth,
  authorize,
  checkOwnership,
  apiKeyAuth,
  deviceFingerprint,
  logSecurityEvent,
  checkBruteForce,
  // MongoDB sanitization
  mongoSanitize: mongoSanitize(),
  // HTTP Parameter Pollution protection
  hpp: hpp({
    whitelist: ['tags', 'categories', 'sort'] // Allow arrays for these parameters
  })
};