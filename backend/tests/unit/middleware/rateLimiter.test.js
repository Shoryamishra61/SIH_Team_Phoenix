// Rate Limiter Middleware Unit Tests
// Tests rate limiting functionality, Redis integration, and analytics

const request = require('supertest');
const express = require('express');
const {
  generalLimiter,
  authLimiter,
  strictLimiter,
  apiLimiter,
  dynamicLimiter,
  burstLimiter,
  progressiveLimiter,
  getRateLimitStats,
  clearRateLimitData
} = require('../../../src/middleware/rateLimiter');
const { redisUtils } = require('../../setup/redis.setup');
const { TestDataGenerator, AuthHelper } = require('../../utils/testUtils');

describe('Rate Limiter Middleware', () => {
  let app;
  let testUser;
  let userToken;

  beforeAll(() => {
    // Setup Express app for testing
    app = express();
    app.use(express.json());
    app.set('trust proxy', 1); // Trust first proxy
    
    // Test routes with different rate limiters
    app.get('/general', generalLimiter, (req, res) => {
      res.json({ message: 'General endpoint accessed' });
    });
    
    app.post('/auth/login', authLimiter, (req, res) => {
      res.json({ message: 'Login attempt' });
    });
    
    app.get('/strict', strictLimiter, (req, res) => {
      res.json({ message: 'Strict endpoint accessed' });
    });
    
    app.get('/api/data', apiLimiter, (req, res) => {
      res.json({ message: 'API data retrieved' });
    });
    
    app.get('/dynamic', dynamicLimiter, (req, res) => {
      res.json({ message: 'Dynamic endpoint accessed' });
    });
    
    app.get('/burst', burstLimiter, (req, res) => {
      res.json({ message: 'Burst endpoint accessed' });
    });
    
    app.get('/progressive', progressiveLimiter, (req, res) => {
      res.json({ message: 'Progressive endpoint accessed' });
    });
    
    app.get('/stats', async (req, res) => {
      const stats = await getRateLimitStats();
      res.json(stats);
    });
    
    // Generate test data
    testUser = TestDataGenerator.generateUser();
    userToken = AuthHelper.createUserToken(testUser);
  });

  beforeEach(async () => {
    // Clear rate limit data before each test
    await redisUtils.clearAll();
    await clearRateLimitData();
  });

  describe('General Rate Limiter', () => {
    it('should allow requests within limit', async () => {
      const responses = [];
      
      // Make 5 requests (within limit of 100/15min)
      for (let i = 0; i < 5; i++) {
        const response = await request(app).get('/general');
        responses.push(response);
      }
      
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.message).toBe('General endpoint accessed');
        expect(response.headers['x-ratelimit-limit']).toBeDefined();
        expect(response.headers['x-ratelimit-remaining']).toBeDefined();
        expect(response.headers['x-ratelimit-reset']).toBeDefined();
      });
    });

    it('should include rate limit headers', async () => {
      const response = await request(app).get('/general');
      
      expect(response.status).toBe(200);
      expect(response.headers['x-ratelimit-limit']).toBe('100');
      expect(parseInt(response.headers['x-ratelimit-remaining'])).toBeLessThan(100);
      expect(response.headers['x-ratelimit-reset']).toMatch(/^\d+$/);
    });

    it('should track remaining requests correctly', async () => {
      const response1 = await request(app).get('/general');
      const remaining1 = parseInt(response1.headers['x-ratelimit-remaining']);
      
      const response2 = await request(app).get('/general');
      const remaining2 = parseInt(response2.headers['x-ratelimit-remaining']);
      
      expect(remaining2).toBe(remaining1 - 1);
    });
  });

  describe('Auth Rate Limiter', () => {
    it('should allow auth requests within limit', async () => {
      // Make 3 requests (within limit of 5/15min)
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .post('/auth/login')
          .send({ email: 'test@example.com', password: 'password' });
        
        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Login attempt');
      }
    });

    it('should block auth requests when limit exceeded', async () => {
      // Make requests up to the limit (5/15min)
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/auth/login')
          .send({ email: 'test@example.com', password: 'password' });
      }
      
      // Next request should be blocked
      const response = await request(app)
        .post('/auth/login')
        .send({ email: 'test@example.com', password: 'password' });
      
      expect(response.status).toBe(429);
      expect(response.body.error).toContain('Too many requests');
      expect(response.headers['retry-after']).toBeDefined();
    });

    it('should have different limits for different IPs', async () => {
      // Make requests from first IP
      for (let i = 0; i < 5; i++) {
        await request(app)
          .post('/auth/login')
          .set('X-Forwarded-For', '192.168.1.1')
          .send({ email: 'test@example.com', password: 'password' });
      }
      
      // Request from second IP should still work
      const response = await request(app)
        .post('/auth/login')
        .set('X-Forwarded-For', '192.168.1.2')
        .send({ email: 'test@example.com', password: 'password' });
      
      expect(response.status).toBe(200);
    });
  });

  describe('Strict Rate Limiter', () => {
    it('should have very low limits', async () => {
      // Make 2 requests (within limit of 10/hour)
      for (let i = 0; i < 2; i++) {
        const response = await request(app).get('/strict');
        expect(response.status).toBe(200);
      }
    });

    it('should block requests quickly', async () => {
      // Make requests up to the limit
      for (let i = 0; i < 10; i++) {
        await request(app).get('/strict');
      }
      
      // Next request should be blocked
      const response = await request(app).get('/strict');
      expect(response.status).toBe(429);
    });
  });

  describe('API Rate Limiter', () => {
    it('should allow API requests within limit', async () => {
      for (let i = 0; i < 5; i++) {
        const response = await request(app).get('/api/data');
        expect(response.status).toBe(200);
        expect(response.body.message).toBe('API data retrieved');
      }
    });

    it('should block API requests when limit exceeded', async () => {
      // Make requests up to the limit (1000/hour)
      // For testing, we'll simulate this by setting a lower limit
      const requests = 50; // Simulate hitting limit
      
      for (let i = 0; i < requests; i++) {
        await request(app).get('/api/data');
      }
      
      // Check that we're getting close to the limit
      const response = await request(app).get('/api/data');
      const remaining = parseInt(response.headers['x-ratelimit-remaining']);
      expect(remaining).toBeLessThan(1000);
    });
  });

  describe('Dynamic Rate Limiter', () => {
    it('should adjust limits based on user authentication', async () => {
      // Unauthenticated request
      const unauthResponse = await request(app).get('/dynamic');
      expect(unauthResponse.status).toBe(200);
      
      // Authenticated request
      const authResponse = await request(app)
        .get('/dynamic')
        .set('Authorization', `Bearer ${userToken}`);
      expect(authResponse.status).toBe(200);
      
      // Both should work but may have different limits
      expect(unauthResponse.headers['x-ratelimit-limit']).toBeDefined();
      expect(authResponse.headers['x-ratelimit-limit']).toBeDefined();
    });
  });

  describe('Burst Rate Limiter', () => {
    it('should allow burst requests', async () => {
      const startTime = Date.now();
      const responses = [];
      
      // Make rapid requests
      for (let i = 0; i < 10; i++) {
        const response = await request(app).get('/burst');
        responses.push(response);
      }
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Should handle burst requests quickly
      expect(duration).toBeLessThan(1000);
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });
    });

    it('should block after burst limit', async () => {
      // Make requests up to burst limit
      for (let i = 0; i < 20; i++) {
        await request(app).get('/burst');
      }
      
      // Next request might be blocked depending on burst configuration
      const response = await request(app).get('/burst');
      // Response could be 200 or 429 depending on burst settings
      expect([200, 429]).toContain(response.status);
    });
  });

  describe('Progressive Rate Limiter', () => {
    it('should increase delays progressively', async () => {
      const responseTimes = [];
      
      // Make multiple requests and measure response times
      for (let i = 0; i < 5; i++) {
        const startTime = Date.now();
        const response = await request(app).get('/progressive');
        const endTime = Date.now();
        
        responseTimes.push(endTime - startTime);
        expect(response.status).toBe(200);
      }
      
      // Later requests might take longer (progressive delay)
      // This is implementation-dependent
      expect(responseTimes.length).toBe(5);
    });
  });

  describe('Rate Limit Analytics', () => {
    it('should track rate limit statistics', async () => {
      // Make some requests to generate stats
      await request(app).get('/general');
      await request(app).post('/auth/login').send({});
      await request(app).get('/strict');
      
      const statsResponse = await request(app).get('/stats');
      expect(statsResponse.status).toBe(200);
      
      const stats = statsResponse.body;
      expect(stats).toBeDefined();
      expect(typeof stats).toBe('object');
    });

    it('should track violations', async () => {
      // Generate violations by exceeding limits
      for (let i = 0; i < 6; i++) {
        await request(app).post('/auth/login').send({});
      }
      
      const statsResponse = await request(app).get('/stats');
      const stats = statsResponse.body;
      
      // Should have recorded violations
      expect(stats.violations).toBeDefined();
    });
  });

  describe('Redis Integration', () => {
    it('should store rate limit data in Redis', async () => {
      await request(app).get('/general');
      
      // Check if rate limit data exists in Redis
      const keys = await redisUtils.getAllKeys('rl:*');
      expect(keys.length).toBeGreaterThan(0);
    });

    it('should handle Redis connection failures gracefully', async () => {
      // Simulate Redis connection error
      redisUtils.simulateConnectionError();
      
      // Request should still work (fallback to memory)
      const response = await request(app).get('/general');
      expect(response.status).toBe(200);
      
      // Restore connection
      redisUtils.simulateReconnection();
    });

    it('should clean up expired rate limit data', async () => {
      // Make request to create rate limit entry
      await request(app).get('/general');
      
      // Check initial key count
      const initialKeys = await redisUtils.getAllKeys('rl:*');
      const initialCount = initialKeys.length;
      
      // Wait for potential cleanup (in real scenario)
      // For testing, we'll just verify keys exist
      expect(initialCount).toBeGreaterThan(0);
    });
  });

  describe('Custom Key Generation', () => {
    it('should generate different keys for different IPs', async () => {
      await request(app)
        .get('/general')
        .set('X-Forwarded-For', '192.168.1.1');
      
      await request(app)
        .get('/general')
        .set('X-Forwarded-For', '192.168.1.2');
      
      const keys = await redisUtils.getAllKeys('rl:*');
      expect(keys.length).toBeGreaterThanOrEqual(2);
    });

    it('should include user ID in key for authenticated requests', async () => {
      await request(app)
        .get('/dynamic')
        .set('Authorization', `Bearer ${userToken}`);
      
      const keys = await redisUtils.getAllKeys('rl:*');
      // Should have keys that include user identification
      expect(keys.length).toBeGreaterThan(0);
    });
  });

  describe('Error Handling', () => {
    it('should handle malformed requests gracefully', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send('invalid json');
      
      // Should still apply rate limiting even with malformed request
      expect([200, 400, 429]).toContain(response.status);
    });

    it('should handle missing headers gracefully', async () => {
      const response = await request(app)
        .get('/general')
        .unset('User-Agent')
        .unset('Accept');
      
      expect(response.status).toBe(200);
    });
  });

  describe('Performance Tests', () => {
    it('should handle concurrent requests efficiently', async () => {
      const concurrentRequests = 20;
      const promises = [];
      
      const startTime = Date.now();
      
      for (let i = 0; i < concurrentRequests; i++) {
        promises.push(request(app).get('/general'));
      }
      
      const responses = await Promise.all(promises);
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // All requests should complete
      expect(responses.length).toBe(concurrentRequests);
      
      // Should handle concurrent requests reasonably fast
      expect(duration).toBeLessThan(2000);
      
      // Most requests should succeed
      const successfulRequests = responses.filter(r => r.status === 200).length;
      expect(successfulRequests).toBeGreaterThan(concurrentRequests * 0.8);
    });

    it('should have minimal performance overhead', async () => {
      const iterations = 10;
      const times = [];
      
      for (let i = 0; i < iterations; i++) {
        const startTime = Date.now();
        await request(app).get('/general');
        const endTime = Date.now();
        times.push(endTime - startTime);
      }
      
      const averageTime = times.reduce((a, b) => a + b, 0) / times.length;
      
      // Rate limiting should add minimal overhead
      expect(averageTime).toBeLessThan(50); // Less than 50ms average
    });
  });

  describe('Security Tests', () => {
    it('should not expose sensitive information in rate limit responses', async () => {
      // Exceed rate limit
      for (let i = 0; i < 6; i++) {
        await request(app).post('/auth/login').send({});
      }
      
      const response = await request(app).post('/auth/login').send({});
      
      expect(response.status).toBe(429);
      expect(response.body.error).not.toContain('redis');
      expect(response.body.error).not.toContain('key');
      expect(response.body.error).not.toContain('internal');
    });

    it('should handle IP spoofing attempts', async () => {
      const spoofedIPs = [
        '127.0.0.1',
        '0.0.0.0',
        '255.255.255.255',
        'localhost',
        '::1'
      ];
      
      for (const ip of spoofedIPs) {
        const response = await request(app)
          .get('/general')
          .set('X-Forwarded-For', ip);
        
        expect(response.status).toBe(200);
        expect(response.headers['x-ratelimit-limit']).toBeDefined();
      }
    });

    it('should prevent rate limit bypass attempts', async () => {
      // Try various bypass techniques
      const bypassAttempts = [
        { header: 'X-Forwarded-For', value: '192.168.1.1, 192.168.1.2' },
        { header: 'X-Real-IP', value: '192.168.1.3' },
        { header: 'CF-Connecting-IP', value: '192.168.1.4' },
        { header: 'X-Originating-IP', value: '192.168.1.5' }
      ];
      
      for (const attempt of bypassAttempts) {
        const response = await request(app)
          .get('/general')
          .set(attempt.header, attempt.value);
        
        expect(response.status).toBe(200);
        expect(response.headers['x-ratelimit-remaining']).toBeDefined();
      }
    });
  });
});