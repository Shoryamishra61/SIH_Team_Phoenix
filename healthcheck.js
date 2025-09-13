#!/usr/bin/env node

/**
 * Docker Health Check Script
 * Performs comprehensive health checks for the Health Management System
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

// Configuration
const config = {
  backend: {
    port: process.env.PORT || 3000,
    path: '/api/health',
    timeout: 5000
  },
  frontend: {
    port: process.env.FRONTEND_PORT || 3001,
    path: '/',
    timeout: 3000
  },
  mongodb: {
    enabled: !!process.env.MONGODB_URI,
    timeout: 3000
  },
  redis: {
    enabled: !!process.env.REDIS_URL,
    timeout: 3000
  }
};

/**
 * Make HTTP request with timeout
 */
function makeRequest(options) {
  return new Promise((resolve, reject) => {
    const client = options.protocol === 'https:' ? https : http;
    
    const req = client.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data
        });
      });
    });
    
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    req.setTimeout(options.timeout || 5000);
    req.end();
  });
}

/**
 * Check backend health
 */
async function checkBackend() {
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: config.backend.port,
      path: config.backend.path,
      method: 'GET',
      timeout: config.backend.timeout,
      headers: {
        'User-Agent': 'Docker-HealthCheck/1.0'
      }
    });
    
    if (response.statusCode !== 200) {
      throw new Error(`Backend returned status ${response.statusCode}`);
    }
    
    // Parse health response
    let healthData;
    try {
      healthData = JSON.parse(response.body);
    } catch (e) {
      throw new Error('Invalid JSON response from backend');
    }
    
    // Check health status
    if (healthData.status !== 'healthy') {
      throw new Error(`Backend status: ${healthData.status}`);
    }
    
    // Check critical services
    if (healthData.services) {
      const criticalServices = ['database', 'cache'];
      for (const service of criticalServices) {
        if (healthData.services[service] && healthData.services[service].status !== 'healthy') {
          throw new Error(`Critical service ${service} is unhealthy: ${healthData.services[service].status}`);
        }
      }
    }
    
    return {
      status: 'healthy',
      responseTime: response.headers['x-response-time'] || 'unknown',
      uptime: healthData.uptime || 'unknown',
      services: healthData.services || {}
    };
    
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
}

/**
 * Check frontend health
 */
async function checkFrontend() {
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: config.frontend.port,
      path: config.frontend.path,
      method: 'GET',
      timeout: config.frontend.timeout,
      headers: {
        'User-Agent': 'Docker-HealthCheck/1.0'
      }
    });
    
    if (response.statusCode !== 200) {
      throw new Error(`Frontend returned status ${response.statusCode}`);
    }
    
    // Check if response contains expected content
    if (!response.body.includes('<html') && !response.body.includes('<!DOCTYPE')) {
      throw new Error('Frontend response does not appear to be HTML');
    }
    
    return {
      status: 'healthy',
      contentLength: response.body.length
    };
    
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
}

/**
 * Check MongoDB connection
 */
