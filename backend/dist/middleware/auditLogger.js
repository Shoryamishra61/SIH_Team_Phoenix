const logger = require('../utils/logger');

const auditLogger = (req, res, next) => {
  const start = Date.now();
  
  // Log the request
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.path} - ${res.statusCode}`, {
      duration: `${duration}ms`,
      statusCode: res.statusCode
    });
    originalEnd.call(this, chunk, encoding);
  };

  next();
};

module.exports = auditLogger;
