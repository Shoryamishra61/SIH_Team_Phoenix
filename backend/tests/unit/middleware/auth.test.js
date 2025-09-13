// Authentication Middleware Unit Tests
// Tests JWT validation, user authentication, and authorization

const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const { auth, authorize } = require('../../../src/middleware/auth');
const User = require('../../../src/models/User');
const { AuthHelper, TestDataGenerator } = require('../../utils/testUtils');

// Mock User model
jest.mock('../../../src/models/User');

describe('Authentication Middleware', () => {
  let app;
  let testUser;
  let validToken;
  let expiredToken;
  let invalidToken;

  beforeAll(() => {
    // Setup Express app for testing
    app = express();
    app.use(express.json());
    
    // Test routes
    app.get('/protected', auth, (req, res) => {
      res.json({ user: req.user, message: 'Access granted' });
    });
    
    app.get('/admin-only', auth, authorize(['admin']), (req, res) => {
      res.json({ message: 'Admin access granted' });
    });
    
    app.get('/doctor-or-admin', auth, authorize(['doctor', 'admin']), (req, res) => {
      res.json({ message: 'Doctor or admin access granted' });
    });
    
    // Generate test data
    testUser = TestDataGenerator.generateUser({
      _id: '507f1f77bcf86cd799439011',
      role: 'user'
    });
    
    // Create tokens
    validToken = AuthHelper.createUserToken(testUser);
    expiredToken = AuthHelper.createToken(testUser, '-1h'); // Expired 1 hour ago
    invalidToken = 'invalid.token.here';
  });

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock User.findById to return test user
    User.findById.mockResolvedValue(testUser);
  });

  describe('auth middleware', () => {
    describe('Valid authentication', () => {
      it('should authenticate user with valid token', async () => {
        const response = await request(app)
          .get('/protected')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(200);
        expect(response.body.user).toBeDefined();
        expect(response.body.user.id).toBe(testUser._id);
        expect(response.body.message).toBe('Access granted');
        expect(User.findById).toHaveBeenCalledWith(testUser._id);
      });

      it('should authenticate user with token in different header formats', async () => {
        // Test with 'bearer' (lowercase)
        const response1 = await request(app)
          .get('/protected')
          .set('Authorization', `bearer ${validToken}`);
        
        expect(response1.status).toBe(200);
        
        // Test with 'BEARER' (uppercase)
        const response2 = await request(app)
          .get('/protected')
          .set('Authorization', `BEARER ${validToken}`);
        
        expect(response2.status).toBe(200);
      });

      it('should set req.user with correct user data', async () => {
        const response = await request(app)
          .get('/protected')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(200);
        expect(response.body.user).toMatchObject({
          id: testUser._id,
          email: testUser.email,
          role: testUser.role
        });
      });
    });

    describe('Invalid authentication', () => {
      it('should reject request without authorization header', async () => {
        const response = await request(app).get('/protected');
        
        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Access denied. No token provided.');
      });

      it('should reject request with malformed authorization header', async () => {
        const response = await request(app)
          .get('/protected')
          .set('Authorization', 'InvalidFormat');
        
        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Access denied. Invalid token format.');
      });

      it('should reject request with invalid token', async () => {
        const response = await request(app)
          .get('/protected')
          .set('Authorization', `Bearer ${invalidToken}`);
        
        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Invalid token.');
      });

      it('should reject request with expired token', async () => {
        const response = await request(app)
          .get('/protected')
          .set('Authorization', `Bearer ${expiredToken}`);
        
        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Invalid token.');
      });

      it('should reject request when user not found in database', async () => {
        User.findById.mockResolvedValue(null);
        
        const response = await request(app)
          .get('/protected')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(401);
        expect(response.body.error).toBe('User not found.');
      });

      it('should reject request when user is inactive', async () => {
        User.findById.mockResolvedValue({ ...testUser, isActive: false });
        
        const response = await request(app)
          .get('/protected')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Account is inactive.');
      });

      it('should handle database errors gracefully', async () => {
        User.findById.mockRejectedValue(new Error('Database connection failed'));
        
        const response = await request(app)
          .get('/protected')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(500);
        expect(response.body.error).toBe('Server error during authentication.');
      });
    });

    describe('Token validation edge cases', () => {
      it('should handle token with extra spaces', async () => {
        const response = await request(app)
          .get('/protected')
          .set('Authorization', `  Bearer   ${validToken}  `);
        
        expect(response.status).toBe(200);
      });

      it('should reject empty token', async () => {
        const response = await request(app)
          .get('/protected')
          .set('Authorization', 'Bearer ');
        
        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Access denied. Invalid token format.');
      });

      it('should reject token with null payload', async () => {
        const nullToken = jwt.sign(null, process.env.JWT_SECRET || 'test-secret');
        
        const response = await request(app)
          .get('/protected')
          .set('Authorization', `Bearer ${nullToken}`);
        
        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Invalid token.');
      });
    });
  });

  describe('authorize middleware', () => {
    let adminUser, doctorUser;
    let adminToken, doctorToken;

    beforeAll(() => {
      adminUser = TestDataGenerator.generateUser({
        _id: '507f1f77bcf86cd799439012',
        role: 'admin'
      });
      
      doctorUser = TestDataGenerator.generateDoctor({
        _id: '507f1f77bcf86cd799439013',
        role: 'doctor'
      });
      
      adminToken = AuthHelper.createAdminToken(adminUser);
      doctorToken = AuthHelper.createDoctorToken(doctorUser);
    });

    describe('Role-based access control', () => {
      it('should allow admin access to admin-only route', async () => {
        User.findById.mockResolvedValue(adminUser);
        
        const response = await request(app)
          .get('/admin-only')
          .set('Authorization', `Bearer ${adminToken}`);
        
        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Admin access granted');
      });

      it('should deny user access to admin-only route', async () => {
        const response = await request(app)
          .get('/admin-only')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(403);
        expect(response.body.error).toBe('Access denied. Insufficient permissions.');
      });

      it('should allow doctor access to doctor-or-admin route', async () => {
        User.findById.mockResolvedValue(doctorUser);
        
        const response = await request(app)
          .get('/doctor-or-admin')
          .set('Authorization', `Bearer ${doctorToken}`);
        
        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Doctor or admin access granted');
      });

      it('should allow admin access to doctor-or-admin route', async () => {
        User.findById.mockResolvedValue(adminUser);
        
        const response = await request(app)
          .get('/doctor-or-admin')
          .set('Authorization', `Bearer ${adminToken}`);
        
        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Doctor or admin access granted');
      });

      it('should deny user access to doctor-or-admin route', async () => {
        const response = await request(app)
          .get('/doctor-or-admin')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(403);
        expect(response.body.error).toBe('Access denied. Insufficient permissions.');
      });
    });

    describe('Authorization edge cases', () => {
      it('should handle user without role', async () => {
        const userWithoutRole = { ...testUser, role: undefined };
        User.findById.mockResolvedValue(userWithoutRole);
        
        const response = await request(app)
          .get('/admin-only')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(403);
        expect(response.body.error).toBe('Access denied. Insufficient permissions.');
      });

      it('should handle empty roles array', async () => {
        const app2 = express();
        app2.use(express.json());
        app2.get('/test', auth, authorize([]), (req, res) => {
          res.json({ message: 'Access granted' });
        });
        
        const response = await request(app2)
          .get('/test')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(403);
      });

      it('should be case-sensitive for roles', async () => {
        const userWithUppercaseRole = { ...testUser, role: 'ADMIN' };
        User.findById.mockResolvedValue(userWithUppercaseRole);
        
        const response = await request(app)
          .get('/admin-only')
          .set('Authorization', `Bearer ${validToken}`);
        
        expect(response.status).toBe(403);
        expect(response.body.error).toBe('Access denied. Insufficient permissions.');
      });
    });
  });

  describe('Integration scenarios', () => {
    it('should handle multiple middleware in sequence', async () => {
      const app3 = express();
      app3.use(express.json());
      
      // Custom middleware to add timestamp
      const timestampMiddleware = (req, res, next) => {
        req.timestamp = Date.now();
        next();
      };
      
      app3.get('/multi', timestampMiddleware, auth, authorize(['user', 'admin']), (req, res) => {
        res.json({ 
          user: req.user, 
          timestamp: req.timestamp,
          message: 'Multi-middleware success' 
        });
      });
      
      const response = await request(app3)
        .get('/multi')
        .set('Authorization', `Bearer ${validToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.user).toBeDefined();
      expect(response.body.timestamp).toBeDefined();
      expect(response.body.message).toBe('Multi-middleware success');
    });

    it('should handle concurrent requests', async () => {
      const promises = [];
      
      for (let i = 0; i < 10; i++) {
        promises.push(
          request(app)
            .get('/protected')
            .set('Authorization', `Bearer ${validToken}`)
        );
      }
      
      const responses = await Promise.all(promises);
      
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.user).toBeDefined();
      });
      
      // Should have called User.findById for each request
      expect(User.findById).toHaveBeenCalledTimes(10);
    });
  });

  describe('Performance tests', () => {
    it('should handle authentication within reasonable time', async () => {
      const start = Date.now();
      
      const response = await request(app)
        .get('/protected')
        .set('Authorization', `Bearer ${validToken}`);
      
      const duration = Date.now() - start;
      
      expect(response.status).toBe(200);
      expect(duration).toBeLessThan(100); // Should complete within 100ms
    });

    it('should handle multiple rapid requests efficiently', async () => {
      const start = Date.now();
      const requestCount = 50;
      
      const promises = Array(requestCount).fill().map(() => 
        request(app)
          .get('/protected')
          .set('Authorization', `Bearer ${validToken}`)
      );
      
      const responses = await Promise.all(promises);
      const duration = Date.now() - start;
      
      expect(responses.every(r => r.status === 200)).toBe(true);
      expect(duration).toBeLessThan(2000); // Should complete within 2 seconds
      expect(duration / requestCount).toBeLessThan(40); // Average < 40ms per request
    });
  });

  describe('Security tests', () => {
    it('should not expose sensitive information in error messages', async () => {
      const response = await request(app)
        .get('/protected')
        .set('Authorization', `Bearer ${invalidToken}`);
      
      expect(response.status).toBe(401);
      expect(response.body.error).not.toContain('jwt');
      expect(response.body.error).not.toContain('secret');
      expect(response.body.error).not.toContain('decode');
    });

    it('should handle malicious tokens safely', async () => {
      const maliciousTokens = [
        'Bearer <script>alert("xss")</script>',
        'Bearer ../../../etc/passwd',
        'Bearer ${process.env.JWT_SECRET}',
        'Bearer ' + 'A'.repeat(10000), // Very long token
        'Bearer null',
        'Bearer undefined'
      ];
      
      for (const maliciousToken of maliciousTokens) {
        const response = await request(app)
          .get('/protected')
          .set('Authorization', maliciousToken);
        
        expect(response.status).toBe(401);
        expect(response.body.error).toBeDefined();
      }
    });

    it('should validate JWT signature properly', async () => {
      // Create token with wrong secret
      const wrongSecretToken = jwt.sign(
        { id: testUser._id, email: testUser.email },
        'wrong-secret'
      );
      
      const response = await request(app)
        .get('/protected')
        .set('Authorization', `Bearer ${wrongSecretToken}`);
      
      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid token.');
    });
  });
});