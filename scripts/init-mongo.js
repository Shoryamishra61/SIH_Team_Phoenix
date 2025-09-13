// MongoDB initialization script for SIH Health Platform
// This script creates the initial database structure and indexes

print('Starting MongoDB initialization for SIH Health Platform...');

// Switch to the application database
db = db.getSiblingDB('sih_health_db');

// Create collections with validation schemas
print('Creating collections with validation schemas...');

// Users collection
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'password', 'role', 'profile'],
      properties: {
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        },
        password: {
          bsonType: 'string',
          minLength: 6
        },
        role: {
          enum: ['patient', 'doctor', 'admin', 'nurse', 'pharmacist']
        },
        profile: {
          bsonType: 'object',
          required: ['firstName', 'lastName'],
          properties: {
            firstName: { bsonType: 'string' },
            lastName: { bsonType: 'string' },
            dateOfBirth: { bsonType: 'date' },
            gender: { enum: ['male', 'female', 'other'] },
            phone: { bsonType: 'string' },
            address: { bsonType: 'object' }
          }
        },
        isActive: { bsonType: 'bool' },
        emailVerified: { bsonType: 'bool' },
        lastLogin: { bsonType: 'date' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' }
      }
    }
  }
});

// Medical Records collection
db.createCollection('medicalrecords', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['patientId', 'doctorId', 'type'],
      properties: {
        patientId: { bsonType: 'objectId' },
        doctorId: { bsonType: 'objectId' },
        type: {
          enum: ['consultation', 'diagnosis', 'prescription', 'lab_result', 'imaging']
        },
        title: { bsonType: 'string' },
        description: { bsonType: 'string' },
        diagnosis: { bsonType: 'array' },
        medications: { bsonType: 'array' },
        labResults: { bsonType: 'array' },
        attachments: { bsonType: 'array' },
        visitDate: { bsonType: 'date' },
        followUpDate: { bsonType: 'date' },
        status: {
          enum: ['active', 'completed', 'cancelled']
        },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' }
      }
    }
  }
});

// Appointments collection
db.createCollection('appointments', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['patientId', 'doctorId', 'scheduledDate', 'status'],
      properties: {
        patientId: { bsonType: 'objectId' },
        doctorId: { bsonType: 'objectId' },
        scheduledDate: { bsonType: 'date' },
        duration: { bsonType: 'int', minimum: 15, maximum: 180 },
        type: {
          enum: ['consultation', 'follow_up', 'emergency', 'routine_checkup']
        },
        status: {
          enum: ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show']
        },
        notes: { bsonType: 'string' },
        reminderSent: { bsonType: 'bool' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' }
      }
    }
  }
});

// Health Metrics collection
db.createCollection('healthmetrics', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['patientId', 'type', 'value', 'recordedAt'],
      properties: {
        patientId: { bsonType: 'objectId' },
        type: {
          enum: ['blood_pressure', 'heart_rate', 'temperature', 'weight', 'height', 'blood_sugar', 'oxygen_saturation']
        },
        value: { bsonType: 'object' },
        unit: { bsonType: 'string' },
        recordedAt: { bsonType: 'date' },
        recordedBy: { bsonType: 'objectId' },
        deviceId: { bsonType: 'string' },
        notes: { bsonType: 'string' },
        createdAt: { bsonType: 'date' }
      }
    }
  }
});

// Medications collection
db.createCollection('medications', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'genericName', 'category'],
      properties: {
        name: { bsonType: 'string' },
        genericName: { bsonType: 'string' },
        category: { bsonType: 'string' },
        manufacturer: { bsonType: 'string' },
        dosageForm: {
          enum: ['tablet', 'capsule', 'liquid', 'injection', 'cream', 'inhaler']
        },
        strength: { bsonType: 'string' },
        sideEffects: { bsonType: 'array' },
        contraindications: { bsonType: 'array' },
        interactions: { bsonType: 'array' },
        isActive: { bsonType: 'bool' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' }
      }
    }
  }
});

// Prescriptions collection
db.createCollection('prescriptions', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['patientId', 'doctorId', 'medications'],
      properties: {
        patientId: { bsonType: 'objectId' },
        doctorId: { bsonType: 'objectId' },
        medications: {
          bsonType: 'array',
          items: {
            bsonType: 'object',
            required: ['medicationId', 'dosage', 'frequency', 'duration'],
            properties: {
              medicationId: { bsonType: 'objectId' },
              dosage: { bsonType: 'string' },
              frequency: { bsonType: 'string' },
              duration: { bsonType: 'string' },
              instructions: { bsonType: 'string' }
            }
          }
        },
        prescribedDate: { bsonType: 'date' },
        validUntil: { bsonType: 'date' },
        status: {
          enum: ['active', 'completed', 'cancelled']
        },
        pharmacyId: { bsonType: 'objectId' },
        dispensedDate: { bsonType: 'date' },
        createdAt: { bsonType: 'date' },
        updatedAt: { bsonType: 'date' }
      }
    }
  }
});

