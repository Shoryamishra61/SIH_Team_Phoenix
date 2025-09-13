/**
 * End-to-End Tests for User Workflows
 * Tests complete user journeys from registration to health management
 */

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/app');
const User = require('../../src/models/User');
const HealthRecord = require('../../src/models/HealthRecord');
const Appointment = require('../../src/models/Appointment');
const Doctor = require('../../src/models/Doctor');

describe('End-to-End User Workflows', () => {
  describe('New User Onboarding Journey', () => {
    test('should complete full user onboarding workflow', async () => {
      const userData = {
        name: 'Sarah Johnson',
        email: testUtils.randomEmail(),
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!',
        profile: {
          age: 32,
          gender: 'female',
          height: 168,
          weight: 65,
          activityLevel: 'moderate',
          medicalHistory: {
            conditions: [],
            allergies: ['shellfish'],
            medications: []
          }
        },
        preferences: {
          notifications: {
            email: true,
            push: true,
            sms: false
          },
          privacy: {
            profileVisibility: 'private',
            dataSharing: false
          }
        }
      };

      // Step 1: User Registration
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(registerResponse.status).toBe(201);
      expect(registerResponse.body.data.user.name).toBe(userData.name);
      expect(registerResponse.body.data.user.isEmailVerified).toBe(false);
      
      const userToken = registerResponse.body.data.token;
      const userId = registerResponse.body.data.user.id;

      // Step 2: Email Verification
      const user = await User.findById(userId);
      const verifyResponse = await request(app)
        .post('/api/auth/verify-email')
        .send({ token: user.emailVerificationToken });

      expect(verifyResponse.status).toBe(200);

      // Step 3: Complete Profile Setup
      const profileUpdateResponse = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          profile: {
            ...userData.profile,
            emergencyContact: {
              name: 'John Johnson',
              relationship: 'spouse',
              phone: '+1234567890'
            },
            healthGoals: [
              'weight_management',
              'fitness_improvement',
              'stress_reduction'
            ]
          }
        });

      expect(profileUpdateResponse.status).toBe(200);
      expect(profileUpdateResponse.body.data.user.profile.emergencyContact.name).toBe('John Johnson');

      // Step 4: Add Initial Health Data
      const initialHealthData = {
        type: 'vitals',
        data: {
          bloodPressure: {
            systolic: 118,
            diastolic: 78
          },
          heartRate: 68,
          weight: 65,
          height: 168,
          temperature: 98.6
        },
        source: 'manual',
        notes: 'Initial health assessment'
      };

      const healthRecordResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(initialHealthData);

      expect(healthRecordResponse.status).toBe(201);
      expect(healthRecordResponse.body.data.record.data.bmi).toBeCloseTo(23.03, 2);

      // Step 5: Set Health Goals and Preferences
      const goalsResponse = await request(app)
        .post('/api/health-goals')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          goals: [
            {
              type: 'weight',
              target: 62,
              targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
              priority: 'high'
            },
            {
              type: 'exercise',
              target: '150 minutes per week',
              targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
              priority: 'medium'
            }
          ]
        });

      expect(goalsResponse.status).toBe(201);

      // Step 6: Verify Complete Profile
      const finalProfileResponse = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${userToken}`);

      expect(finalProfileResponse.status).toBe(200);
      const finalUser = finalProfileResponse.body.data.user;
      expect(finalUser.isEmailVerified).toBe(true);
      expect(finalUser.profile.emergencyContact).toBeDefined();
      expect(finalUser.profile.healthGoals).toHaveLength(3);
    });
  });

  describe('Daily Health Tracking Workflow', () => {
    let testUser, userToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser({
        profile: {
          age: 28,
          gender: 'male',
          height: 175,
          weight: 70,
          activityLevel: 'high'
        }
      }));
      await testUser.save();
      
      userToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should complete daily health tracking workflow', async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Step 1: Morning Vitals Entry
      const morningVitals = {
        type: 'vitals',
        data: {
          weight: 69.8,
          bloodPressure: {
            systolic: 120,
            diastolic: 80
          },
          heartRate: 65,
          temperature: 98.4
        },
        recordedAt: new Date(today.getTime() + 7 * 60 * 60 * 1000), // 7 AM
        source: 'manual',
        notes: 'Morning measurement before breakfast'
      };

      const morningResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(morningVitals);

      expect(morningResponse.status).toBe(201);

      // Step 2: Exercise Activity Logging
      const exerciseData = {
        type: 'activity',
        data: {
          activityType: 'running',
          duration: 45, // minutes
          distance: 6.5, // km
          caloriesBurned: 420,
          averageHeartRate: 145,
          maxHeartRate: 165,
          pace: '6:55', // min/km
          route: 'Central Park Loop'
        },
        recordedAt: new Date(today.getTime() + 18 * 60 * 60 * 1000), // 6 PM
        source: 'fitness_tracker',
        notes: 'Evening run, felt great!'
      };

      const exerciseResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(exerciseData);

      expect(exerciseResponse.status).toBe(201);

      // Step 3: Meal Logging
      const mealData = {
        type: 'nutrition',
        data: {
          mealType: 'dinner',
          foods: [
            {
              name: 'Grilled Salmon',
              quantity: 150,
              unit: 'grams',
              calories: 280,
              macros: {
                protein: 39,
                carbs: 0,
                fat: 12
              }
            },
            {
              name: 'Quinoa',
              quantity: 100,
              unit: 'grams',
              calories: 120,
              macros: {
                protein: 4.4,
                carbs: 22,
                fat: 1.9
              }
            },
            {
              name: 'Mixed Vegetables',
              quantity: 200,
              unit: 'grams',
              calories: 80,
              macros: {
                protein: 3,
                carbs: 16,
                fat: 0.5
              }
            }
          ],
          totalCalories: 480,
          totalMacros: {
            protein: 46.4,
            carbs: 38,
            fat: 14.4
          }
        },
        recordedAt: new Date(today.getTime() + 19 * 60 * 60 * 1000), // 7 PM
        source: 'manual',
        notes: 'Post-workout dinner'
      };

      const mealResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(mealData);

      expect(mealResponse.status).toBe(201);

      // Step 4: Sleep Data Entry
      const sleepData = {
        type: 'sleep',
        data: {
          bedtime: new Date(today.getTime() + 22.5 * 60 * 60 * 1000), // 10:30 PM
          wakeTime: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 6.5 * 60 * 60 * 1000), // 6:30 AM next day
          totalSleep: 8, // hours
          sleepQuality: 'good',
          sleepStages: {
            deep: 1.5,
            light: 5.5,
            rem: 1
          },
          restingHeartRate: 58,
          sleepScore: 85
        },
        recordedAt: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000), // Next morning
        source: 'sleep_tracker',
        notes: 'Good night sleep, felt refreshed'
      };

      const sleepResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(sleepData);

      expect(sleepResponse.status).toBe(201);

      // Step 5: Get Daily Summary
      const summaryResponse = await request(app)
        .get(`/api/health-records/daily-summary?date=${today.toISOString().split('T')[0]}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(summaryResponse.status).toBe(200);
      const summary = summaryResponse.body.data.summary;
      expect(summary.vitals).toBeDefined();
      expect(summary.activity).toBeDefined();
      expect(summary.nutrition).toBeDefined();
      expect(summary.sleep).toBeDefined();

      // Step 6: Get Weekly Analytics
      const analyticsResponse = await request(app)
        .get('/api/health-records/analytics?period=week')
        .set('Authorization', `Bearer ${userToken}`);

      expect(analyticsResponse.status).toBe(200);
      expect(analyticsResponse.body.data.analytics.trends).toBeDefined();
    });
  });

  describe('Medical Appointment Workflow', () => {
    let testUser, testDoctor, userToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser());
      await testUser.save();
      
      testDoctor = new Doctor({
        name: 'Dr. Emily Chen',
        email: 'dr.chen@healthcenter.com',
        specialization: 'Cardiology',
        licenseNumber: 'CARD123456',
        phone: '+1234567890',
        bio: 'Experienced cardiologist with 15 years of practice',
        qualifications: ['MD', 'Board Certified Cardiologist'],
        availability: {
          monday: { start: '09:00', end: '17:00' },
          tuesday: { start: '09:00', end: '17:00' },
          wednesday: { start: '09:00', end: '17:00' },
          thursday: { start: '09:00', end: '17:00' },
          friday: { start: '09:00', end: '17:00' }
        },
        consultationFee: 200,
        isActive: true
      });
      await testDoctor.save();
      
      userToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should complete medical appointment workflow', async () => {
      // Step 1: Search for Doctors
      const searchResponse = await request(app)
        .get('/api/doctors?specialization=cardiology&location=nearby')
        .set('Authorization', `Bearer ${userToken}`);

      expect(searchResponse.status).toBe(200);
      expect(searchResponse.body.data.doctors).toHaveLength(1);
      expect(searchResponse.body.data.doctors[0].specialization).toBe('Cardiology');

      // Step 2: View Doctor Profile
      const doctorResponse = await request(app)
        .get(`/api/doctors/${testDoctor._id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(doctorResponse.status).toBe(200);
      expect(doctorResponse.body.data.doctor.name).toBe('Dr. Emily Chen');
      expect(doctorResponse.body.data.doctor.bio).toBeDefined();

      // Step 3: Check Availability
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const availabilityResponse = await request(app)
        .get(`/api/doctors/${testDoctor._id}/availability?date=${nextWeek.toISOString().split('T')[0]}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(availabilityResponse.status).toBe(200);
      expect(availabilityResponse.body.data.slots.length).toBeGreaterThan(0);

      // Step 4: Book Appointment
      const appointmentTime = new Date(nextWeek.getTime() + 10 * 60 * 60 * 1000); // 10 AM
      const bookingData = {
        doctorId: testDoctor._id.toString(),
        type: 'consultation',
        scheduledAt: appointmentTime,
        duration: 30,
        reason: 'Chest pain and irregular heartbeat',
        symptoms: [
          'chest pain',
          'irregular heartbeat',
          'shortness of breath'
        ],
        location: {
          type: 'in_person',
          address: '123 Medical Center Dr, Health City, HC 12345'
        },
        insurance: {
          provider: 'HealthInsure Plus',
          policyNumber: 'HIP123456789'
        }
      };

      const bookingResponse = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData);

      expect(bookingResponse.status).toBe(201);
      expect(bookingResponse.body.data.appointment.status).toBe('scheduled');
      const appointmentId = bookingResponse.body.data.appointment.id;

      // Step 5: Upload Pre-Appointment Documents
      const documentData = {
        appointmentId,
        documents: [
          {
            type: 'medical_history',
            title: 'Previous ECG Results',
            description: 'ECG from last month showing irregular rhythm',
            fileUrl: 'https://example.com/documents/ecg-results.pdf'
          },
          {
            type: 'lab_results',
            title: 'Blood Work',
            description: 'Recent cholesterol and cardiac enzyme tests',
            fileUrl: 'https://example.com/documents/blood-work.pdf'
          }
        ]
      };

      const documentsResponse = await request(app)
        .post(`/api/appointments/${appointmentId}/documents`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(documentData);

      expect(documentsResponse.status).toBe(201);

      // Step 6: Add Pre-Appointment Health Data
      const preAppointmentVitals = {
        type: 'vitals',
        data: {
          bloodPressure: {
            systolic: 145,
            diastolic: 92
          },
          heartRate: 88,
          weight: 75,
          temperature: 98.6
        },
        source: 'manual',
        notes: 'Measured before cardiology appointment',
        appointmentId
      };

      const vitalsResponse = await request(app)
        .post('/api/health-records')
        .set('Authorization', `Bearer ${userToken}`)
        .send(preAppointmentVitals);

      expect(vitalsResponse.status).toBe(201);

      // Step 7: Get Appointment Details
      const appointmentResponse = await request(app)
        .get(`/api/appointments/${appointmentId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(appointmentResponse.status).toBe(200);
      expect(appointmentResponse.body.data.appointment.documents).toHaveLength(2);
      expect(appointmentResponse.body.data.appointment.preAppointmentData).toBeDefined();

      // Step 8: Simulate Appointment Completion (would be done by doctor)
      const completionData = {
        status: 'completed',
        diagnosis: 'Atrial fibrillation with hypertension',
        treatment: {
          medications: [
            {
              name: 'Metoprolol',
              dosage: '50mg',
              frequency: 'twice daily',
              duration: '3 months'
            },
            {
              name: 'Lisinopril',
              dosage: '10mg',
              frequency: 'once daily',
              duration: 'ongoing'
            }
          ],
          recommendations: [
            'Monitor blood pressure daily',
            'Reduce sodium intake',
            'Regular cardio exercise as tolerated',
            'Follow-up in 4 weeks'
          ]
        },
        followUp: {
          required: true,
          timeframe: '4 weeks',
          type: 'in_person'
        },
        notes: 'Patient shows signs of atrial fibrillation. Started on beta-blocker and ACE inhibitor. Lifestyle modifications discussed.'
      };

      // This would typically be done by the doctor's interface
      const completionResponse = await request(app)
        .patch(`/api/appointments/${appointmentId}/complete`)
        .set('Authorization', `Bearer ${userToken}`) // In reality, this would be doctor's token
        .send(completionData);

      expect(completionResponse.status).toBe(200);
      expect(completionResponse.body.data.appointment.status).toBe('completed');

      // Step 9: Schedule Follow-up Appointment
      const followUpTime = new Date(appointmentTime.getTime() + 28 * 24 * 60 * 60 * 1000); // 4 weeks later
      const followUpData = {
        doctorId: testDoctor._id.toString(),
        type: 'follow_up',
        scheduledAt: followUpTime,
        duration: 20,
        reason: 'Follow-up for atrial fibrillation treatment',
        parentAppointmentId: appointmentId,
        location: {
          type: 'in_person',
          address: '123 Medical Center Dr, Health City, HC 12345'
        }
      };

      const followUpResponse = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${userToken}`)
        .send(followUpData);

      expect(followUpResponse.status).toBe(201);
      expect(followUpResponse.body.data.appointment.type).toBe('follow_up');

      // Step 10: Get Appointment History
      const historyResponse = await request(app)
        .get('/api/appointments?status=all')
        .set('Authorization', `Bearer ${userToken}`);

      expect(historyResponse.status).toBe(200);
      expect(historyResponse.body.data.appointments).toHaveLength(2);
    });
  });

  describe('Health Emergency Workflow', () => {
    let testUser, userToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser({
        profile: {
          age: 45,
          gender: 'male',
          medicalHistory: {
            conditions: ['diabetes', 'hypertension'],
            allergies: ['penicillin'],
            medications: ['metformin', 'lisinopril']
          },
          emergencyContact: {
            name: 'Jane Doe',
            relationship: 'spouse',
            phone: '+1234567890'
          }
        }
      }));
      await testUser.save();
      
      userToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should handle health emergency workflow', async () => {
      // Step 1: Emergency Health Record Entry
      const emergencyData = {
        type: 'emergency',
        data: {
          emergencyType: 'cardiac_event',
          symptoms: [
            'severe chest pain',
            'shortness of breath',
            'nausea',
            'sweating'
          ],
          severity: 'critical',
          vitals: {
            bloodPressure: {
              systolic: 180,
              diastolic: 110
            },
            heartRate: 120,
            temperature: 99.2,
            oxygenSaturation: 94
          },
          location: {
            latitude: 40.7128,
            longitude: -74.0060,
            address: '123 Emergency St, New York, NY 10001'
          },
          consciousness: 'alert',
          painLevel: 9
        },
        source: 'emergency_app',
        notes: 'Patient called 911, paramedics en route',
        isEmergency: true
      };

      const emergencyResponse = await request(app)
        .post('/api/health-records/emergency')
        .set('Authorization', `Bearer ${userToken}`)
        .send(emergencyData);

      expect(emergencyResponse.status).toBe(201);
      expect(emergencyResponse.body.data.record.isEmergency).toBe(true);
      expect(emergencyResponse.body.data.emergencyId).toBeDefined();
      
      const emergencyId = emergencyResponse.body.data.emergencyId;

      // Step 2: Get Emergency Medical Summary
      const summaryResponse = await request(app)
        .get(`/api/emergency/${emergencyId}/medical-summary`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(summaryResponse.status).toBe(200);
      const summary = summaryResponse.body.data.summary;
      expect(summary.patient.medicalHistory.conditions).toContain('diabetes');
      expect(summary.patient.medicalHistory.allergies).toContain('penicillin');
      expect(summary.patient.emergencyContact).toBeDefined();
      expect(summary.recentVitals).toBeDefined();

      // Step 3: Emergency Contact Notification
      const notificationResponse = await request(app)
        .post(`/api/emergency/${emergencyId}/notify-contacts`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(notificationResponse.status).toBe(200);
      expect(notificationResponse.body.data.notificationsSent).toBeGreaterThan(0);

      // Step 4: Hospital Admission Record
      const admissionData = {
        hospital: {
          name: 'City General Hospital',
          address: '456 Hospital Ave, New York, NY 10002',
          phone: '+1234567891'
        },
        admissionTime: new Date(),
        department: 'Emergency Department',
        attendingPhysician: 'Dr. Sarah Wilson',
        initialDiagnosis: 'Acute myocardial infarction',
        treatmentPlan: [
          'Cardiac catheterization',
          'Angioplasty if indicated',
          'Cardiac monitoring',
          'Pain management'
        ]
      };

      const admissionResponse = await request(app)
        .post(`/api/emergency/${emergencyId}/hospital-admission`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(admissionData);

      expect(admissionResponse.status).toBe(201);
      expect(admissionResponse.body.data.admission.hospital.name).toBe('City General Hospital');

      // Step 5: Treatment Updates
      const treatmentUpdate = {
        timestamp: new Date(),
        treatment: 'Cardiac catheterization completed',
        findings: 'Blocked LAD artery, stent placed successfully',
        vitals: {
          bloodPressure: {
            systolic: 140,
            diastolic: 85
          },
          heartRate: 85,
          oxygenSaturation: 98
        },
        medications: [
          {
            name: 'Aspirin',
            dosage: '325mg',
            route: 'oral',
            time: new Date()
          },
          {
            name: 'Clopidogrel',
            dosage: '75mg',
            route: 'oral',
            time: new Date()
          }
        ],
        status: 'stable'
      };

      const treatmentResponse = await request(app)
        .post(`/api/emergency/${emergencyId}/treatment-update`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(treatmentUpdate);

      expect(treatmentResponse.status).toBe(201);

      // Step 6: Get Complete Emergency Record
      const completeRecordResponse = await request(app)
        .get(`/api/emergency/${emergencyId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(completeRecordResponse.status).toBe(200);
      const record = completeRecordResponse.body.data.emergency;
      expect(record.timeline).toBeDefined();
      expect(record.timeline.length).toBeGreaterThan(0);
      expect(record.hospitalAdmission).toBeDefined();
      expect(record.treatmentUpdates).toBeDefined();
    });
  });

  describe('Long-term Health Management Workflow', () => {
    let testUser, userToken;

    beforeEach(async () => {
      testUser = new User(await testUtils.createTestUser({
        profile: {
          age: 35,
          gender: 'female',
          medicalHistory: {
            conditions: ['hypothyroidism'],
            medications: ['levothyroxine']
          }
        }
      }));
      await testUser.save();
      
      userToken = testUtils.generateTestToken({
        userId: testUser._id.toString(),
        email: testUser.email,
        role: testUser.role
      });
    });

    test('should complete long-term health management workflow', async () => {
      // Step 1: Set Long-term Health Goals
      const goalsData = {
        goals: [
          {
            type: 'weight_management',
            target: 'Maintain weight between 60-65kg',
            targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            priority: 'high',
            metrics: ['weight', 'bmi', 'body_fat_percentage']
          },
          {
            type: 'thyroid_management',
            target: 'Keep TSH levels between 1-3 mIU/L',
            targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
            priority: 'critical',
            metrics: ['tsh', 't4', 't3']
          },
          {
            type: 'fitness',
            target: 'Exercise 4 times per week, 45 minutes each',
            targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
            priority: 'medium',
            metrics: ['exercise_frequency', 'exercise_duration', 'heart_rate']
          }
        ]
      };

      const goalsResponse = await request(app)
        .post('/api/health-goals')
        .set('Authorization', `Bearer ${userToken}`)
        .send(goalsData);

      expect(goalsResponse.status).toBe(201);
      expect(goalsResponse.body.data.goals).toHaveLength(3);

      // Step 2: Create Medication Reminders
      const medicationData = {
        medications: [
          {
            name: 'Levothyroxine',
            dosage: '75mcg',
            frequency: 'daily',
            time: '07:00',
            duration: 'ongoing',
            reminders: true,
            notes: 'Take on empty stomach, 1 hour before breakfast'
          }
        ]
      };

      const medicationResponse = await request(app)
        .post('/api/medications')
        .set('Authorization', `Bearer ${userToken}`)
        .send(medicationData);

      expect(medicationResponse.status).toBe(201);

      // Step 3: Schedule Regular Health Monitoring
      const monitoringSchedule = {
        schedules: [
          {
            type: 'lab_work',
            frequency: 'quarterly',
            tests: ['TSH', 'Free T4', 'Complete Blood Count'],
            nextDue: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
            reminders: true
          },
          {
            type: 'vitals_check',
            frequency: 'weekly',
            metrics: ['weight', 'blood_pressure', 'heart_rate'],
            nextDue: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            reminders: true
          }
        ]
      };

      const scheduleResponse = await request(app)
        .post('/api/health-monitoring/schedule')
        .set('Authorization', `Bearer ${userToken}`)
        .send(monitoringSchedule);

      expect(scheduleResponse.status).toBe(201);

      // Step 4: Add Regular Health Data Over Time
      const healthDataEntries = [];
      for (let i = 0; i < 12; i++) { // 12 weeks of data
        const weekDate = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000);
        
        healthDataEntries.push({
          type: 'vitals',
          data: {
            weight: 62 + (Math.random() - 0.5) * 2, // Weight fluctuation
            bloodPressure: {
              systolic: 115 + Math.floor(Math.random() * 10),
              diastolic: 75 + Math.floor(Math.random() * 10)
            },
            heartRate: 68 + Math.floor(Math.random() * 8)
          },
          recordedAt: weekDate,
          source: 'manual'
        });

        if (i % 4 === 0) { // Monthly lab results
          healthDataEntries.push({
            type: 'lab_results',
            data: {
              testName: 'Thyroid Function Panel',
              results: {
                tsh: {
                  value: 2.1 + (Math.random() - 0.5) * 0.8,
                  unit: 'mIU/L',
                  normalRange: '0.4-4.0'
                },
                freeT4: {
                  value: 1.3 + (Math.random() - 0.5) * 0.4,
                  unit: 'ng/dL',
                  normalRange: '0.8-1.8'
                }
              }
            },
            recordedAt: weekDate,
            source: 'lab_import'
          });
        }
      }

      // Bulk insert health data
      const bulkResponse = await request(app)
        .post('/api/health-records/bulk')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ records: healthDataEntries });

      expect(bulkResponse.status).toBe(201);
      expect(bulkResponse.body.data.imported).toBe(healthDataEntries.length);

      // Step 5: Generate Long-term Analytics
      const analyticsResponse = await request(app)
        .get('/api/health-records/analytics?period=3months&includeGoals=true')
        .set('Authorization', `Bearer ${userToken}`);

      expect(analyticsResponse.status).toBe(200);
      const analytics = analyticsResponse.body.data.analytics;
      expect(analytics.trends).toBeDefined();
      expect(analytics.goalProgress).toBeDefined();
      expect(analytics.insights).toBeDefined();

      // Step 6: Get Health Report
      const reportResponse = await request(app)
        .get('/api/health-reports/comprehensive?period=3months')
        .set('Authorization', `Bearer ${userToken}`);

      expect(reportResponse.status).toBe(200);
      const report = reportResponse.body.data.report;
      expect(report.summary).toBeDefined();
      expect(report.trends).toBeDefined();
      expect(report.recommendations).toBeDefined();
      expect(report.goalProgress).toBeDefined();

      // Step 7: Share Report with Healthcare Provider
      const shareData = {
        recipientType: 'healthcare_provider',
        recipientEmail: 'doctor@healthcenter.com',
        reportId: report.id,
        accessLevel: 'full',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        message: 'Please review my quarterly health report before our upcoming appointment.'
      };

      const shareResponse = await request(app)
        .post('/api/health-reports/share')
        .set('Authorization', `Bearer ${userToken}`)
        .send(shareData);

      expect(shareResponse.status).toBe(201);
      expect(shareResponse.body.data.shareLink).toBeDefined();
      expect(shareResponse.body.data.accessCode).toBeDefined();
    });
  });
});