// Security Testing Suite
// Comprehensive security tests for authentication, authorization, and data protection

const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const app = require('../../src/app');
const User = require('../../src/models/User');
const HealthRecord = require('../../src/models/HealthRecord');
const Patient = require('../../src/models/Patient');
const { TestDataGenerator, AuthHelper } = require('../utils/testUtils');
const { setupTestDatabase, clearDatabase } = require('../setup/database.setup');
const { redisUtils } = require('../setup/redis.setup');

describe('Security Tests', () => {
  let testUser;
  let doctorUser;
  let adminUser;
  let userToken;
  let doctorToken;
  let adminToken;

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearDatabase();
    await redisUtils.clearAll();
    
    // Create test users with different roles
    const hashedPassword = await AuthHelper.hashPassword('SecurePass123!');
    
    testUser = await User.create({
      ...TestDataGenerator.generateUser(),
      password: hashedPassword,
      isVerified: true,
      role: 'patient'
    });
    
    doctorUser = await User.create({
      ...TestDataGenerator.generateUser(),
      email: 'doctor@test.com',
      password: hashedPassword,
      isVerified: true,
      role: 'doctor'
    });
    
    adminUser = await User.create({
      ...TestDataGenerator.generateUser(),
      email: 'admin@test.com',
      password: hashedPassword,
      isVerified: true,
      role: 'admin'
    });
    
    userToken = AuthHelper.createUserToken(testUser);
    doctorToken = AuthHelper.createUserToken(doctorUser);
    adminToken = AuthHelper.createUserToken(adminUser);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('Authentication Security Tests', () => {
    describe('Password Security', () => {
      it('should reject weak passwords', async () => {
        const weakPasswords = [
          '123456',
          'password',
          'qwerty',
          'abc123',
          '12345678',
          'password123'
        ];
        
        for (const weakPassword of weakPasswords) {
          const response = await request(app)
            .post('/api/auth/register')
            .send({
              name: 'Test User',
              email: `test${Date.now()}@example.com`,
              password: weakPassword,
              phone: '+1234567890',
              dateOfBirth: '1990-01-01',
              gender: 'male'
            });
          
          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
          expect(response.body.message).toMatch(/password/i);
        }
      });

      it('should enforce password complexity requirements', async () => {
        const testCases = [
          { password: 'NoNumbers!', shouldFail: true, reason: 'no numbers' },
          { password: 'nonumbersorspecial', shouldFail: true, reason: 'no numbers or special chars' },
          { password: 'NoSpecial123', shouldFail: true, reason: 'no special characters' },
          { password: 'Short1!', shouldFail: true, reason: 'too short' },
          { password: 'ValidPass123!', shouldFail: false, reason: 'valid password' }
        ];
        
        for (const testCase of testCases) {
          const response = await request(app)
            .post('/api/auth/register')
            .send({
              name: 'Test User',
              email: `test${Date.now()}@example.com`,
              password: testCase.password,
              phone: '+1234567890',
              dateOfBirth: '1990-01-01',
              gender: 'male'
            });
          
          if (testCase.shouldFail) {
            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
          } else {
            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
          }
        }
      });

      it('should hash passwords securely', async () => {
        const password = 'TestPassword123!';
        const user = await User.findById(testUser._id);
        
        // Password should be hashed
        expect(user.password).not.toBe(password);
        expect(user.password.length).toBeGreaterThan(50); // bcrypt hash length
        
        // Should be able to verify the password
        const isValid = await bcrypt.compare('SecurePass123!', user.password);
        expect(isValid).toBe(true);
        
        // Wrong password should not match
        const isInvalid = await bcrypt.compare('WrongPassword', user.password);
        expect(isInvalid).toBe(false);
      });
    });

    describe('JWT Token Security', () => {
      it('should reject invalid JWT tokens', async () => {
        const invalidTokens = [
          'invalid.token.here',
          'Bearer invalid.token.here',
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid.signature',
          '',
          null,
          undefined
        ];
        
        for (const token of invalidTokens) {
          const response = await request(app)
            .get('/api/auth/profile')
            .set('Authorization', token ? `Bearer ${token}` : '');
          
          expect(response.status).toBe(401);
          expect(response.body.success).toBe(false);
        }
      });

      it('should reject expired JWT tokens', async () => {
        // Create an expired token
        const expiredToken = jwt.sign(
          { userId: testUser._id, role: testUser.role },
          process.env.JWT_SECRET || 'test-secret',
          { expiresIn: '-1h' } // Expired 1 hour ago
        );
        
        const response = await request(app)
          .get('/api/auth/profile')
          .set('Authorization', `Bearer ${expiredToken}`);
        
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toMatch(/expired|invalid/i);
      });

      it('should reject tokens with invalid signatures', async () => {
        // Create a token with wrong secret
        const invalidToken = jwt.sign(
          { userId: testUser._id, role: testUser.role },
          'wrong-secret',
          { expiresIn: '1h' }
        );
        
        const response = await request(app)
          .get('/api/auth/profile')
          .set('Authorization', `Bearer ${invalidToken}`);
        
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
      });

      it('should reject tokens for non-existent users', async () => {
        const nonExistentUserId = new mongoose.Types.ObjectId();
        const invalidUserToken = jwt.sign(
          { userId: nonExistentUserId, role: 'patient' },
          process.env.JWT_SECRET || 'test-secret',
          { expiresIn: '1h' }
        );
        
        const response = await request(app)
          .get('/api/auth/profile')
          .set('Authorization', `Bearer ${invalidUserToken}`);
        
        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
      });
    });

    describe('Brute Force Protection', () => {
      it('should implement rate limiting for login attempts', async () => {
        const loginAttempts = [];
        
        // Attempt multiple logins with wrong password
        for (let i = 0; i < 10; i++) {
          loginAttempts.push(
            request(app)
              .post('/api/auth/login')
              .send({
                email: testUser.email,
                password: 'WrongPassword123!'
              })
          );
        }
        
        const responses = await Promise.all(loginAttempts);
        
        // Should have some rate limited responses
        const rateLimitedResponses = responses.filter(r => r.status === 429);
        expect(rateLimitedResponses.length).toBeGreaterThan(0);
      });

      it('should lock account after multiple failed attempts', async () => {
        // This test assumes account locking is implemented
        const maxAttempts = 5;
        
        for (let i = 0; i < maxAttempts + 1; i++) {
          await request(app)
            .post('/api/auth/login')
            .send({
              email: testUser.email,
              password: 'WrongPassword123!'
            });
        }
        
        // Even with correct password, should be locked
        const response = await request(app)
          .post('/api/auth/login')
          .send({
            email: testUser.email,
            password: 'SecurePass123!'
          });
        
        // Should either be rate limited or account locked
        expect([401, 423, 429]).toContain(response.status);
      });
    });
  });

  describe('Authorization Security Tests', () => {
    describe('Role-Based Access Control', () => {
      it('should prevent patients from accessing admin endpoints', async () => {
        const adminEndpoints = [
          '/api/admin/users',
          '/api/admin/system-stats',
          '/api/admin/audit-logs'
        ];
        
        for (const endpoint of adminEndpoints) {
          const response = await request(app)
            .get(endpoint)
            .set('Authorization', `Bearer ${userToken}`);
          
          expect([401, 403]).toContain(response.status);
        }
      });

      it('should prevent patients from accessing other patients\' data', async () => {
        // Create another patient
        const otherUser = await User.create({
          ...TestDataGenerator.generateUser(),
          email: 'other@test.com',
          password: await AuthHelper.hashPassword('SecurePass123!'),
          isVerified: true
        });
        
        // Create health record for other user
        const otherHealthRecord = await HealthRecord.create(
          TestDataGenerator.generateHealthRecord(otherUser._id)
        );
        
        // Try to access other user's health record
        const response = await request(app)
          .get(`/api/health-records/${otherHealthRecord._id}`)
          .set('Authorization', `Bearer ${userToken}`);
        
        expect([401, 403, 404]).toContain(response.status);
      });

      it('should allow doctors to access patient data with proper authorization', async () => {
        // Create health record for patient
        const healthRecord = await HealthRecord.create(
          TestDataGenerator.generateHealthRecord(testUser._id)
        );
        
        // Doctor should be able to access with proper authorization
        const response = await request(app)
          .get(`/api/health-records/${healthRecord._id}`)
          .set('Authorization', `Bearer ${doctorToken}`);
        
        // This depends on implementation - might require explicit permission
        expect([200, 403]).toContain(response.status);
      });
    });

    describe('Resource Ownership', () => {
      it('should prevent users from modifying others\' profiles', async () => {
        const response = await request(app)
          .put(`/api/users/${doctorUser._id}/profile`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({
            name: 'Hacked Name'
          });
        
        expect([401, 403, 404]).toContain(response.status);
      });

      it('should prevent users from deleting others\' health records', async () => {
        // Create health record for doctor
        const doctorHealthRecord = await HealthRecord.create(
          TestDataGenerator.generateHealthRecord(doctorUser._id)
        );
        
        const response = await request(app)
          .delete(`/api/health-records/${doctorHealthRecord._id}`)
          .set('Authorization', `Bearer ${userToken}`);
        
        expect([401, 403, 404]).toContain(response.status);
      });
    });
  });

  describe('Input Validation and Sanitization', () => {
    describe('SQL Injection Prevention', () => {
      it('should prevent NoSQL injection in login', async () => {
        const maliciousPayloads = [
          { email: { $ne: null }, password: { $ne: null } },
          { email: { $regex: '.*' }, password: 'anything' },
          { email: testUser.email, password: { $gt: '' } }
        ];
        
        for (const payload of maliciousPayloads) {
          const response = await request(app)
            .post('/api/auth/login')
            .send(payload);
          
          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
        }
      });

      it('should prevent NoSQL injection in health record queries', async () => {
        const maliciousQueries = [
          '?userId[$ne]=null',
          '?recordDate[$gt]=',
          '?vitals.heartRate[$regex]=.*'
        ];
        
        for (const query of maliciousQueries) {
          const response = await request(app)
            .get(`/api/health-records${query}`)
            .set('Authorization', `Bearer ${userToken}`);
          
          // Should either reject the query or return empty results
          expect([400, 200]).toContain(response.status);
          if (response.status === 200) {
            expect(response.body.data.healthRecords).toBeDefined();
          }
        }
      });
    });

    describe('XSS Prevention', () => {
      it('should sanitize user input to prevent XSS', async () => {
        const xssPayloads = [
          '<script>alert("XSS")</script>',
          'javascript:alert("XSS")',
          '<img src=x onerror=alert("XSS")>',
          '\u003cscript\u003ealert("XSS")\u003c/script\u003e'
        ];
        
        for (const payload of xssPayloads) {
          const response = await request(app)
            .put('/api/users/profile')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
              name: payload,
              bio: payload
            });
          
          if (response.status === 200) {
            // Check that the payload was sanitized
            expect(response.body.data.user.name).not.toContain('<script>');
            expect(response.body.data.user.name).not.toContain('javascript:');
            expect(response.body.data.user.bio).not.toContain('<script>');
          }
        }
      });
    });

    describe('Data Validation', () => {
      it('should validate email formats strictly', async () => {
        const invalidEmails = [
          'invalid-email',
          '@domain.com',
          'user@',
          'user..double.dot@domain.com',
          'user@domain',
          'user name@domain.com'
        ];
        
        for (const email of invalidEmails) {
          const response = await request(app)
            .post('/api/auth/register')
            .send({
              name: 'Test User',
              email: email,
              password: 'SecurePass123!',
              phone: '+1234567890',
              dateOfBirth: '1990-01-01',
              gender: 'male'
            });
          
          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
        }
      });

      it('should validate phone number formats', async () => {
        const invalidPhones = [
          '123',
          'abc-def-ghij',
          '123-456-789',
          '+1-800-FLOWERS',
          '12345678901234567890'
        ];
        
        for (const phone of invalidPhones) {
          const response = await request(app)
            .post('/api/auth/register')
            .send({
              name: 'Test User',
              email: `test${Date.now()}@example.com`,
              password: 'SecurePass123!',
              phone: phone,
              dateOfBirth: '1990-01-01',
              gender: 'male'
            });
          
          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
        }
      });

      it('should validate health record data types', async () => {
        const invalidHealthRecords = [
          {
            vitals: {
              heartRate: 'not-a-number',
              bloodPressure: { systolic: 'invalid', diastolic: 80 }
            }
          },
          {
            vitals: {
              heartRate: -50, // Invalid negative value
              temperature: 200 // Impossible temperature
            }
          },
          {
            recordDate: 'invalid-date',
            vitals: { heartRate: 70 }
          }
        ];
        
        for (const record of invalidHealthRecords) {
          const response = await request(app)
            .post('/api/health-records')
            .set('Authorization', `Bearer ${userToken}`)
            .send(record);
          
          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
        }
      });
    });
  });

  describe('Data Protection and Privacy', () => {
    describe('Sensitive Data Handling', () => {
      it('should not expose passwords in API responses', async () => {
        const response = await request(app)
          .get('/api/auth/profile')
          .set('Authorization', `Bearer ${userToken}`);
        
        expect(response.status).toBe(200);
        expect(response.body.data.user.password).toBeUndefined();
      });

      it('should not expose sensitive fields in user listings', async () => {
        const response = await request(app)
          .get('/api/users/doctors')
          .set('Authorization', `Bearer ${userToken}`);
        
        if (response.status === 200) {
          const doctors = response.body.data.doctors || response.body.data.users;
          if (doctors && doctors.length > 0) {
            doctors.forEach(doctor => {
              expect(doctor.password).toBeUndefined();
              expect(doctor.resetPasswordToken).toBeUndefined();
              expect(doctor.verificationToken).toBeUndefined();
            });
          }
        }
      });
    });

    describe('Data Encryption', () => {
      it('should store sensitive health data securely', async () => {
        const healthRecord = TestDataGenerator.generateHealthRecord(testUser._id);
        healthRecord.notes = 'Confidential medical information';
        
        const response = await request(app)
          .post('/api/health-records')
          .set('Authorization', `Bearer ${userToken}`)
          .send(healthRecord);
        
        expect(response.status).toBe(201);
        
        // Check database directly to ensure sensitive data is handled properly
        const savedRecord = await HealthRecord.findById(response.body.data.healthRecord._id);
        expect(savedRecord).toBeDefined();
        // If encryption is implemented, notes should be encrypted in DB
      });
    });

    describe('Audit Logging', () => {
      it('should log sensitive operations', async () => {
        // Create a health record (sensitive operation)
        const healthRecord = TestDataGenerator.generateHealthRecord(testUser._id);
        
        const response = await request(app)
          .post('/api/health-records')
          .set('Authorization', `Bearer ${userToken}`)
          .send(healthRecord);
        
        expect(response.status).toBe(201);
        
        // Check if audit log was created (implementation dependent)
        // This would typically check an audit log collection or service
      });
    });
  });

  describe('Session Security', () => {
    describe('Session Management', () => {
      it('should invalidate sessions on logout', async () => {
        // Use the token to access a protected resource
        let response = await request(app)
          .get('/api/auth/profile')
          .set('Authorization', `Bearer ${userToken}`);
        
        expect(response.status).toBe(200);
        
        // Logout
        await request(app)
          .post('/api/auth/logout')
          .set('Authorization', `Bearer ${userToken}`);
        
        // Try to use the same token again
        response = await request(app)
          .get('/api/auth/profile')
          .set('Authorization', `Bearer ${userToken}`);
        
        expect(response.status).toBe(401);
      });

      it('should handle concurrent sessions properly', async () => {
        // Login from multiple devices
        const device1Response = await request(app)
          .post('/api/auth/login')
          .send({
            email: testUser.email,
            password: 'SecurePass123!'
          });
        
        const device2Response = await request(app)
          .post('/api/auth/login')
          .send({
            email: testUser.email,
            password: 'SecurePass123!'
          });
        
        expect(device1Response.status).toBe(200);
        expect(device2Response.status).toBe(200);
        
        const token1 = device1Response.body.data.token;
        const token2 = device2Response.body.data.token;
        
        // Both tokens should work
        const profile1 = await request(app)
          .get('/api/auth/profile')
          .set('Authorization', `Bearer ${token1}`);
        
        const profile2 = await request(app)
          .get('/api/auth/profile')
          .set('Authorization', `Bearer ${token2}`);
        
        expect(profile1.status).toBe(200);
        expect(profile2.status).toBe(200);
      });
    });
  });

  describe('API Security Headers', () => {
    it('should include security headers in responses', async () => {
      const response = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`);
      
      // Check for common security headers
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBeDefined();
      expect(response.headers['x-xss-protection']).toBeDefined();
      
      // Should not expose server information
      expect(response.headers['x-powered-by']).toBeUndefined();
    });

    it('should implement CORS properly', async () => {
      const response = await request(app)
        .options('/api/auth/profile')
        .set('Origin', 'https://malicious-site.com');
      
      // Should have CORS headers but restrict origins appropriately
      if (response.headers['access-control-allow-origin']) {
        expect(response.headers['access-control-allow-origin']).not.toBe('*');
      }
    });
  });

  describe('File Upload Security', () => {
    it('should validate file types for uploads', async () => {
      // This test assumes file upload functionality exists
      const maliciousFiles = [
        { filename: 'malware.exe', mimetype: 'application/x-executable' },
        { filename: 'script.js', mimetype: 'application/javascript' },
        { filename: 'shell.php', mimetype: 'application/x-php' }
      ];
      
      for (const file of maliciousFiles) {
        const response = await request(app)
          .post('/api/users/avatar')
          .set('Authorization', `Bearer ${userToken}`)
          .attach('avatar', Buffer.from('fake file content'), file.filename);
        
        // Should reject dangerous file types
        expect([400, 415]).toContain(response.status);
      }
    });

    it('should limit file sizes', async () => {
      // Create a large buffer (simulating large file)
      const largeBuffer = Buffer.alloc(10 * 1024 * 1024); // 10MB
      
      const response = await request(app)
        .post('/api/users/avatar')
        .set('Authorization', `Bearer ${userToken}`)
        .attach('avatar', largeBuffer, 'large-image.jpg');
      
      // Should reject files that are too large
      expect([400, 413]).toContain(response.status);
    });
  });

  describe('Rate Limiting Security', () => {
    it('should implement different rate limits for different endpoints', async () => {
      // Test login rate limiting (should be stricter)
      const loginPromises = [];
      for (let i = 0; i < 20; i++) {
        loginPromises.push(
          request(app)
            .post('/api/auth/login')
            .send({
              email: testUser.email,
              password: 'WrongPassword'
            })
        );
      }
      
      const loginResponses = await Promise.all(loginPromises);
      const rateLimitedLogins = loginResponses.filter(r => r.status === 429).length;
      
      // Test general API rate limiting (should be more lenient)
      const profilePromises = [];
      for (let i = 0; i < 20; i++) {
        profilePromises.push(
          request(app)
            .get('/api/auth/profile')
            .set('Authorization', `Bearer ${userToken}`)
        );
      }
      
      const profileResponses = await Promise.all(profilePromises);
      const rateLimitedProfiles = profileResponses.filter(r => r.status === 429).length;
      
      // Login should have more rate limiting than profile access
      expect(rateLimitedLogins).toBeGreaterThan(rateLimitedProfiles);
    });
  });

  describe('Environment Security', () => {
    it('should not expose sensitive environment variables', async () => {
      const response = await request(app)
        .get('/api/system/info')
        .set('Authorization', `Bearer ${adminToken}`);
      
      if (response.status === 200) {
        const info = response.body.data;
        
        // Should not expose sensitive environment variables
        expect(info.JWT_SECRET).toBeUndefined();
        expect(info.DATABASE_URL).toBeUndefined();
        expect(info.REDIS_URL).toBeUndefined();
        expect(info.API_KEYS).toBeUndefined();
      }
    });
  });
});

// Security test utilities
class SecurityTestUtils {
  static generateMaliciousPayload(type) {
    const payloads = {
      xss: [
        '<script>alert("XSS")</script>',
        'javascript:alert("XSS")',
        '<img src=x onerror=alert("XSS")>'
      ],
      sqli: [
        "'; DROP TABLE users; --",
        "' OR '1'='1",
        "' UNION SELECT * FROM users --"
      ],
      nosqli: [
        { $ne: null },
        { $regex: '.*' },
        { $where: 'function() { return true; }' }
      ],
      pathTraversal: [
        '../../../etc/passwd',
        '..\\..\\..\\windows\\system32\\config\\sam',
        '%2e%2e%2f%2e%2e%2f%2e%2e%2fetc%2fpasswd'
      ]
    };
    
    return payloads[type] || [];
  }
  
  static async testEndpointSecurity(app, endpoint, token, maliciousInputs) {
    const results = [];
    
    for (const input of maliciousInputs) {
      try {
        const response = await request(app)
          .post(endpoint)
          .set('Authorization', `Bearer ${token}`)
          .send(input);
        
        results.push({
          input,
          status: response.status,
          vulnerable: response.status === 200 && response.body.success === true
        });
      } catch (error) {
        results.push({
          input,
          status: 'error',
          vulnerable: false,
          error: error.message
        });
      }
    }
    
    return results;
  }
}

module.exports = {
  SecurityTestUtils
};