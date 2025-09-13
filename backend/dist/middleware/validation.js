const { body, param, query, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const xss = require('xss');
const DOMPurify = require('isomorphic-dompurify');
const validator = require('validator');
const logger = require('../utils/logger');

// Custom validation error handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value,
      location: error.location
    }));

    logger.warn('Validation failed', {
      userId: req.user?.id,
      endpoint: req.originalUrl,
      method: req.method,
      errors: formattedErrors,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors
    });
  }
  
  next();
};

// Sanitization middleware
const sanitizeInput = (req, res, next) => {
  const sanitizeValue = (value) => {
    if (typeof value === 'string') {
      // Remove XSS attempts
      let sanitized = xss(value, {
        whiteList: {}, // No HTML tags allowed
        stripIgnoreTag: true,
        stripIgnoreTagBody: ['script']
      });
      
      // Additional sanitization with DOMPurify
      sanitized = DOMPurify.sanitize(sanitized, { 
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: []
      });
      
      return sanitized.trim();
    }
    return value;
  };

  const sanitizeObject = (obj) => {
    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    } else if (obj && typeof obj === 'object') {
      const sanitized = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = sanitizeObject(value);
      }
      return sanitized;
    }
    return sanitizeValue(obj);
  };

  // Sanitize request body
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  // Sanitize query parameters
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  next();
};

// Rate limiting configurations
const createRateLimit = (windowMs, max, message, skipSuccessfulRequests = true) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message,
      retryAfter: Math.ceil(windowMs / 1000)
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests,
    handler: (req, res) => {
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        endpoint: req.originalUrl,
        userAgent: req.get('User-Agent'),
        userId: req.user?.id
      });
      
      res.status(429).json({
        success: false,
        message,
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
  });
};

// Different rate limits for different endpoints
const authLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  5, // 5 attempts
  'Too many authentication attempts, please try again later'
);

const generalLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  100, // 100 requests
  'Too many requests, please try again later'
);

const strictLimiter = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  20, // 20 requests
  'Too many requests to this endpoint, please try again later'
);

// User validation rules
const validateUserRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address')
    .isLength({ max: 255 })
    .withMessage('Email must be less than 255 characters'),
  
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  
  body('firstName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('First name can only contain letters, spaces, hyphens, and apostrophes'),
  
  body('lastName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Last name can only contain letters, spaces, hyphens, and apostrophes'),
  
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Date of birth must be a valid date')
    .custom((value) => {
      const date = new Date(value);
      const now = new Date();
      const age = now.getFullYear() - date.getFullYear();
      if (age < 13 || age > 120) {
        throw new Error('Age must be between 13 and 120 years');
      }
      return true;
    }),
  
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other', 'prefer_not_to_say'])
    .withMessage('Gender must be one of: male, female, other, prefer_not_to_say'),
  
  body('phoneNumber')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  
  handleValidationErrors
];

const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Health record validation rules
const validateHealthRecord = [
  body('type')
    .isIn(['vital_signs', 'symptoms', 'medication', 'lab_results', 'appointment', 'exercise', 'mood', 'sleep'])
    .withMessage('Invalid health record type'),
  
  body('data')
    .isObject()
    .withMessage('Health data must be an object')
    .custom((value, { req }) => {
      const type = req.body.type;
      
      switch (type) {
        case 'vital_signs':
          if (value.heartRate && (!Number.isInteger(value.heartRate) || value.heartRate < 30 || value.heartRate > 220)) {
            throw new Error('Heart rate must be between 30 and 220 bpm');
          }
          if (value.bloodPressure) {
            if (!value.bloodPressure.systolic || !value.bloodPressure.diastolic) {
              throw new Error('Blood pressure must include both systolic and diastolic values');
            }
            if (value.bloodPressure.systolic < 70 || value.bloodPressure.systolic > 250) {
              throw new Error('Systolic blood pressure must be between 70 and 250 mmHg');
            }
            if (value.bloodPressure.diastolic < 40 || value.bloodPressure.diastolic > 150) {
              throw new Error('Diastolic blood pressure must be between 40 and 150 mmHg');
            }
          }
          if (value.temperature && (value.temperature < 95 || value.temperature > 110)) {
            throw new Error('Temperature must be between 95°F and 110°F');
          }
          break;
        
        case 'symptoms':
          if (!value.symptoms || !Array.isArray(value.symptoms) || value.symptoms.length === 0) {
            throw new Error('Symptoms must be a non-empty array');
          }
          if (value.severity && !['mild', 'moderate', 'severe'].includes(value.severity)) {
            throw new Error('Severity must be mild, moderate, or severe');
          }
          break;
        
        case 'medication':
          if (!value.name || typeof value.name !== 'string') {
            throw new Error('Medication name is required');
          }
          if (!value.dosage || typeof value.dosage !== 'string') {
            throw new Error('Medication dosage is required');
          }
          break;
      }
      
      return true;
    }),
  
  body('timestamp')
    .optional()
    .isISO8601()
    .withMessage('Timestamp must be a valid ISO 8601 date'),
  
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes must be less than 1000 characters'),
  
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array')
    .custom((tags) => {
      if (tags.length > 10) {
        throw new Error('Maximum 10 tags allowed');
      }
      for (const tag of tags) {
        if (typeof tag !== 'string' || tag.length > 50) {
          throw new Error('Each tag must be a string with maximum 50 characters');
        }
      }
      return true;
    }),
  
  handleValidationErrors
];