async function checkMongoDB() {
  if (!config.mongodb.enabled) {
    return { status: 'disabled' };
  }
  
  try {
    // Use the backend's health endpoint to check MongoDB
    const response = await makeRequest({
      hostname: 'localhost',
      port: config.backend.port,
      path: '/api/health/database',
      method: 'GET',
      timeout: config.mongodb.timeout,
      headers: {
        'User-Agent': 'Docker-HealthCheck/1.0'
      }
    });
    
    if (response.statusCode !== 200) {
      throw new Error(`Database health check returned status ${response.statusCode}`);
    }
    
    const healthData = JSON.parse(response.body);
    
    if (healthData.status !== 'healthy') {
      throw new Error(`Database status: ${healthData.status}`);
    }
    
    return {
      status: 'healthy',
      responseTime: healthData.responseTime || 'unknown',
      collections: healthData.collections || 'unknown'
    };
    
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
}

/**
 * Check Redis connection
 */
async function checkRedis() {
  if (!config.redis.enabled) {
    return { status: 'disabled' };
  }
  
  try {
    // Use the backend's health endpoint to check Redis
    const response = await makeRequest({
      hostname: 'localhost',
      port: config.backend.port,
      path: '/api/health/cache',
      method: 'GET',
      timeout: config.redis.timeout,
      headers: {
        'User-Agent': 'Docker-HealthCheck/1.0'
      }
    });
    
    if (response.statusCode !== 200) {
      throw new Error(`Cache health check returned status ${response.statusCode}`);
    }
    
    const healthData = JSON.parse(response.body);
    
    if (healthData.status !== 'healthy') {
      throw new Error(`Cache status: ${healthData.status}`);
    }
    
    return {
      status: 'healthy',
      responseTime: healthData.responseTime || 'unknown',
      memory: healthData.memory || 'unknown'
    };
    
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
}

/**
 * Check system resources
 */
function checkSystemResources() {
  try {
    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    // Convert to MB
    const memoryMB = {
      rss: Math.round(memUsage.rss / 1024 / 1024),
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
      external: Math.round(memUsage.external / 1024 / 1024)
    };
    
    // Check for memory issues
    const memoryWarningThreshold = 512; // MB
    const memoryCriticalThreshold = 1024; // MB
    
    let memoryStatus = 'healthy';
    if (memoryMB.rss > memoryCriticalThreshold) {
      memoryStatus = 'critical';
    } else if (memoryMB.rss > memoryWarningThreshold) {
      memoryStatus = 'warning';
    }
    
    return {
      status: memoryStatus,
      memory: memoryMB,
      uptime: Math.round(process.uptime()),
      nodeVersion: process.version,
      platform: process.platform,
      arch: process.arch
    };
    
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message
    };
  }
}

/**
 * Main health check function
 */
async function performHealthCheck() {
  const startTime = Date.now();
  
  console.log('🏥 Starting health check...');
  
  // Run all health checks in parallel
  const [backend, frontend, mongodb, redis, system] = await Promise.all([
    checkBackend(),
    checkFrontend(),
    checkMongoDB(),
    checkRedis(),
    Promise.resolve(checkSystemResources())
  ]);
  
  const totalTime = Date.now() - startTime;
  
  // Determine overall health status
  const criticalServices = [backend, mongodb];
  const optionalServices = [frontend, redis];
  
  let overallStatus = 'healthy';
  let failedCritical = [];
  let failedOptional = [];
  
  // Check critical services
  criticalServices.forEach((service, index) => {
    const serviceName = ['backend', 'mongodb'][index];
    if (service.status === 'unhealthy') {
      overallStatus = 'unhealthy';
      failedCritical.push(serviceName);
    }
  });
  
  // Check optional services
  optionalServices.forEach((service, index) => {
    const serviceName = ['frontend', 'redis'][index];
    if (service.status === 'unhealthy') {
      if (overallStatus === 'healthy') {
        overallStatus = 'degraded';
      }
      failedOptional.push(serviceName);
    }
  });
  
  // Check system resources
  if (system.status === 'critical') {
    overallStatus = 'unhealthy';
    failedCritical.push('system-resources');
  } else if (system.status === 'warning' && overallStatus === 'healthy') {
    overallStatus = 'degraded';
  }
  
  const healthReport = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    checkDuration: `${totalTime}ms`,
    services: {
      backend,
      frontend,
      mongodb,
      redis,
      system
    },
    summary: {
      total: 5,
      healthy: Object.values({ backend, frontend, mongodb, redis, system })
        .filter(s => s.status === 'healthy').length,
      unhealthy: Object.values({ backend, frontend, mongodb, redis, system })
        .filter(s => s.status === 'unhealthy').length,
      disabled: Object.values({ backend, frontend, mongodb, redis, system })
        .filter(s => s.status === 'disabled').length
    }
  };
  
  // Log results
  console.log(`📊 Health Check Results (${totalTime}ms):`);
  console.log(`   Overall Status: ${overallStatus.toUpperCase()}`);
  console.log(`   Backend: ${backend.status}`);
  console.log(`   Frontend: ${frontend.status}`);
  console.log(`   MongoDB: ${mongodb.status}`);
  console.log(`   Redis: ${redis.status}`);
  console.log(`   System: ${system.status}`);
  
  if (failedCritical.length > 0) {
    console.log(`❌ Critical services failed: ${failedCritical.join(', ')}`);
  }
  
  if (failedOptional.length > 0) {
    console.log(`⚠️  Optional services failed: ${failedOptional.join(', ')}`);
  }
  
  // Return appropriate exit code
  if (overallStatus === 'unhealthy') {
    console.log('💀 Health check FAILED');
    process.exit(1);
  } else if (overallStatus === 'degraded') {
    console.log('⚠️  Health check DEGRADED');
    process.exit(0); // Still considered healthy for Docker
  } else {
    console.log('✅ Health check PASSED');
    process.exit(0);
  }
}

// Handle errors
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception during health check:', error.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled rejection during health check:', reason);
  process.exit(1);
});

// Set timeout for entire health check
setTimeout(() => {
  console.error('❌ Health check timed out after 30 seconds');
  process.exit(1);
}, 30000);

// Run health check
performHealthCheck().catch((error) => {
  console.error('❌ Health check failed:', error.message);
  process.exit(1);
});