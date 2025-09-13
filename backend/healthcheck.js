#!/usr/bin/env node

/**
 * Docker health check script for the backend service
 * Performs comprehensive health checks on the application
 */

const http = require('http');
const { MongoClient } = require('mongodb');

// Configuration
const config = {
  port: process.env.PORT || 5000,
  host: process.env.HOST || 'localhost',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/sih_health_platform',
  timeout: 5000, // 5 seconds timeout
  maxRetries: 3
};

// Health check results
const healthStatus = {
  status: 'healthy',
  timestamp: new Date().toISOString(),
  checks: {
    server: { status: 'unknown', message: '', duration: 0 },
    database: { status: 'unknown', message: '', duration: 0 },
    memory: { status: 'unknown', message: '', usage: 0 },
    disk: { status: 'unknown', message: '', usage: 0 }
  },
  uptime: process.uptime(),
  version: process.env.npm_package_version || '1.0.0'
};

// Utility function to make HTTP requests with timeout
function makeRequest(options, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, data });
      });
    });

    req.on('error', reject);
    req.setTimeout(timeout, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

// Check server health
async function checkServer() {
  const startTime = Date.now();
  
  try {
    const response = await makeRequest({
      hostname: config.host,
      port: config.port,
      path: '/health',
      method: 'GET',
      timeout: config.timeout
    });

    const duration = Date.now() - startTime;
    
    if (response.statusCode === 200) {
      healthStatus.checks.server = {
        status: 'healthy',
        message: 'Server responding normally',
        duration
      };
    } else {
      healthStatus.checks.server = {
        status: 'unhealthy',
        message: `Server returned status ${response.statusCode}`,
        duration
      };
    }
  } catch (error) {
    healthStatus.checks.server = {
      status: 'unhealthy',
      message: `Server check failed: ${error.message}`,
      duration: Date.now() - startTime
    };
  }
}

// Check database connectivity
async function checkDatabase() {
  const startTime = Date.now();
  let client;
  
  try {
    client = new MongoClient(config.mongoUri, {
      serverSelectionTimeoutMS: config.timeout,
      connectTimeoutMS: config.timeout
    });

    await client.connect();
    
    // Perform a simple operation to verify connectivity
    const db = client.db();
    await db.admin().ping();
    
    const duration = Date.now() - startTime;
    
    healthStatus.checks.database = {
      status: 'healthy',
      message: 'Database connection successful',
      duration
    };
  } catch (error) {
    healthStatus.checks.database = {
      status: 'unhealthy',
      message: `Database check failed: ${error.message}`,
      duration: Date.now() - startTime
    };
  } finally {
    if (client) {
      try {
        await client.close();
      } catch (closeError) {
        console.error('Error closing database connection:', closeError);
      }
    }
  }
}

// Check memory usage
function checkMemory() {
  try {
    const memUsage = process.memoryUsage();
    const totalMemory = memUsage.heapTotal;
    const usedMemory = memUsage.heapUsed;
    const memoryUsagePercent = (usedMemory / totalMemory) * 100;
    
    // Consider memory unhealthy if usage is above 90%
    const isHealthy = memoryUsagePercent < 90;
    
    healthStatus.checks.memory = {
      status: isHealthy ? 'healthy' : 'unhealthy',
      message: `Memory usage: ${memoryUsagePercent.toFixed(2)}%`,
      usage: memoryUsagePercent,
      details: {
        heapUsed: Math.round(usedMemory / 1024 / 1024), // MB
        heapTotal: Math.round(totalMemory / 1024 / 1024), // MB
        external: Math.round(memUsage.external / 1024 / 1024), // MB
        rss: Math.round(memUsage.rss / 1024 / 1024) // MB
      }
    };
  } catch (error) {
    healthStatus.checks.memory = {
      status: 'unhealthy',
      message: `Memory check failed: ${error.message}`,
      usage: 0
    };
  }
}

// Check disk space (simplified for container environment)
function checkDisk() {
  try {
    const fs = require('fs');
    const stats = fs.statSync('.');
    
    // In a container, this is a simplified check
    // In production, you might want to check actual disk usage
    healthStatus.checks.disk = {
      status: 'healthy',
      message: 'Disk access normal',
      usage: 0 // Placeholder - implement actual disk usage check if needed
    };
  } catch (error) {
    healthStatus.checks.disk = {
      status: 'unhealthy',
      message: `Disk check failed: ${error.message}`,
      usage: 100
    };
  }
}

// Determine overall health status
function determineOverallHealth() {
  const checks = Object.values(healthStatus.checks);
  const unhealthyChecks = checks.filter(check => check.status === 'unhealthy');
  
  if (unhealthyChecks.length === 0) {
    healthStatus.status = 'healthy';
  } else if (unhealthyChecks.length === checks.length) {
    healthStatus.status = 'unhealthy';
  } else {
    healthStatus.status = 'degraded';
  }
}

// Main health check function
async function performHealthCheck() {
  console.log('Starting health check...');
  
  try {
    // Run all health checks in parallel for faster execution
    await Promise.all([
      checkServer(),
      checkDatabase()
    ]);
    
    // Run synchronous checks
    checkMemory();
    checkDisk();
    
    // Determine overall health
    determineOverallHealth();
    
    // Log results
    console.log('Health check completed:', JSON.stringify(healthStatus, null, 2));
    
    // Exit with appropriate code
    if (healthStatus.status === 'healthy') {
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (error) {
    console.error('Health check failed:', error);
    process.exit(1);
  }
}

// Handle timeout
const timeoutId = setTimeout(() => {
  console.error('Health check timed out');
  process.exit(1);
}, config.timeout * 2); // Double the timeout for safety

// Cleanup timeout on exit
process.on('exit', () => {
  clearTimeout(timeoutId);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception during health check:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection during health check:', reason);
  process.exit(1);
});

// Run the health check
if (require.main === module) {
  performHealthCheck();
}

module.exports = {
  performHealthCheck,
  checkServer,
  checkDatabase,
  checkMemory,
  checkDisk
};