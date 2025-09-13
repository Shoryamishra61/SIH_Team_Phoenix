// Validation Middleware Unit Tests
// Tests input validation, sanitization, and security measures

const request = require('supertest');
const express = require('express');
const {
  validateRegistration,
  validateLogin,
  validateHealthRecord,
  validateAppointment,
  validateProfile,
  validatePassword,
  validateEmail,
  validatePhone,
  sanitizeInput,
  validateObjectId
} = require('../../../src/middleware/validation');
const { TestDataGenerator } = require('../../utils/testUtils');

describe('Validation Middleware', () => {
  let app;

  beforeAll(() => {
    // Setup Express app for testing
    app = express();
    app.use(express.json());
    
    // Test routes with validation middleware
    app.post('/register', validateRegistration, (req, res) => {
      res.json({ message: 'Registration data valid', data: req.body });
    });
    
    app.post('/login', validateLogin, (req, res) => {
      res.json({ message: 'Login data valid', data: req.body });
    });
    
    app.post('/health-record', validateHealthRecord, (req, res) => {
      res.json({ message: 'Health record valid', data: req.body });
    });
    
    app.post('/appointment', validateAppointment, (req, res) => {
      res.json({ message: 'Appointment valid', data: req.body });
    });
    
    app.put('/profile', validateProfile, (req, res) => {
      res.json({ message: 'Profile valid', data: req.body });
    });
    
    app.post('/validate-password', (req, res) => {
      const result = validatePassword(req.body.password);
      res.json({ valid: result.isValid, errors: result.errors });
    });
    
    app.post('/validate-email', (req, res) => {
      const result = validateEmail(req.body.email);
      res.json({ valid: result });
    });
    
    app.post('/validate-phone', (req, res) => {
      const result = validatePhone(req.body.phone);
      res.json({ valid: result });
    });
    
    app.post('/sanitize', (req, res) => {
      const sanitized = sanitizeInput(req.body.input);
      res.json({ sanitized });
    });
    
    app.post('/validate-id/:id', (req, res) => {
      const result = validateObjectId(req.params.id);
      res.json({ valid: result });
    });
  });

  describe('Registration Validation', () => {
    it('should accept valid registration data', async () => {
      const validData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        password: 'SecurePass123!',
        phone: '+1234567890',
        dateOfBirth: '1990-01-01',
        gender: 'male'
      };
      
      const response = await request(app)
        .post('/register')
        .send(validData);
      
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Registration data valid');
      expect(response.body.data.email).toBe(validData.email.toLowerCase());
    });

    it('should reject registration with missing required fields', async () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john.doe@example.com'
        // Missing password, phone, dateOfBirth, gender
      };
      
      const response = await request(app)
        .post('/register')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should reject registration with invalid email format', async () => {
      const invalidData = {
        name: 'John Doe',
        email: 'invalid-email',
        password: 'SecurePass123!',
        phone: '+1234567890',
        dateOfBirth: '1990-01-01',
        gender: 'male'
      };
      
      const response = await request(app)
        .post('/register')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'email' && err.message.includes('valid email')
      )).toBe(true);
    });

    it('should reject registration with weak password', async () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        password: '123', // Too weak
        phone: '+1234567890',
        dateOfBirth: '1990-01-01',
        gender: 'male'
      };
      
      const response = await request(app)
        .post('/register')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'password'
      )).toBe(true);
    });

    it('should reject registration with invalid phone format', async () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        password: 'SecurePass123!',
        phone: 'invalid-phone',
        dateOfBirth: '1990-01-01',
        gender: 'male'
      };
      
      const response = await request(app)
        .post('/register')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'phone'
      )).toBe(true);
    });

    it('should reject registration with future date of birth', async () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);
      
      const invalidData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        password: 'SecurePass123!',
        phone: '+1234567890',
        dateOfBirth: futureDate.toISOString().split('T')[0],
        gender: 'male'
      };
      
      const response = await request(app)
        .post('/register')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'dateOfBirth'
      )).toBe(true);
    });

    it('should reject registration with invalid gender', async () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        password: 'SecurePass123!',
        phone: '+1234567890',
        dateOfBirth: '1990-01-01',
        gender: 'invalid-gender'
      };
      
      const response = await request(app)
        .post('/register')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'gender'
      )).toBe(true);
    });

    it('should sanitize and normalize input data', async () => {
      const dataWithWhitespace = {
        name: '  John Doe  ',
        email: '  JOHN.DOE@EXAMPLE.COM  ',
        password: 'SecurePass123!',
        phone: '  +1234567890  ',
        dateOfBirth: '1990-01-01',
        gender: '  MALE  '
      };
      
      const response = await request(app)
        .post('/register')
        .send(dataWithWhitespace);
      
      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe('John Doe');
      expect(response.body.data.email).toBe('john.doe@example.com');
      expect(response.body.data.phone).toBe('+1234567890');
      expect(response.body.data.gender).toBe('male');
    });
  });

  describe('Login Validation', () => {
    it('should accept valid login data', async () => {
      const validData = {
        email: 'john.doe@example.com',
        password: 'SecurePass123!'
      };
      
      const response = await request(app)
        .post('/login')
        .send(validData);
      
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Login data valid');
    });

    it('should reject login with missing credentials', async () => {
      const invalidData = {
        email: 'john.doe@example.com'
        // Missing password
      };
      
      const response = await request(app)
        .post('/login')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'password'
      )).toBe(true);
    });

    it('should reject login with invalid email format', async () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'SecurePass123!'
      };
      
      const response = await request(app)
        .post('/login')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'email'
      )).toBe(true);
    });
  });

  describe('Health Record Validation', () => {
    it('should accept valid health record data', async () => {
      const validData = {
        type: 'vitals',
        data: {
          heartRate: 72,
          bloodPressure: { systolic: 120, diastolic: 80 },
          temperature: 98.6,
          weight: 70.5,
          height: 175
        },
        recordedAt: new Date().toISOString(),
        notes: 'Regular checkup'
      };
      
      const response = await request(app)
        .post('/health-record')
        .send(validData);
      
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Health record valid');
    });

    it('should reject health record with invalid type', async () => {
      const invalidData = {
        type: 'invalid-type',
        data: { heartRate: 72 },
        recordedAt: new Date().toISOString()
      };
      
      const response = await request(app)
        .post('/health-record')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'type'
      )).toBe(true);
    });

    it('should reject health record with invalid vital signs', async () => {
      const invalidData = {
        type: 'vitals',
        data: {
          heartRate: -10, // Invalid negative value
          bloodPressure: { systolic: 300, diastolic: 200 }, // Invalid high values
          temperature: 150 // Invalid temperature
        },
        recordedAt: new Date().toISOString()
      };
      
      const response = await request(app)
        .post('/health-record')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });

    it('should reject health record with future timestamp', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 1);
      
      const invalidData = {
        type: 'vitals',
        data: { heartRate: 72 },
        recordedAt: futureDate.toISOString()
      };
      
      const response = await request(app)
        .post('/health-record')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'recordedAt'
      )).toBe(true);
    });
  });

  describe('Appointment Validation', () => {
    it('should accept valid appointment data', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);
      
      const validData = {
        doctorId: '507f1f77bcf86cd799439011',
        appointmentDate: futureDate.toISOString(),
        type: 'consultation',
        reason: 'Regular checkup',
        duration: 30
      };
      
      const response = await request(app)
        .post('/appointment')
        .send(validData);
      
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Appointment valid');
    });

    it('should reject appointment with invalid doctor ID', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);
      
      const invalidData = {
        doctorId: 'invalid-id',
        appointmentDate: futureDate.toISOString(),
        type: 'consultation',
        reason: 'Regular checkup'
      };
      
      const response = await request(app)
        .post('/appointment')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'doctorId'
      )).toBe(true);
    });

    it('should reject appointment with past date', async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      
      const invalidData = {
        doctorId: '507f1f77bcf86cd799439011',
        appointmentDate: pastDate.toISOString(),
        type: 'consultation',
        reason: 'Regular checkup'
      };
      
      const response = await request(app)
        .post('/appointment')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'appointmentDate'
      )).toBe(true);
    });
  });

  describe('Profile Validation', () => {
    it('should accept valid profile update data', async () => {
      const validData = {
        name: 'John Updated Doe',
        phone: '+1987654321',
        emergencyContact: {
          name: 'Jane Doe',
          phone: '+1234567890',
          relationship: 'spouse'
        },
        medicalHistory: {
          allergies: ['peanuts', 'shellfish'],
          medications: ['aspirin'],
          conditions: ['hypertension']
        }
      };
      
      const response = await request(app)
        .put('/profile')
        .send(validData);
      
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Profile valid');
    });

    it('should reject profile with invalid emergency contact', async () => {
      const invalidData = {
        name: 'John Doe',
        emergencyContact: {
          name: 'Jane Doe',
          phone: 'invalid-phone',
          relationship: 'invalid-relationship'
        }
      };
      
      const response = await request(app)
        .put('/profile')
        .send(invalidData);
      
      expect(response.status).toBe(400);
      expect(response.body.errors.length).toBeGreaterThan(0);
    });
  });

  describe('Password Validation', () => {
    it('should accept strong passwords', async () => {
      const strongPasswords = [
        'SecurePass123!',
        'MyP@ssw0rd2024',
        'C0mpl3x!P@ssw0rd',
        'Str0ng#P@ssw0rd123'
      ];
      
      for (const password of strongPasswords) {
        const response = await request(app)
          .post('/validate-password')
          .send({ password });
        
        expect(response.status).toBe(200);
        expect(response.body.valid).toBe(true);
        expect(response.body.errors).toHaveLength(0);
      }
    });

    it('should reject weak passwords', async () => {
      const weakPasswords = [
        '123',
        'password',
        '12345678',
        'Password',
        'password123',
        'PASSWORD123',
        'Pass123'
      ];
      
      for (const password of weakPasswords) {
        const response = await request(app)
          .post('/validate-password')
          .send({ password });
        
        expect(response.status).toBe(200);
        expect(response.body.valid).toBe(false);
        expect(response.body.errors.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Email Validation', () => {
    it('should accept valid email addresses', async () => {
      const validEmails = [
        'user@example.com',
        'test.email@domain.co.uk',
        'user+tag@example.org',
        'firstname.lastname@company.com'
      ];
      
      for (const email of validEmails) {
        const response = await request(app)
          .post('/validate-email')
          .send({ email });
        
        expect(response.status).toBe(200);
        expect(response.body.valid).toBe(true);
      }
    });

    it('should reject invalid email addresses', async () => {
      const invalidEmails = [
        'invalid-email',
        '@example.com',
        'user@',
        'user..name@example.com',
        'user@example',
        'user name@example.com'
      ];
      
      for (const email of invalidEmails) {
        const response = await request(app)
          .post('/validate-email')
          .send({ email });
        
        expect(response.status).toBe(200);
        expect(response.body.valid).toBe(false);
      }
    });
  });

  describe('Phone Validation', () => {
    it('should accept valid phone numbers', async () => {
      const validPhones = [
        '+1234567890',
        '+44 20 7946 0958',
        '+91 98765 43210',
        '(555) 123-4567'
      ];
      
      for (const phone of validPhones) {
        const response = await request(app)
          .post('/validate-phone')
          .send({ phone });
        
        expect(response.status).toBe(200);
        expect(response.body.valid).toBe(true);
      }
    });

    it('should reject invalid phone numbers', async () => {
      const invalidPhones = [
        '123',
        'abc-def-ghij',
        '++1234567890',
        '12345678901234567890'
      ];
      
      for (const phone of invalidPhones) {
        const response = await request(app)
          .post('/validate-phone')
          .send({ phone });
        
        expect(response.status).toBe(200);
        expect(response.body.valid).toBe(false);
      }
    });
  });

  describe('Input Sanitization', () => {
    it('should sanitize HTML and script tags', async () => {
      const maliciousInputs = [
        '<script>alert("xss")</script>',
        '<img src="x" onerror="alert(1)">',
        '<div onclick="malicious()">content</div>',
        'javascript:alert("xss")'
      ];
      
      for (const input of maliciousInputs) {
        const response = await request(app)
          .post('/sanitize')
          .send({ input });
        
        expect(response.status).toBe(200);
        expect(response.body.sanitized).not.toContain('<script>');
        expect(response.body.sanitized).not.toContain('javascript:');
        expect(response.body.sanitized).not.toContain('onerror');
        expect(response.body.sanitized).not.toContain('onclick');
      }
    });

    it('should preserve safe content', async () => {
      const safeInputs = [
        'Hello World',
        'This is a normal sentence.',
        'Email: user@example.com',
        'Phone: +1234567890'
      ];
      
      for (const input of safeInputs) {
        const response = await request(app)
          .post('/sanitize')
          .send({ input });
        
        expect(response.status).toBe(200);
        expect(response.body.sanitized).toBe(input);
      }
    });
  });

  describe('ObjectId Validation', () => {
    it('should accept valid MongoDB ObjectIds', async () => {
      const validIds = [
        '507f1f77bcf86cd799439011',
        '507f191e810c19729de860ea',
        '5f8d0d55b54764421b7156c9'
      ];
      
      for (const id of validIds) {
        const response = await request(app)
          .post(`/validate-id/${id}`);
        
        expect(response.status).toBe(200);
        expect(response.body.valid).toBe(true);
      }
    });

    it('should reject invalid ObjectIds', async () => {
      const invalidIds = [
        'invalid-id',
        '123',
        '507f1f77bcf86cd79943901', // Too short
        '507f1f77bcf86cd799439011x', // Invalid character
        ''
      ];
      
      for (const id of invalidIds) {
        const response = await request(app)
          .post(`/validate-id/${id}`);
        
        expect(response.status).toBe(200);
        expect(response.body.valid).toBe(false);
      }
    });
  });

  describe('Security Tests', () => {
    it('should prevent SQL injection attempts', async () => {
      const sqlInjectionAttempts = [
        "'; DROP TABLE users; --",
        "' OR '1'='1",
        "admin'--",
        "' UNION SELECT * FROM users --"
      ];
      
      for (const attempt of sqlInjectionAttempts) {
        const response = await request(app)
          .post('/login')
          .send({ email: attempt, password: 'password' });
        
        expect(response.status).toBe(400);
        expect(response.body.errors.some(err => 
          err.field === 'email'
        )).toBe(true);
      }
    });

    it('should prevent NoSQL injection attempts', async () => {
      const noSqlInjectionAttempts = [
        { $ne: null },
        { $gt: '' },
        { $regex: '.*' },
        { $where: 'this.password.length > 0' }
      ];
      
      for (const attempt of noSqlInjectionAttempts) {
        const response = await request(app)
          .post('/login')
          .send({ email: 'user@example.com', password: attempt });
        
        expect(response.status).toBe(400);
      }
    });

    it('should handle extremely large payloads', async () => {
      const largeString = 'a'.repeat(10000);
      
      const response = await request(app)
        .post('/register')
        .send({
          name: largeString,
          email: 'user@example.com',
          password: 'SecurePass123!',
          phone: '+1234567890',
          dateOfBirth: '1990-01-01',
          gender: 'male'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.errors.some(err => 
        err.field === 'name'
      )).toBe(true);
    });
  });

  describe('Performance Tests', () => {
    it('should validate requests efficiently', async () => {
      const validData = TestDataGenerator.generateUser();
      const iterations = 100;
      const startTime = Date.now();
      
      const promises = [];
      for (let i = 0; i < iterations; i++) {
        promises.push(
          request(app)
            .post('/register')
            .send({
              ...validData,
              email: `user${i}@example.com`
            })
        );
      }
      
      await Promise.all(promises);
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      // Should validate 100 requests in reasonable time
      expect(duration).toBeLessThan(2000);
    });
  });
});