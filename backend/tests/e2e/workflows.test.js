// End-to-end tests for complete user workflows
// Tests realistic user scenarios from start to finish

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/server');
const User = require('../../src/models/User');
const Patient = require('../../src/models/Patient');
const HealthRecord = require('../../src/models/HealthRecord');
const Medication = require('../../src/models/Medication');
const Appointment = require('../../src/models/Appointment');

// Test database setup
const MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/sih_health_e2e_test';

describe('End-to-End Workflow Tests', () => {
  let doctorToken, patientToken, adminToken;
  let doctorUser, patientUser, adminUser;
  let testPatient, testHealthRecord, testAppointment;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });
    }
  });

  beforeEach(async () => {
    // Clean database
    await User.deleteMany({});
    await Patient.deleteMany({});
    await HealthRecord.deleteMany({});
    await Medication.deleteMany({});
    await Appointment.deleteMany({});

    // Create test users with different roles
    const doctorData = {
      email: 'doctor@hospital.com',
      password: 'doctor123',
      firstName: 'Dr. John',
      lastName: 'Smith',
      role: 'doctor',
      specialization: 'General Medicine',
      licenseNumber: 'MD12345'
    };

    const patientData = {
      email: 'patient@example.com',
      password: 'patient123',
      firstName: 'Jane',
      lastName: 'Doe',
      role: 'patient'
    };

    const adminData = {
      email: 'admin@hospital.com',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin'
    };

    // Register users
    const doctorResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(doctorData);
    
    const patientResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(patientData);
    
    const adminResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(adminData);

    doctorToken = doctorResponse.body.token;
    patientToken = patientResponse.body.token;
    adminToken = adminResponse.body.token;
    
    doctorUser = doctorResponse.body.user;
    patientUser = patientResponse.body.user;
    adminUser = adminResponse.body.user;
  });

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.dropDatabase();
      await mongoose.connection.close();
    }
  });

  describe('Complete Patient Registration and Treatment Workflow', () => {
    test('should complete full patient onboarding and first consultation', async () => {
      // Step 1: Doctor creates a new patient profile
      const patientProfileData = {
        personalInfo: {
          firstName: 'Michael',
          lastName: 'Johnson',
          dateOfBirth: new Date('1985-03-15'),
          gender: 'male',
          phoneNumber: '+1234567890',
          email: 'michael.johnson@example.com',
          ssn: '123-45-6789'
        },
        address: {
          street: '456 Oak Avenue',
          city: 'Springfield',
          state: 'IL',
          zipCode: '62701',
          country: 'USA'
        },
        emergencyContact: {
          name: 'Sarah Johnson',
          relationship: 'spouse',
          phoneNumber: '+1234567891',
          email: 'sarah.johnson@example.com'
        },
        insurance: {
          provider: 'HealthCare Plus',
          policyNumber: 'HCP123456789',
          groupNumber: 'GRP001'
        },
        medicalHistory: {
          allergies: ['penicillin', 'shellfish'],
          chronicConditions: ['hypertension'],
          previousSurgeries: [],
          familyHistory: ['diabetes', 'heart disease']
        }
      };

      const patientResponse = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(patientProfileData)
        .expect(201);

      testPatient = patientResponse.body.patient;
      expect(testPatient.patientId).toBeDefined();
      expect(testPatient.personalInfo.firstName).toBe('Michael');

      // Step 2: Schedule an appointment
      const appointmentData = {
        patientId: testPatient._id,
        doctorId: doctorUser._id,
        appointmentDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        appointmentTime: '10:00',
        type: 'consultation',
        reason: 'Annual checkup',
        duration: 30
      };

      const appointmentResponse = await request(app)
        .post('/api/v1/appointments')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(appointmentData)
        .expect(201);

      testAppointment = appointmentResponse.body.appointment;
      expect(testAppointment.status).toBe('scheduled');

      // Step 3: Conduct consultation and create health record
      const healthRecordData = {
        patientId: testPatient._id,
        appointmentId: testAppointment._id,
        recordType: 'consultation',
        chiefComplaint: 'Annual physical examination',
        presentIllness: 'Patient reports feeling well overall',
        diagnosis: 'Routine physical - no acute findings',
        symptoms: [],
        treatment: 'Continue current medications, lifestyle counseling',
        vitalSigns: {
          bloodPressure: { systolic: 135, diastolic: 85 },
          heartRate: 78,
          temperature: 98.4,
          respiratoryRate: 16,
          oxygenSaturation: 98,
          weight: 180,
          height: 70
        },
        physicalExam: {
          general: 'Well-appearing male in no acute distress',
          cardiovascular: 'Regular rate and rhythm, no murmurs',
          respiratory: 'Clear to auscultation bilaterally',
          abdomen: 'Soft, non-tender, no masses'
        },
        labResults: [
          {
            testName: 'Complete Blood Count',
            results: 'Within normal limits',
            date: new Date()
          },
          {
            testName: 'Basic Metabolic Panel',
            results: 'Glucose slightly elevated at 110 mg/dL',
            date: new Date()
          }
        ],
        medications: [],
        followUpInstructions: 'Return in 6 months for follow-up, monitor blood pressure'
      };

      const healthRecordResponse = await request(app)
        .post('/api/v1/health-records')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(healthRecordData)
        .expect(201);

      testHealthRecord = healthRecordResponse.body.healthRecord;
      expect(testHealthRecord.diagnosis).toBe('Routine physical - no acute findings');

      // Step 4: Prescribe medications
      const medicationData = {
        patientId: testPatient._id,
        healthRecordId: testHealthRecord._id,
        medications: [
          {
            name: 'Lisinopril',
            dosage: '10mg',
            frequency: 'once daily',
            duration: '30 days',
            instructions: 'Take with or without food',
            prescribedBy: doctorUser._id
          }
        ]
      };

      const prescriptionResponse = await request(app)
        .post('/api/v1/prescriptions')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(medicationData)
        .expect(201);

      expect(prescriptionResponse.body.prescription.medications).toHaveLength(1);

      // Step 5: Update appointment status to completed
      const appointmentUpdateResponse = await request(app)
        .put(`/api/v1/appointments/${testAppointment._id}`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .send({ status: 'completed' })
        .expect(200);

      expect(appointmentUpdateResponse.body.appointment.status).toBe('completed');

      // Step 6: Verify patient can access their records
      const patientRecordsResponse = await request(app)
        .get(`/api/v1/health-records/patient/${testPatient._id}`)
        .set('Authorization', `Bearer ${patientToken}`)
        .expect(200);

      expect(patientRecordsResponse.body.healthRecords).toHaveLength(1);
      expect(patientRecordsResponse.body.healthRecords[0].diagnosis).toBe('Routine physical - no acute findings');
    });
  });

  describe('Emergency Care Workflow', () => {
    test('should handle emergency patient admission and treatment', async () => {
      // Step 1: Quick patient registration for emergency
      const emergencyPatientData = {
        personalInfo: {
          firstName: 'Emergency',
          lastName: 'Patient',
          dateOfBirth: new Date('1975-08-20'),
          gender: 'female',
          phoneNumber: '+1987654321'
        },
        emergencyContact: {
          name: 'John Patient',
          relationship: 'husband',
          phoneNumber: '+1987654322'
        },
        medicalHistory: {
          allergies: ['latex'],
          chronicConditions: ['asthma']
        }
      };

      const emergencyPatientResponse = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(emergencyPatientData)
        .expect(201);

      const emergencyPatient = emergencyPatientResponse.body.patient;

      // Step 2: Create emergency health record
      const emergencyRecordData = {
        patientId: emergencyPatient._id,
        recordType: 'emergency',
        chiefComplaint: 'Severe chest pain',
        presentIllness: 'Patient presents with acute onset chest pain, 8/10 severity',
        diagnosis: 'Acute myocardial infarction - STEMI',
        symptoms: ['chest pain', 'shortness of breath', 'nausea'],
        treatment: 'Emergency cardiac catheterization, stent placement',
        vitalSigns: {
          bloodPressure: { systolic: 90, diastolic: 60 },
          heartRate: 110,
          temperature: 99.2,
          respiratoryRate: 22,
          oxygenSaturation: 94
        },
        priority: 'critical',
        admissionDate: new Date(),
        medications: [
          {
            name: 'Aspirin',
            dosage: '325mg',
            route: 'oral',
            frequency: 'stat'
          },
          {
            name: 'Metoprolol',
            dosage: '25mg',
            route: 'oral',
            frequency: 'twice daily'
          }
        ]
      };

      const emergencyRecordResponse = await request(app)
        .post('/api/v1/health-records')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(emergencyRecordData)
        .expect(201);

      expect(emergencyRecordResponse.body.healthRecord.priority).toBe('critical');
      expect(emergencyRecordResponse.body.healthRecord.recordType).toBe('emergency');

      // Step 3: Add follow-up records
      const followUpData = {
        patientId: emergencyPatient._id,
        recordType: 'progress_note',
        diagnosis: 'Post-MI, stable condition',
        treatment: 'Continued monitoring, cardiac rehabilitation referral',
        vitalSigns: {
          bloodPressure: { systolic: 120, diastolic: 75 },
          heartRate: 85,
          oxygenSaturation: 98
        }
      };

      const followUpResponse = await request(app)
        .post('/api/v1/health-records')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(followUpData)
        .expect(201);

      expect(followUpResponse.body.healthRecord.recordType).toBe('progress_note');
    });
  });

  describe('Multi-Doctor Collaboration Workflow', () => {
    test('should handle patient referral between specialists', async () => {
      // Create specialist doctor
      const specialistData = {
        email: 'cardiologist@hospital.com',
        password: 'specialist123',
        firstName: 'Dr. Sarah',
        lastName: 'Wilson',
        role: 'doctor',
        specialization: 'Cardiology',
        licenseNumber: 'MD67890'
      };

      const specialistResponse = await request(app)
        .post('/api/v1/auth/register')
        .send(specialistData);

      const specialistToken = specialistResponse.body.token;
      const specialistUser = specialistResponse.body.user;

      // Step 1: Primary care creates patient
      const patientData = {
        personalInfo: {
          firstName: 'Referral',
          lastName: 'Patient',
          dateOfBirth: new Date('1960-12-10'),
          gender: 'male'
        }
      };

      const patientResponse = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(patientData)
        .expect(201);

      const patient = patientResponse.body.patient;

      // Step 2: Primary care creates initial record
      const initialRecordData = {
        patientId: patient._id,
        recordType: 'consultation',
        diagnosis: 'Chest pain, rule out cardiac etiology',
        treatment: 'Referral to cardiology for further evaluation'
      };

      await request(app)
        .post('/api/v1/health-records')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(initialRecordData)
        .expect(201);

      // Step 3: Create referral
      const referralData = {
        patientId: patient._id,
        fromDoctorId: doctorUser._id,
        toDoctorId: specialistUser._id,
        reason: 'Cardiac evaluation for chest pain',
        urgency: 'routine',
        notes: 'Patient has intermittent chest pain, EKG normal'
      };

      const referralResponse = await request(app)
        .post('/api/v1/referrals')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(referralData)
        .expect(201);

      expect(referralResponse.body.referral.status).toBe('pending');

      // Step 4: Specialist accepts referral and creates record
      await request(app)
        .put(`/api/v1/referrals/${referralResponse.body.referral._id}`)
        .set('Authorization', `Bearer ${specialistToken}`)
        .send({ status: 'accepted' })
        .expect(200);

      const specialistRecordData = {
        patientId: patient._id,
        recordType: 'specialist_consultation',
        diagnosis: 'Atypical chest pain, likely musculoskeletal',
        treatment: 'Reassurance, follow-up with primary care',
        specialistNotes: 'Stress test negative, echocardiogram normal'
      };

      const specialistRecordResponse = await request(app)
        .post('/api/v1/health-records')
        .set('Authorization', `Bearer ${specialistToken}`)
        .send(specialistRecordData)
        .expect(201);

      expect(specialistRecordResponse.body.healthRecord.recordType).toBe('specialist_consultation');

      // Step 5: Verify both doctors can access patient records
      const primaryCareRecords = await request(app)
        .get(`/api/v1/health-records/patient/${patient._id}`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(200);

      const specialistRecords = await request(app)
        .get(`/api/v1/health-records/patient/${patient._id}`)
        .set('Authorization', `Bearer ${specialistToken}`)
        .expect(200);

      expect(primaryCareRecords.body.healthRecords).toHaveLength(2);
      expect(specialistRecords.body.healthRecords).toHaveLength(2);
    });
  });

  describe('Administrative Workflow', () => {
    test('should handle admin user management and reporting', async () => {
      // Step 1: Admin creates multiple test patients
      const patients = [];
      for (let i = 0; i < 5; i++) {
        const patientData = {
          personalInfo: {
            firstName: `Patient${i}`,
            lastName: 'Test',
            dateOfBirth: new Date(1980 + i, 1, 1),
            gender: i % 2 === 0 ? 'male' : 'female'
          }
        };

        const response = await request(app)
          .post('/api/v1/patients')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(patientData)
          .expect(201);

        patients.push(response.body.patient);
      }

      // Step 2: Generate analytics report
      const analyticsResponse = await request(app)
        .get('/api/v1/admin/analytics')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(analyticsResponse.body.totalPatients).toBeGreaterThanOrEqual(5);
      expect(analyticsResponse.body.totalUsers).toBeGreaterThanOrEqual(3);

      // Step 3: Get user management data
      const usersResponse = await request(app)
        .get('/api/v1/admin/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(usersResponse.body.users).toHaveLength(3); // doctor, patient, admin

      // Step 4: Update user role
      const roleUpdateResponse = await request(app)
        .put(`/api/v1/admin/users/${patientUser._id}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: 'nurse' })
        .expect(200);

      expect(roleUpdateResponse.body.user.role).toBe('nurse');

      // Step 5: Generate audit log
      const auditResponse = await request(app)
        .get('/api/v1/admin/audit-log')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(auditResponse.body.auditLog)).toBe(true);
    });
  });

  describe('Data Export and Backup Workflow', () => {
    test('should export patient data and create backups', async () => {
      // Create test patient with records
      const patientData = {
        personalInfo: {
          firstName: 'Export',
          lastName: 'Test',
          dateOfBirth: new Date('1990-01-01'),
          gender: 'male'
        }
      };

      const patientResponse = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(patientData)
        .expect(201);

      const patient = patientResponse.body.patient;

      // Create health record
      const recordData = {
        patientId: patient._id,
        recordType: 'consultation',
        diagnosis: 'Test diagnosis'
      };

      await request(app)
        .post('/api/v1/health-records')
        .set('Authorization', `Bearer ${doctorToken}`)
        .send(recordData)
        .expect(201);

      // Export patient data
      const exportResponse = await request(app)
        .get(`/api/v1/patients/${patient._id}/export`)
        .set('Authorization', `Bearer ${doctorToken}`)
        .expect(200);

      expect(exportResponse.body.patient).toBeDefined();
      expect(exportResponse.body.healthRecords).toBeDefined();
      expect(exportResponse.body.exportDate).toBeDefined();

      // Test backup creation (admin only)
      const backupResponse = await request(app)
        .post('/api/v1/admin/backup')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ type: 'full' })
        .expect(200);

      expect(backupResponse.body.backupId).toBeDefined();
      expect(backupResponse.body.status).toBe('initiated');
    });
  });
});