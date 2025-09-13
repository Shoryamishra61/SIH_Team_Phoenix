const winston = require('winston');
const path = require('path');
const fs = require('fs');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'nutriveda-backend' },
  transports: [
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({ 
      filename: path.join(logsDir, 'error.log'), 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    // Write all logs with level 'info' and below to combined.log
    new winston.transports.File({ 
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// Add console transport for development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

// Helper functions for structured logging
const loggers = {
  // General application logging
  info: (message, meta) => logger.info(message, meta),
  warn: (message, meta) => logger.warn(message, meta),
  error: (message, meta) => logger.error(message, meta),
  debug: (message, meta) => logger.debug(message, meta),
  
  // Audit logging for compliance
  audit: (action, userId, details) => {
    logger.info('AUDIT', {
      action,
      userId,
      details,
      timestamp: new Date().toISOString(),
      type: 'audit'
    });
  },
  
  // Security logging
  security: (event, details) => {
    logger.warn('SECURITY', {
      event,
      details,
      timestamp: new Date().toISOString(),
      type: 'security'
    });
  },
  
  // Performance logging
  performance: (operation, duration, details) => {
    logger.info('PERFORMANCE', {
      operation,
      duration,
      details,
      timestamp: new Date().toISOString(),
      type: 'performance'
    });
  }
};

module.exports = {
  logger,
  loggers,
  info: loggers.info,
  warn: loggers.warn,
  error: loggers.error,
  debug: loggers.debug,
  audit: loggers.audit,
  security: loggers.security,
  performance: loggers.performance
};