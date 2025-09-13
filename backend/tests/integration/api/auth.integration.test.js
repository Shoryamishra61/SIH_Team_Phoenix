// Authentication API Integration Tests
// Tests complete authentication flow including registration, login, and token management

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../../src/app');
const User = require('../../../src/models/User');
const { TestDataGenerator, AuthHelper } = require('../../utils/testUtils');
const { setupTestDatabase, clearDatabase } = require('../../setup/database.setup');
const { redisUtils } = require('../../setup/redis.setup');

describe('Authentication API Integration Tests', () => {
  let testUser;
  let userToken;
  let adminUser;
  let adminToken;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    await redisUtils.clearAll();
    
    // Create test users
    testUser = TestDataGenerator.generateUser();
    adminUser = TestDataGenerator.generateUser({ role: 'admin' });
    
    // Create admin user in database
    const hashedPassword = await AuthHelper.hashPassword(adminUser.password);
    const adminUserDoc = await User.create({
      ...adminUser,
      password: hashedPassword,
      isVerified: true
    });
    
    adminToken = AuthHelper.createUserToken(adminUserDoc);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: testUser.name,
          email: testUser.email,
          password: testUser.password,
          phone: testUser.phone,
          dateOfBirth: testUser.dateOfBirth,
          gender: testUser.gender
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('registered successfully');
      expect(response.body.data.user).toBeDefined();
      expect(response.body.data.user.email).toBe(testUser.email.toLowerCase());
      expect(response.body.data.user.password).toBeUndefined();
      expect(response.body.data.token).toBeDefined();
      
      // Verify user was created in database
      const createdUser = await User.findOne({ email: testUser.email.toLowerCase() });
      expect(createdUser).toBeTruthy();
      expect(createdUser.isVerified).toBe(false);
    });

    it('should not register user with existing email', async () => {
      // First registration
      await request(app)
        .post('/api/auth/register')
        .send(testUser);

      // Second registration with same email
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...testUser,
          name: 'Different Name'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already exists');
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: testUser.name,
          email: testUser.email
          // Missing required fields
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should enforce password strength requirements', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...testUser,
          password: 'weak'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors.some(err => 
        err.field === 'password'
      )).toBe(true);
    });

    it('should normalize email to lowercase', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...testUser,
          email: testUser.email.toUpperCase()
        });

      expect(response.status).toBe(201);
      expect(response.body.data.user.email).toBe(testUser.email.toLowerCase());
    });

    it('should handle rate limiting for registration attempts', async () => {
      const promises = [];
      
      // Make multiple registration attempts
      for (let i = 0; i < 10; i++) {
        promises.push(
          request(app)
            .post('/api/auth/register')
            .send({
              ...testUser,
              email: `user${i}@example.com`
            })
        );
      }

      const responses = await Promise.all(promises);
      const successfulRegistrations = responses.filter(r => r.status === 201).length;
      const rateLimitedRequests = responses.filter(r => r.status === 429).length;

      // Should have some successful registrations and potentially some rate limited
      expect(successfulRegistrations).toBeGreaterThan(0);
      expect(successfulRegistrations + rateLimitedRequests).toBe(10);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create verified user for login tests
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
    });

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Login successful');
      expect(response.body.data.user).toBeDefined();
      expect(response.body.data.user.password).toBeUndefined();
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
    });

    it('should not login with invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: testUser.password
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid credentials');
    });

    it('should not login with invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid credentials');
    });

    it('should not login unverified user', async () => {
      // Create unverified user
      const unverifiedUser = TestDataGenerator.generateUser();
      const hashedPassword = await AuthHelper.hashPassword(unverifiedUser.password);
      await User.create({
        ...unverifiedUser,
        password: hashedPassword,
        isVerified: false
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: unverifiedUser.email,
          password: unverifiedUser.password
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('verify your email');
    });

    it('should handle case-insensitive email login', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email.toUpperCase(),
          password: testUser.password
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should track login attempts and implement lockout', async () => {
      const maxAttempts = 5;
      
      // Make failed login attempts
      for (let i = 0; i < maxAttempts; i++) {
        await request(app)
          .post('/api/auth/login')
          .send({
            email: testUser.email,
            password: 'wrongpassword'
          });
      }

      // Next attempt should be locked out
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password // Even correct password should be blocked
        });

      expect(response.status).toBe(429);
      expect(response.body.message).toContain('locked');
    });
  });

  describe('POST /api/auth/refresh', () => {
    let refreshToken;

    beforeEach(async () => {
      // Create user and get tokens
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      const user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });

      userToken = AuthHelper.createUserToken(user);
      refreshToken = AuthHelper.createRefreshToken(user);
    });

    it('should refresh token with valid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
      expect(response.body.data.token).not.toBe(userToken);
    });

    it('should not refresh with invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid-token' });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid refresh token');
    });

    it('should not refresh with expired refresh token', async () => {
      const expiredToken = AuthHelper.createExpiredRefreshToken(testUser);
      
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: expiredToken });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('expired');
    });
  });

  describe('POST /api/auth/logout', () => {
    beforeEach(async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      const user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
      userToken = AuthHelper.createUserToken(user);
    });

    it('should logout successfully with valid token', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Logged out successfully');
    });

    it('should handle logout without token', async () => {
      const response = await request(app)
        .post('/api/auth/logout');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('No token provided');
    });

    it('should invalidate token after logout', async () => {
      // Logout
      await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${userToken}`);

      // Try to use token after logout
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/auth/profile', () => {
    beforeEach(async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      const user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
      userToken = AuthHelper.createUserToken(user);
    });

    it('should get user profile with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toBeDefined();
      expect(response.body.data.user.email).toBe(testUser.email.toLowerCase());
      expect(response.body.data.user.password).toBeUndefined();
    });

    it('should not get profile without token', async () => {
      const response = await request(app)
        .get('/api/auth/profile');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('No token provided');
    });

    it('should not get profile with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid token');
    });
  });

  describe('POST /api/auth/forgot-password', () => {
    beforeEach(async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
    });

    it('should initiate password reset for existing user', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: testUser.email });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('reset link sent');
    });

    it('should handle password reset for non-existent user', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'nonexistent@example.com' });

      // Should return success to prevent email enumeration
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('reset link sent');
    });

    it('should validate email format', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'invalid-email' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors.some(err => 
        err.field === 'email'
      )).toBe(true);
    });
  });

  describe('POST /api/auth/reset-password', () => {
    let resetToken;
    let user;

    beforeEach(async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });
      
      resetToken = AuthHelper.createPasswordResetToken(user);
      
      // Save reset token to user
      user.passwordResetToken = resetToken;
      user.passwordResetExpires = new Date(Date.now() + 3600000); // 1 hour
      await user.save();
    });

    it('should reset password with valid token', async () => {
      const newPassword = 'NewSecurePass123!';
      
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken,
          password: newPassword,
          confirmPassword: newPassword
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Password reset successful');
      
      // Verify password was changed
      const updatedUser = await User.findById(user._id);
      const isNewPasswordValid = await AuthHelper.comparePassword(newPassword, updatedUser.password);
      expect(isNewPasswordValid).toBe(true);
    });

    it('should not reset password with invalid token', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: 'invalid-token',
          password: 'NewSecurePass123!',
          confirmPassword: 'NewSecurePass123!'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid or expired');
    });

    it('should not reset password with mismatched passwords', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetToken,
          password: 'NewSecurePass123!',
          confirmPassword: 'DifferentPassword123!'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors.some(err => 
        err.message.includes('match')
      )).toBe(true);
    });
  });

  describe('POST /api/auth/verify-email', () => {
    let verificationToken;
    let user;

    beforeEach(async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      user = await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: false
      });
      
      verificationToken = AuthHelper.createEmailVerificationToken(user);
      user.emailVerificationToken = verificationToken;
      await user.save();
    });

    it('should verify email with valid token', async () => {
      const response = await request(app)
        .post('/api/auth/verify-email')
        .send({ token: verificationToken });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Email verified');
      
      // Verify user is now verified
      const updatedUser = await User.findById(user._id);
      expect(updatedUser.isVerified).toBe(true);
      expect(updatedUser.emailVerificationToken).toBeUndefined();
    });

    it('should not verify email with invalid token', async () => {
      const response = await request(app)
        .post('/api/auth/verify-email')
        .send({ token: 'invalid-token' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Invalid verification token');
    });
  });

  describe('Security Tests', () => {
    it('should prevent brute force attacks with rate limiting', async () => {
      const hashedPassword = await AuthHelper.hashPassword(testUser.password);
      await User.create({
        ...testUser,
        password: hashedPassword,
        isVerified: true
      });

      const promises = [];
      
      // Make multiple failed login attempts
      for (let i = 0; i < 10; i++) {
        promises.push(
          request(app)
            .post('/api/auth/login')
            .send({
              email: testUser.email,
              password: 'wrongpassword'
            })
        );
      }

      const responses = await Promise.all(promises);
      const rateLimitedResponses = responses.filter(r => r.status === 429);
      
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });

    it('should sanitize user input', async () => {
      const maliciousData = {
        name: '<script>alert("xss")</script>',
        email: 'test@example.com',
        password: 'SecurePass123!',
        phone: '+1234567890',
        dateOfBirth: '1990-01-01',
        gender: 'male'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(maliciousData);

      if (response.status === 201) {
        expect(response.body.data.user.name).not.toContain('<script>');
      }
    });

    it('should handle JWT token tampering', async () => {
      const tamperedToken = userToken ? userToken.slice(0, -5) + 'xxxxx' : 'invalid';
      
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${tamperedToken}`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Performance Tests', () => {
    it('should handle concurrent authentication requests', async () => {
      const concurrentUsers = 20;
      const promises = [];
      
      // Create multiple users concurrently
      for (let i = 0; i < concurrentUsers; i++) {
        const userData = TestDataGenerator.generateUser();
        userData.email = `user${i}@example.com`;
        
        promises.push(
          request(app)
            .post('/api/auth/register')
            .send(userData)
        );
      }

      const responses = await Promise.all(promises);
      const successfulRegistrations = responses.filter(r => r.status === 201).length;
      
      expect(successfulRegistrations).toBeGreaterThan(concurrentUsers * 0.8);
    });
  });
});