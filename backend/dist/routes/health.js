const express = require('express');
const healthController = require('../controllers/healthController');
const auth = require('../middleware/auth');
const {
  generalLimiter,
  strictLimiter,
  validateHealthRecord,
  validatePagination,
  validateDateRange,
  validateObjectId,
  sanitizeInput,
  securityHeaders,
  requestLogger
} = require('../middleware/validation');
const logger = require('../utils/logger');

const router = express.Router();

// Apply security headers and request logging
router.use(securityHeaders);
router.use(requestLogger);
router.use(sanitizeInput);

// Apply rate limiting and authentication to all routes
router.use(generalLimiter);
router.use(auth.authenticateToken);

// Health Records CRUD Routes

// GET /api/health - Get all health records for authenticated user
router.get('/', 
  validatePagination, 
  validateDateRange, 
  healthController.getHealthRecords
);

// POST /api/health - Create new health record
router.post('/', 
  strictLimiter,
  validateHealthRecord, 
  healthController.createHealthRecord
);

// GET /api/health/:id - Get specific health record
router.get('/:id', 
  validateObjectId('id'), 
  healthController.getHealthRecord
);

// PUT /api/health/:id - Update health record
router.put('/:id', 
  strictLimiter,
  validateObjectId('id'), 
  validateHealthRecord, 
  healthController.updateHealthRecord
);

// DELETE /api/health/:id - Delete health record
router.delete('/:id', 
  strictLimiter,
  validateObjectId('id'), 
  healthController.deleteHealthRecord
);

// Health Analytics Routes

// GET /api/health/analytics/summary - Get health summary analytics
router.get('/analytics/summary', 
  validateDateRange, 
  healthController.getHealthSummary
);

// GET /api/health/analytics/trends - Get health trends
router.get('/analytics/trends', 
  validateDateRange, 
  healthController.getHealthTrends
);

// GET /api/health/analytics/insights - Get AI-powered health insights
router.get('/analytics/insights', 
  validateDateRange, 
  healthController.getHealthInsights
);

// Health Sharing Routes

// POST /api/health/:id/share - Generate share link for health record
router.post('/:id/share', 
  strictLimiter,
  validateObjectId('id'), 
  healthController.shareHealthRecord
);

// GET /api/health/shared/:shareToken - Access shared health record (public route)
router.get('/shared/:shareToken', 
  generalLimiter,
  healthController.getSharedHealthRecord
);

// Data Export Routes

// GET /api/health/export/pdf - Export health data as PDF
router.get('/export/pdf', 
  strictLimiter,
  validateDateRange, 
  healthController.exportHealthDataPDF
);

// GET /api/health/export/csv - Export health data as CSV
router.get('/export/csv', 
  strictLimiter,
  validateDateRange, 
  healthController.exportHealthDataCSV
);

// Error handling middleware
router.use((error, req, res, next) => {
  logger.error('Health route error', {
    error: error.message,
    stack: error.stack,
    userId: req.user?.id,
    endpoint: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(error.errors).map(err => err.message)
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format'
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Duplicate entry detected'
    });
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

module.exports = router;