// Meal plan validation rules
const validateMealPlan = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Meal plan name must be between 1 and 100 characters'),
  
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  
  body('targetCalories')
    .isInt({ min: 800, max: 5000 })
    .withMessage('Target calories must be between 800 and 5000'),
  
  body('duration')
    .isInt({ min: 1, max: 365 })
    .withMessage('Duration must be between 1 and 365 days'),
  
  body('dietaryRestrictions')
    .optional()
    .isArray()
    .withMessage('Dietary restrictions must be an array')
    .custom((restrictions) => {
      const validRestrictions = [
        'vegetarian', 'vegan', 'gluten_free', 'dairy_free', 'nut_free',
        'low_sodium', 'low_carb', 'keto', 'paleo', 'mediterranean'
      ];
      for (const restriction of restrictions) {
        if (!validRestrictions.includes(restriction)) {
          throw new Error(`Invalid dietary restriction: ${restriction}`);
        }
      }
      return true;
    }),
  
  body('meals')
    .optional()
    .isArray()
    .withMessage('Meals must be an array')
    .custom((meals) => {
      for (const meal of meals) {
        if (!meal.name || typeof meal.name !== 'string') {
          throw new Error('Each meal must have a name');
        }
        if (!meal.type || !['breakfast', 'lunch', 'dinner', 'snack'].includes(meal.type)) {
          throw new Error('Meal type must be breakfast, lunch, dinner, or snack');
        }
        if (!meal.foods || !Array.isArray(meal.foods)) {
          throw new Error('Each meal must have a foods array');
        }
      }
      return true;
    }),
  
  handleValidationErrors
];

// Query parameter validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage('Page must be between 1 and 1000'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'updatedAt', 'name', 'type', 'timestamp'])
    .withMessage('Invalid sort field'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  
  handleValidationErrors
];

const validateDateRange = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date')
    .custom((endDate, { req }) => {
      if (req.query.startDate && endDate) {
        const start = new Date(req.query.startDate);
        const end = new Date(endDate);
        if (end <= start) {
          throw new Error('End date must be after start date');
        }
        // Limit date range to 1 year
        const oneYear = 365 * 24 * 60 * 60 * 1000;
        if (end.getTime() - start.getTime() > oneYear) {
          throw new Error('Date range cannot exceed 1 year');
        }
      }
      return true;
    }),
  
  handleValidationErrors
];

// ID parameter validation
const validateObjectId = (paramName = 'id') => [
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} format`),
  
  handleValidationErrors
];

// File upload validation
const validateFileUpload = (req, res, next) => {
  if (!req.file && !req.files) {
    return next();
  }

  const files = req.files || [req.file];
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];

  for (const file of files) {
    if (file.size > maxSize) {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 10MB.'
      });
    }

    if (!allowedTypes.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file type. Only JPEG, PNG, GIF, and PDF files are allowed.'
      });
    }
  }

  next();
};

// Security headers middleware
const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false
});

// Request logging middleware
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    logger.info('HTTP Request', {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id,
      contentLength: res.get('Content-Length')
    });
  });
  
  next();
};

module.exports = {
  // Validation functions
  handleValidationErrors,
  sanitizeInput,
  
  // Rate limiters
  authLimiter,
  generalLimiter,
  strictLimiter,
  createRateLimit,
  
  // User validation
  validateUserRegistration,
  validateUserLogin,
  
  // Health validation
  validateHealthRecord,
  
  // Meal validation
  validateMealPlan,
  
  // Query validation
  validatePagination,
  validateDateRange,
  validateObjectId,
  
  // File validation
  validateFileUpload,
  
  // Security middleware
  securityHeaders,
  requestLogger
};