print('Collections created successfully.');

// Create indexes for better performance
print('Creating indexes...');

// Users indexes
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ 'profile.firstName': 1, 'profile.lastName': 1 });
db.users.createIndex({ isActive: 1 });
db.users.createIndex({ createdAt: 1 });

// Medical Records indexes
db.medicalrecords.createIndex({ patientId: 1 });
db.medicalrecords.createIndex({ doctorId: 1 });
db.medicalrecords.createIndex({ patientId: 1, visitDate: -1 });
db.medicalrecords.createIndex({ type: 1 });
db.medicalrecords.createIndex({ status: 1 });
db.medicalrecords.createIndex({ visitDate: -1 });

// Appointments indexes
db.appointments.createIndex({ patientId: 1 });
db.appointments.createIndex({ doctorId: 1 });
db.appointments.createIndex({ scheduledDate: 1 });
db.appointments.createIndex({ status: 1 });
db.appointments.createIndex({ doctorId: 1, scheduledDate: 1 });
db.appointments.createIndex({ patientId: 1, scheduledDate: -1 });

// Health Metrics indexes
db.healthmetrics.createIndex({ patientId: 1 });
db.healthmetrics.createIndex({ type: 1 });
db.healthmetrics.createIndex({ patientId: 1, type: 1, recordedAt: -1 });
db.healthmetrics.createIndex({ recordedAt: -1 });

// Medications indexes
db.medications.createIndex({ name: 1 });
db.medications.createIndex({ genericName: 1 });
db.medications.createIndex({ category: 1 });
db.medications.createIndex({ isActive: 1 });
db.medications.createIndex({ name: 'text', genericName: 'text' });

// Prescriptions indexes
db.prescriptions.createIndex({ patientId: 1 });
db.prescriptions.createIndex({ doctorId: 1 });
db.prescriptions.createIndex({ prescribedDate: -1 });
db.prescriptions.createIndex({ status: 1 });
db.prescriptions.createIndex({ patientId: 1, prescribedDate: -1 });

print('Indexes created successfully.');

// Create default admin user
print('Creating default admin user...');

const adminUser = {
  email: 'admin@sihhealth.com',
  password: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uO.G', // hashed 'admin123'
  role: 'admin',
  profile: {
    firstName: 'System',
    lastName: 'Administrator',
    phone: '+91-9999999999'
  },
  isActive: true,
  emailVerified: true,
  createdAt: new Date(),
  updatedAt: new Date()
};

try {
  db.users.insertOne(adminUser);
  print('Default admin user created successfully.');
} catch (error) {
  if (error.code === 11000) {
    print('Admin user already exists, skipping creation.');
  } else {
    print('Error creating admin user: ' + error.message);
  }
}

// Create sample medications
print('Creating sample medications...');

const sampleMedications = [
  {
    name: 'Paracetamol',
    genericName: 'Acetaminophen',
    category: 'Analgesic',
    manufacturer: 'Generic Pharma',
    dosageForm: 'tablet',
    strength: '500mg',
    sideEffects: ['Nausea', 'Skin rash'],
    contraindications: ['Liver disease'],
    interactions: ['Warfarin'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Amoxicillin',
    genericName: 'Amoxicillin',
    category: 'Antibiotic',
    manufacturer: 'Generic Pharma',
    dosageForm: 'capsule',
    strength: '250mg',
    sideEffects: ['Diarrhea', 'Nausea', 'Skin rash'],
    contraindications: ['Penicillin allergy'],
    interactions: ['Methotrexate'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Metformin',
    genericName: 'Metformin HCl',
    category: 'Antidiabetic',
    manufacturer: 'Generic Pharma',
    dosageForm: 'tablet',
    strength: '500mg',
    sideEffects: ['Nausea', 'Diarrhea', 'Metallic taste'],
    contraindications: ['Kidney disease', 'Heart failure'],
    interactions: ['Alcohol', 'Contrast dye'],
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

try {
  db.medications.insertMany(sampleMedications);
  print('Sample medications created successfully.');
} catch (error) {
  print('Error creating sample medications: ' + error.message);
}

print('MongoDB initialization completed successfully!');
print('Database: sih_health_db');
print('Collections created: users, medicalrecords, appointments, healthmetrics, medications, prescriptions');
print('Default admin user: admin@sihhealth.com / admin123');
print('Sample medications added for testing.');