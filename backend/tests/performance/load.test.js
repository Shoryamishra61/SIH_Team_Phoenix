// Performance and Load Testing Suite
// Tests system performance under various load conditions

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/app');
const User = require('../../src/models/User');
const HealthRecord = require('../../src/models/HealthRecord');
const Patient = require('../../src/models/Patient');
const { TestDataGenerator, AuthHelper } = require('../utils/testUtils');
const { setupTestDatabase, clearDatabase } = require('../setup/database.setup');
const { redisUtils } = require('../setup/redis.setup');

// Performance test configuration
const PERFORMANCE_CONFIG = {
  CONCURRENT_USERS: 50,
  REQUESTS_PER_USER: 10,
  MAX_RESPONSE_TIME: 2000, // 2 seconds
  MAX_DB_QUERY_TIME: 500,  // 500ms
  MIN_THROUGHPUT: 100,     // requests per second
  MEMORY_THRESHOLD: 512,   // MB
  CPU_THRESHOLD: 80        // percentage
};

describe('Performance and Load Tests', () => {
  let testUsers = [];
  let userTokens = [];

  beforeAll(async () => {
    await setupTestDatabase();
    
    // Create test users for load testing
    console.log('Setting up test users for performance testing...');
    const userPromises = [];
    
    for (let i = 0; i < PERFORMANCE_CONFIG.CONCURRENT_USERS; i++) {
      const userData = TestDataGenerator.generateUser();
      const hashedPassword = await AuthHelper.hashPassword(userData.password);
      
      userPromises.push(
        User.create({
          ...userData,
          password: hashedPassword,
          isVerified: true,
          email: `testuser${i}@example.com`
        })
      );
    }
    
    testUsers = await Promise.all(userPromises);
    userTokens = testUsers.map(user => AuthHelper.createUserToken(user));
    
    console.log(`Created ${testUsers.length} test users`);
  }, 30000); // Extended timeout for setup

  beforeEach(async () => {
    await redisUtils.clearAll();
  });

  afterAll(async () => {
    await clearDatabase();
    await mongoose.connection.close();
  });

  describe('Authentication Performance Tests', () => {
    it('should handle concurrent login requests efficiently', async () => {
      const startTime = Date.now();
      const loginPromises = [];
      
      // Create concurrent login requests
      for (let i = 0; i < PERFORMANCE_CONFIG.CONCURRENT_USERS; i++) {
        const user = testUsers[i];
        loginPromises.push(
          request(app)
            .post('/api/auth/login')
            .send({
              email: user.email,
              password: 'SecurePass123!' // Default test password
            })
        );
      }
      
      const responses = await Promise.all(loginPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      // Performance assertions
      const successfulLogins = responses.filter(r => r.status === 200).length;
      const throughput = (successfulLogins / totalTime) * 1000; // requests per second
      
      expect(successfulLogins).toBeGreaterThan(PERFORMANCE_CONFIG.CONCURRENT_USERS * 0.9);
      expect(totalTime).toBeLessThan(PERFORMANCE_CONFIG.MAX_RESPONSE_TIME * 2);
      expect(throughput).toBeGreaterThan(PERFORMANCE_CONFIG.MIN_THROUGHPUT / 2);
      
      console.log(`Login Performance: ${successfulLogins} logins in ${totalTime}ms (${throughput.toFixed(2)} req/s)`);
    });

    it('should handle JWT token validation under load', async () => {
      const startTime = Date.now();
      const profilePromises = [];
      
      // Create concurrent profile requests
      for (let i = 0; i < PERFORMANCE_CONFIG.CONCURRENT_USERS; i++) {
        profilePromises.push(
          request(app)
            .get('/api/auth/profile')
            .set('Authorization', `Bearer ${userTokens[i]}`)
        );
      }
      
      const responses = await Promise.all(profilePromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      const successfulRequests = responses.filter(r => r.status === 200).length;
      const throughput = (successfulRequests / totalTime) * 1000;
      
      expect(successfulRequests).toBe(PERFORMANCE_CONFIG.CONCURRENT_USERS);
      expect(totalTime).toBeLessThan(PERFORMANCE_CONFIG.MAX_RESPONSE_TIME);
      expect(throughput).toBeGreaterThan(PERFORMANCE_CONFIG.MIN_THROUGHPUT);
      
      console.log(`JWT Validation Performance: ${successfulRequests} validations in ${totalTime}ms (${throughput.toFixed(2)} req/s)`);
    });
  });

  describe('Health Records Performance Tests', () => {
    it('should handle concurrent health record creation', async () => {
      const startTime = Date.now();
      const createPromises = [];
      
      // Create multiple health records per user concurrently
      for (let userIndex = 0; userIndex < Math.min(10, testUsers.length); userIndex++) {
        for (let recordIndex = 0; recordIndex < PERFORMANCE_CONFIG.REQUESTS_PER_USER; recordIndex++) {
          const healthRecord = TestDataGenerator.generateHealthRecord(testUsers[userIndex]._id);
          
          createPromises.push(
            request(app)
              .post('/api/health-records')
              .set('Authorization', `Bearer ${userTokens[userIndex]}`)
              .send(healthRecord)
          );
        }
      }
      
      const responses = await Promise.all(createPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      const successfulCreations = responses.filter(r => r.status === 201).length;
      const throughput = (successfulCreations / totalTime) * 1000;
      
      expect(successfulCreations).toBeGreaterThan(createPromises.length * 0.8);
      expect(throughput).toBeGreaterThan(10); // At least 10 records per second
      
      console.log(`Health Record Creation: ${successfulCreations} records in ${totalTime}ms (${throughput.toFixed(2)} req/s)`);
    });

    it('should efficiently retrieve health records with pagination', async () => {
      // First, create some test data
      const user = testUsers[0];
      const token = userTokens[0];
      
      // Create 100 health records for testing pagination
      const createPromises = [];
      for (let i = 0; i < 100; i++) {
        const record = TestDataGenerator.generateHealthRecord(user._id);
        record.recordDate = new Date(Date.now() - (i * 60 * 60 * 1000));
        createPromises.push(
          HealthRecord.create(record)
        );
      }
      await Promise.all(createPromises);
      
      // Test pagination performance
      const startTime = Date.now();
      const paginationPromises = [];
      
      // Simulate multiple users paginating through data
      for (let page = 1; page <= 10; page++) {
        paginationPromises.push(
          request(app)
            .get(`/api/health-records?page=${page}&limit=10&sortBy=recordDate&sortOrder=desc`)
            .set('Authorization', `Bearer ${token}`)
        );
      }
      
      const responses = await Promise.all(paginationPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      const successfulRequests = responses.filter(r => r.status === 200).length;
      const avgResponseTime = totalTime / successfulRequests;
      
      expect(successfulRequests).toBe(10);
      expect(avgResponseTime).toBeLessThan(PERFORMANCE_CONFIG.MAX_RESPONSE_TIME / 4);
      
      console.log(`Pagination Performance: ${successfulRequests} pages in ${totalTime}ms (avg: ${avgResponseTime.toFixed(2)}ms per page)`);
    });

    it('should handle analytics computation efficiently', async () => {
      const user = testUsers[0];
      const token = userTokens[0];
      
      // Create substantial dataset for analytics
      const records = [];
      for (let i = 0; i < 200; i++) {
        const record = TestDataGenerator.generateHealthRecord(user._id);
        record.recordDate = new Date(Date.now() - (i * 24 * 60 * 60 * 1000)); // Daily records
        records.push(record);
      }
      await HealthRecord.insertMany(records);
      
      // Test analytics performance
      const startTime = Date.now();
      
      const analyticsResponse = await request(app)
        .get('/api/health-records/analytics?period=6months')
        .set('Authorization', `Bearer ${token}`);
      
      const endTime = Date.now();
      const computationTime = endTime - startTime;
      
      expect(analyticsResponse.status).toBe(200);
      expect(computationTime).toBeLessThan(PERFORMANCE_CONFIG.MAX_RESPONSE_TIME);
      expect(analyticsResponse.body.data.analytics).toBeDefined();
      
      console.log(`Analytics Computation: ${computationTime}ms for 200 records`);
    });
  });

  describe('Database Performance Tests', () => {
    it('should maintain query performance under load', async () => {
      const queryPromises = [];
      const startTime = Date.now();
      
      // Simulate concurrent database queries
      for (let i = 0; i < 50; i++) {
        const userIndex = i % testUsers.length;
        const user = testUsers[userIndex];
        
        queryPromises.push(
          HealthRecord.find({ userId: user._id })
            .sort({ recordDate: -1 })
            .limit(10)
            .lean()
        );
      }
      
      const results = await Promise.all(queryPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      const avgQueryTime = totalTime / results.length;
      
      expect(results.length).toBe(50);
      expect(avgQueryTime).toBeLessThan(PERFORMANCE_CONFIG.MAX_DB_QUERY_TIME);
      
      console.log(`Database Query Performance: ${results.length} queries in ${totalTime}ms (avg: ${avgQueryTime.toFixed(2)}ms per query)`);
    });

    it('should handle bulk operations efficiently', async () => {
      const user = testUsers[0];
      const bulkData = [];
      
      // Prepare bulk insert data
      for (let i = 0; i < 1000; i++) {
        bulkData.push(TestDataGenerator.generateHealthRecord(user._id));
      }
      
      const startTime = Date.now();
      
      // Perform bulk insert
      const result = await HealthRecord.insertMany(bulkData, { ordered: false });
      
      const endTime = Date.now();
      const insertTime = endTime - startTime;
      const recordsPerSecond = (result.length / insertTime) * 1000;
      
      expect(result.length).toBe(1000);
      expect(recordsPerSecond).toBeGreaterThan(100); // At least 100 records per second
      
      console.log(`Bulk Insert Performance: ${result.length} records in ${insertTime}ms (${recordsPerSecond.toFixed(2)} records/s)`);
      
      // Test bulk update performance
      const updateStartTime = Date.now();
      
      const updateResult = await HealthRecord.updateMany(
        { userId: user._id },
        { $set: { updatedAt: new Date() } }
      );
      
      const updateEndTime = Date.now();
      const updateTime = updateEndTime - updateStartTime;
      
      expect(updateResult.modifiedCount).toBeGreaterThan(0);
      expect(updateTime).toBeLessThan(5000); // Should complete within 5 seconds
      
      console.log(`Bulk Update Performance: ${updateResult.modifiedCount} records updated in ${updateTime}ms`);
    });
  });

  describe('Cache Performance Tests', () => {
    it('should demonstrate cache effectiveness', async () => {
      const user = testUsers[0];
      const token = userTokens[0];
      
      // First request (cache miss)
      const firstRequestStart = Date.now();
      const firstResponse = await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${token}`);
      const firstRequestTime = Date.now() - firstRequestStart;
      
      expect(firstResponse.status).toBe(200);
      
      // Second request (should be cached)
      const secondRequestStart = Date.now();
      const secondResponse = await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${token}`);
      const secondRequestTime = Date.now() - secondRequestStart;
      
      expect(secondResponse.status).toBe(200);
      
      // Cache should significantly improve performance
      const improvementRatio = firstRequestTime / secondRequestTime;
      expect(improvementRatio).toBeGreaterThan(1.5); // At least 50% improvement
      
      console.log(`Cache Performance: First request: ${firstRequestTime}ms, Cached request: ${secondRequestTime}ms (${improvementRatio.toFixed(2)}x improvement)`);
    });

    it('should handle cache invalidation correctly', async () => {
      const user = testUsers[0];
      const token = userTokens[0];
      
      // Cache analytics
      await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${token}`);
      
      // Add new health record (should invalidate cache)
      const newRecord = TestDataGenerator.generateHealthRecord(user._id);
      await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${token}`)
        .send(newRecord);
      
      // Request analytics again (should be fresh data)
      const startTime = Date.now();
      const response = await request(app)
        .get('/api/health-records/analytics')
        .set('Authorization', `Bearer ${token}`);
      const responseTime = Date.now() - startTime;
      
      expect(response.status).toBe(200);
      // Should take longer than cached request but still be reasonable
      expect(responseTime).toBeLessThan(PERFORMANCE_CONFIG.MAX_RESPONSE_TIME);
      
      console.log(`Cache Invalidation: Fresh analytics computed in ${responseTime}ms`);
    });
  });

  describe('Rate Limiting Performance Tests', () => {
    it('should enforce rate limits without degrading performance', async () => {
      const user = testUsers[0];
      const token = userTokens[0];
      
      const requestPromises = [];
      const startTime = Date.now();
      
      // Send requests up to rate limit
      for (let i = 0; i < 100; i++) {
        requestPromises.push(
          request(app)
            .get('/api/auth/profile')
            .set('Authorization', `Bearer ${token}`)
        );
      }
      
      const responses = await Promise.all(requestPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      const successfulRequests = responses.filter(r => r.status === 200).length;
      const rateLimitedRequests = responses.filter(r => r.status === 429).length;
      
      expect(successfulRequests).toBeGreaterThan(0);
      expect(rateLimitedRequests).toBeGreaterThan(0); // Some should be rate limited
      expect(totalTime).toBeLessThan(10000); // Should complete within 10 seconds
      
      console.log(`Rate Limiting: ${successfulRequests} successful, ${rateLimitedRequests} rate limited in ${totalTime}ms`);
    });
  });

  describe('Memory and Resource Usage Tests', () => {
    it('should maintain reasonable memory usage under load', async () => {
      const initialMemory = process.memoryUsage();
      
      // Perform memory-intensive operations
      const promises = [];
      for (let i = 0; i < 20; i++) {
        const userIndex = i % testUsers.length;
        promises.push(
          request(app)
            .get('/api/health-records?limit=100')
            .set('Authorization', `Bearer ${userTokens[userIndex]}`)
        );
      }
      
      await Promise.all(promises);
      
      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }
      
      const finalMemory = process.memoryUsage();
      const memoryIncrease = (finalMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024; // MB
      
      expect(memoryIncrease).toBeLessThan(PERFORMANCE_CONFIG.MEMORY_THRESHOLD);
      
      console.log(`Memory Usage: Increased by ${memoryIncrease.toFixed(2)}MB`);
      console.log(`Final Memory: RSS: ${(finalMemory.rss / 1024 / 1024).toFixed(2)}MB, Heap: ${(finalMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
    });
  });

  describe('Stress Testing', () => {
    it('should handle extreme load gracefully', async () => {
      const STRESS_USERS = 20;
      const REQUESTS_PER_USER = 50;
      
      console.log(`Starting stress test: ${STRESS_USERS} users × ${REQUESTS_PER_USER} requests`);
      
      const startTime = Date.now();
      const allPromises = [];
      
      for (let userIndex = 0; userIndex < Math.min(STRESS_USERS, testUsers.length); userIndex++) {
        const userPromises = [];
        
        for (let requestIndex = 0; requestIndex < REQUESTS_PER_USER; requestIndex++) {
          // Mix different types of requests
          if (requestIndex % 3 === 0) {
            // Health record creation
            const record = TestDataGenerator.generateHealthRecord(testUsers[userIndex]._id);
            userPromises.push(
              request(app)
                .post('/api/health-records')
                .set('Authorization', `Bearer ${userTokens[userIndex]}`)
                .send(record)
            );
          } else if (requestIndex % 3 === 1) {
            // Health record retrieval
            userPromises.push(
              request(app)
                .get('/api/health-records?limit=10')
                .set('Authorization', `Bearer ${userTokens[userIndex]}`)
            );
          } else {
            // Profile access
            userPromises.push(
              request(app)
                .get('/api/auth/profile')
                .set('Authorization', `Bearer ${userTokens[userIndex]}`)
            );
          }
        }
        
        allPromises.push(...userPromises);
      }
      
      const responses = await Promise.all(allPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;
      
      const successfulRequests = responses.filter(r => r.status >= 200 && r.status < 300).length;
      const errorRequests = responses.filter(r => r.status >= 500).length;
      const throughput = (successfulRequests / totalTime) * 1000;
      
      // Stress test assertions - more lenient than normal performance tests
      expect(successfulRequests).toBeGreaterThan(allPromises.length * 0.7); // 70% success rate
      expect(errorRequests).toBeLessThan(allPromises.length * 0.1); // Less than 10% server errors
      expect(throughput).toBeGreaterThan(10); // At least 10 req/s under stress
      
      console.log(`Stress Test Results:`);
      console.log(`- Total Requests: ${allPromises.length}`);
      console.log(`- Successful: ${successfulRequests} (${((successfulRequests / allPromises.length) * 100).toFixed(1)}%)`);
      console.log(`- Server Errors: ${errorRequests} (${((errorRequests / allPromises.length) * 100).toFixed(1)}%)`);
      console.log(`- Total Time: ${totalTime}ms`);
      console.log(`- Throughput: ${throughput.toFixed(2)} req/s`);
    }, 60000); // Extended timeout for stress test
  });
});

// Helper function to measure execution time
function measureExecutionTime(fn) {
  return async (...args) => {
    const startTime = Date.now();
    const result = await fn(...args);
    const endTime = Date.now();
    return {
      result,
      executionTime: endTime - startTime
    };
  };
}

// Performance monitoring utilities
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      requests: 0,
      totalTime: 0,
      errors: 0,
      minTime: Infinity,
      maxTime: 0
    };
  }

  recordRequest(responseTime, isError = false) {
    this.metrics.requests++;
    this.metrics.totalTime += responseTime;
    this.metrics.minTime = Math.min(this.metrics.minTime, responseTime);
    this.metrics.maxTime = Math.max(this.metrics.maxTime, responseTime);
    
    if (isError) {
      this.metrics.errors++;
    }
  }

  getStats() {
    return {
      ...this.metrics,
      avgTime: this.metrics.totalTime / this.metrics.requests,
      errorRate: (this.metrics.errors / this.metrics.requests) * 100,
      throughput: (this.metrics.requests / this.metrics.totalTime) * 1000
    };
  }

  reset() {
    this.metrics = {
      requests: 0,
      totalTime: 0,
      errors: 0,
      minTime: Infinity,
      maxTime: 0
    };
  }
}

module.exports = {
  PERFORMANCE_CONFIG,
  PerformanceMonitor,
  measureExecutionTime
};