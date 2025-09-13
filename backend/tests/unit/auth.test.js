/**
 * Unit Tests for Authentication Service
 * Tests JWT generation, validation, password hashing, and auth middleware
 */

const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const app = require('../../src/server');
const User = require('../../src/models/User');
const { generateToken, verifyToken, hashPassword } = require('../../src/utils/auth');
const { authenticateToken, authorizeRoles } = require('../../src/middleware/security');

// Mock dependencies for unit testing
jest.mock('../../src/models/User');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

describe('Authentication Service', () => {
  describe('JWT Token Operations', () => {
    const testPayload = {
      userId: 'test-user-id',
      email: 'test@example.com',
      role: 'user'
    };

    test('should generate valid JWT token', () => {
      const token = generateToken(testPayload);
      
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });

    test('should verify valid JWT token', () => {
      const token = generateToken(testPayload);
      const decoded = verifyToken(token);
      
      expect(decoded).toBeDefined();
      expect(decoded.userId).toBe(testPayload.userId);
      expect(decoded.email).toBe(testPayload.email);
      expect(decoded.role).toBe(testPayload.role);
      expect(decoded.iat).toBeDefined();
      expect(decoded.exp).toBeDefined();
    });

    test('should reject invalid JWT token', () => {
      const invalidToken = 'invalid.jwt.token';
      
      expect(() => {
        verifyToken(invalidToken);
      }).toThrow();
    });

    test('should reject expired JWT token', () => {
      const expiredToken = jwt.sign(
        testPayload,
        process.env.JWT_SECRET,
        { expiresIn: '-1h' } // Expired 1 hour ago
      );
      
      expect(() => {
        verifyToken(expiredToken);
      }).toThrow('jwt expired');
    });

    test('should reject token with wrong secret', () => {
      const tokenWithWrongSecret = jwt.sign(
        testPayload,
        'wrong-secret',
        { expiresIn: '1h' }
      );
      
      expect(() => {
        verifyToken(tokenWithWrongSecret);
      }).toThrow('invalid signature');
    });
  });

  describe('Password Hashing', () => {
    const testPassword = 'testPassword123!';

    test('should hash password correctly', async () => {
      const hashedPassword = await hashPassword(testPassword);
      
      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(testPassword);
      expect(hashedPassword.length).toBeGreaterThan(50);
      expect(hashedPassword.startsWith('$2a$')).toBe(true);
    });

    test('should verify correct password', async () => {
      const hashedPassword = await hashPassword(testPassword);
      const isValid = await bcrypt.compare(testPassword, hashedPassword);
      
      expect(isValid).toBe(true);
    });

    test('should reject incorrect password', async () => {
      const hashedPassword = await hashPassword(testPassword);
      const isValid = await bcrypt.compare('wrongPassword', hashedPassword);
      
      expect(isValid).toBe(false);
    });

    test('should generate different hashes for same password', async () => {
      const hash1 = await hashPassword(testPassword);
      const hash2 = await hashPassword(testPassword);
      
      expect(hash1).not.toBe(hash2);
      
      // But both should be valid
      expect(await bcrypt.compare(testPassword, hash1)).toBe(true);
      expect(await bcrypt.compare(testPassword, hash2)).toBe(true);
    });
  });

  describe('Authentication Middleware', () => {
    let testUser;
    let validToken;

    beforeEach(async () => {
      // Create test user
      testUser = new User(await testUtils.createTestUser());
      await testUser.save();
      
      validToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should authenticate valid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${validToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
    });

    test('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/auth/profile');
      
      testUtils.expectAuthError(response);
      expect(response.body.message).toContain('No token provided');
    });

    test('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid-token');
      
      testUtils.expectAuthError(response);
      expect(response.body.message).toContain('Invalid token');
    });

    test('should reject request with malformed authorization header', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', validToken); // Missing 'Bearer '
      
      testUtils.expectAuthError(response);
    });

    test('should reject token for non-existent user', async () => {
      const nonExistentUserToken = testUtils.generateTestToken({
        userId: new mongoose.Types.ObjectId().toString(),
        email: 'nonexistent@example.com',
        role: 'user'
      });
      
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${nonExistentUserToken}`);
      
      testUtils.expectAuthError(response);
      expect(response.body.message).toContain('User not found');
    });
  });

  describe('Authorization Middleware', () => {
    let regularUser, adminUser;
    let userToken, adminToken;

    beforeEach(async () => {
      // Create regular user
      regularUser = new User(await testUtils.createTestUser({
        role: 'user'
      }));
      await regularUser.save();
      
      // Create admin user
      adminUser = new User(await testUtils.createTestUser({
        email: 'admin@example.com',
        role: 'admin'
      }));
      await adminUser.save();
      
      userToken = testUtils.generateTestToken({
        userId: regularUser._id.toString(),
        email: regularUser.email,
        role: regularUser.role
      });
      
      adminToken = testUtils.generateAdminToken({
        userId: adminUser._id.toString(),
        email: adminUser.email,
        role: adminUser.role
      });
    });

    test('should allow admin access to admin-only endpoint', async () => {
      const response = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(response.status).toBe(200);
    });

    test('should deny regular user access to admin-only endpoint', async () => {
      const response = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${userToken}`);
      
      testUtils.expectForbiddenError(response);
      expect(response.body.message).toContain('Insufficient permissions');
    });

    test('should allow both user and admin access to user endpoint', async () => {
      // Test with regular user
      const userResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(userResponse.status).toBe(200);
      
      // Test with admin
      const adminResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(adminResponse.status).toBe(200);
    });
  });

  describe('User Registration', () => {
    test('should register new user with valid data', async () => {
      const userData = {
        name: 'New User',
        email: testUtils.randomEmail(),
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!',
        profile: {
          age: 25,
          gender: 'female'
        }
      };
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user.name).toBe(userData.name);
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.user.password).toBeUndefined(); // Password should not be returned
    });

    test('should reject registration with existing email', async () => {
      const existingUser = new User(await testUtils.createTestUser());
      await existingUser.save();
      
      const userData = {
        name: 'Another User',
        email: existingUser.email,
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!'
      };
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      expect(response.status).toBe(409);
      expect(response.body.error).toBe('Conflict');
      expect(response.body.message).toContain('already exists');
    });

    test('should reject registration with mismatched passwords', async () => {
      const userData = {
        name: 'New User',
        email: testUtils.randomEmail(),
        password: 'SecurePassword123!',
        confirmPassword: 'DifferentPassword123!'
      };
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      testUtils.expectValidationError(response, 'confirmPassword');
    });

    test('should reject registration with weak password', async () => {
      const userData = {
        name: 'New User',
        email: testUtils.randomEmail(),
        password: '123', // Too weak
        confirmPassword: '123'
      };
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      testUtils.expectValidationError(response, 'password');
    });

    test('should reject registration with invalid email', async () => {
      const userData = {
        name: 'New User',
        email: 'invalid-email',
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!'
      };
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);
      
      testUtils.expectValidationError(response, 'email');
    });
  });

  describe('User Login', () => {
    let testUser;
    const testPassword = 'TestPassword123!';

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser({
        password: await testUtils.hashPassword(testPassword)
      }));
      await testUser.save();
    });

    test('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testPassword
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.user.password).toBeUndefined();
    });

    test('should reject login with invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: testPassword
        });
      
      testUtils.expectAuthError(response);
      expect(response.body.message).toContain('Invalid credentials');
    });

    test('should reject login with invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongPassword'
        });
      
      testUtils.expectAuthError(response);
      expect(response.body.message).toContain('Invalid credentials');
    });

    test('should reject login with missing credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({});
      
      testUtils.expectValidationError(response, 'email');
    });

    test('should update last login timestamp', async () => {
      const originalLastLogin = testUser.lastLoginAt;
      
      await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testPassword
        });
      
      const updatedUser = await User.findById(testUser._id);
      expect(updatedUser.lastLoginAt).not.toEqual(originalLastLogin);
      expect(updatedUser.lastLoginAt).toBeInstanceOf(Date);
    });
  });

  describe('Password Reset', () => {
    let testUser;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser());
      await testUser.save();
    });

    test('should initiate password reset for valid email', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: testUser.email
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('reset instructions');
    });

    test('should not reveal if email does not exist', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: 'nonexistent@example.com'
        });
      
      // Should return success to prevent email enumeration
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    test('should reject password reset with invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({
          email: 'invalid-email'
        });
      
      testUtils.expectValidationError(response, 'email');
    });
  });

  describe('Token Refresh', () => {
    let testUser, validToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser());
      await testUser.save();
      
      validToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should refresh valid token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .set('Authorization', `Bearer ${validToken}`);
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.token).not.toBe(validToken);
    });

    test('should reject refresh with invalid token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .set('Authorization', 'Bearer invalid-token');
      
      testUtils.expectAuthError(response);
    });

    test('should reject refresh without token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh');
      
      testUtils.expectAuthError(response);
    });
  });
});