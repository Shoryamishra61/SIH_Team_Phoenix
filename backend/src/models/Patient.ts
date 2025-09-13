import mongoose, { Schema, Document } from 'mongoose';

// Interface definitions
export interface IPatient extends Document {
  _id: string;
  patientId: string;
  demographics: IDemographics;
  medicalHistory: IMedicalHistory;
  constitutionalAnalysis: IConstitutionalAnalysis;
  consultationHistory: IConsultation[];
  currentDietPlan?: string; // Reference to PostgreSQL diet plan
  preferences: IPreferences;
  compliance: ICompliance;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  calculateAge(): number; // Add this line
}

export interface IDemographics {
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  age: number;
  gender: 'male' | 'female' | 'other';
  contactInfo: {
    phone: string;
    email?: string;
    address: {
      street: string;
      city: string;
      state: string;
      pincode: string;
      country: string;
    };
  };
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  occupation?: string;
  maritalStatus?: 'single' | 'married' | 'divorced' | 'widowed';
}

export interface IMedicalHistory {
  chronicConditions: string[];
  currentMedications: {
    name: string;
    dosage: string;
    frequency: string;
    startDate: Date;
    prescribedBy: string;
  }[];
  allergies: {
    type: 'food' | 'drug' | 'environmental';
    allergen: string;
    severity: 'mild' | 'moderate' | 'severe';
    reaction: string;
  }[];
  surgicalHistory: {
    procedure: string;
    date: Date;
    hospital: string;
    complications?: string;
  }[];
  familyHistory: {
    relation: string;
    condition: string;
    ageOfOnset?: number;
  }[];
  lifestyle: {
    smokingStatus: 'never' | 'former' | 'current';
    alcoholConsumption: 'none' | 'occasional' | 'moderate' | 'heavy';
    exerciseFrequency: 'none' | 'rare' | 'weekly' | 'daily';
    sleepPattern: {
      averageHours: number;
      bedtime: string;
      wakeupTime: string;
      quality: 'poor' | 'fair' | 'good' | 'excellent';
    };
    stressLevel: 'low' | 'moderate' | 'high';
  };
}

export interface IConstitutionalAnalysis {
  prakriti: {
    vata: number; // 0-100 percentage
    pitta: number;
    kapha: number;
    dominantDosha: 'vata' | 'pitta' | 'kapha' | 'vata-pitta' | 'pitta-kapha' | 'vata-kapha' | 'tridosha';
    assessmentDate: Date;
    assessedBy: string; // Practitioner ID
  };
  vikriti: {
    vata: number; // Current imbalance
    pitta: number;
    kapha: number;
    dominantImbalance: 'vata' | 'pitta' | 'kapha' | 'balanced';
    symptoms: string[];
    assessmentDate: Date;
    assessedBy: string;
  };
  agni: {
    type: 'sama' | 'tikshna' | 'manda' | 'vishama';
    strength: 'weak' | 'moderate' | 'strong';
    symptoms: string[];
    assessmentDate: Date;
  };
  ama: {
    level: 'none' | 'mild' | 'moderate' | 'severe';
    location: string[];
    symptoms: string[];
    assessmentDate: Date;
  };
  ojas: {
    level: 'low' | 'moderate' | 'high';
    indicators: string[];
    assessmentDate: Date;
  };
}

export interface IConsultation {
  consultationId: string;
  date: Date;
  practitionerId: string;
  type: 'initial' | 'follow-up' | 'emergency';
  chiefComplaint: string;
  presentingSymptoms: {
    symptom: string;
    severity: 'mild' | 'moderate' | 'severe';
    duration: string;
    frequency: string;
  }[];
  examination: {
    pulse: {
      rate: number;
      rhythm: string;
      quality: string;
      doshaIndication: string;
    };
    tongue: {
      color: string;
      coating: string;
      texture: string;
      doshaIndication: string;
    };
    eyes: {
      color: string;
      clarity: string;
      doshaIndication: string;
    };
    skin: {
      texture: string;
      color: string;
      temperature: string;
      doshaIndication: string;
    };
    vitals: {
      bloodPressure?: string;
      temperature?: number;
      weight?: number;
      height?: number;
      bmi?: number;
    };
  };
  diagnosis: {
    ayurvedicDiagnosis: string;
    modernDiagnosis?: string;
    doshaImbalance: string;
    severity: 'mild' | 'moderate' | 'severe';
    prognosis: string;
  };
  treatment: {
    dietaryRecommendations: string[];
    lifestyleModifications: string[];
    herbalMedicines: {
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions: string;
    }[];
    therapies: {
      name: string;
      frequency: string;
      duration: string;
      instructions: string;
    }[];
  };
  dietPlanId?: string; // Reference to PostgreSQL diet plan
  followUpDate?: Date;
  notes: string;
  attachments: {
    type: 'image' | 'document' | 'report';
    filename: string;
    url: string;
    uploadDate: Date;
  }[];
}

export interface IPreferences {
  dietaryPreferences: {
    vegetarian: boolean;
    vegan: boolean;
    jain: boolean;
    customRestrictions: string[];
  };
  foodLikes: string[];
  foodDislikes: string[];
  culturalDietaryPractices: string[];
  religiousObservances: string[];
  mealTimings: {
    breakfast: string;
    lunch: string;
    dinner: string;
    snacks: string[];
  };
  cookingMethods: string[];
  spicePreference: 'mild' | 'moderate' | 'spicy';
}

export interface ICompliance {
  dietPlanAdherence: {
    overallScore: number; // 0-100
    lastUpdated: Date;
    missedMeals: number;
    substitutions: {
      originalFood: string;
      substitute: string;
      reason: string;
      date: Date;
    }[];
  };
  medicationAdherence: {
    overallScore: number;
    missedDoses: number;
    lastUpdated: Date;
  };
  lifestyleAdherence: {
    exerciseCompliance: number;
    sleepCompliance: number;
    stressManagementCompliance: number;
    lastUpdated: Date;
  };
  symptomTracking: {
    date: Date;
    symptoms: {
      name: string;
      severity: number; // 1-10
      notes?: string;
    }[];
    overallWellbeing: number; // 1-10
  }[];
}

// Mongoose Schemas
const DemographicsSchema = new Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  contactInfo: {
    phone: { type: String, required: true },
    email: { type: String },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      country: { type: String, default: 'India' }
    }
  },
  emergencyContact: {
    name: { type: String, required: true },
    relationship: { type: String, required: true },
    phone: { type: String, required: true }
  },
  occupation: String,
  maritalStatus: { type: String, enum: ['single', 'married', 'divorced', 'widowed'] }
});

const MedicalHistorySchema = new Schema({
  chronicConditions: [String],
  currentMedications: [{
    name: { type: String, required: true },
    dosage: { type: String, required: true },
    frequency: { type: String, required: true },
    startDate: { type: Date, required: true },
    prescribedBy: { type: String, required: true }
  }],
  allergies: [{
    type: { type: String, enum: ['food', 'drug', 'environmental'], required: true },
    allergen: { type: String, required: true },
    severity: { type: String, enum: ['mild', 'moderate', 'severe'], required: true },
    reaction: { type: String, required: true }
  }],
  surgicalHistory: [{
    procedure: { type: String, required: true },
    date: { type: Date, required: true },
    hospital: { type: String, required: true },
    complications: String
  }],
  familyHistory: [{
    relation: { type: String, required: true },
    condition: { type: String, required: true },
    ageOfOnset: Number
  }],
  lifestyle: {
    smokingStatus: { type: String, enum: ['never', 'former', 'current'], default: 'never' },
    alcoholConsumption: { type: String, enum: ['none', 'occasional', 'moderate', 'heavy'], default: 'none' },
    exerciseFrequency: { type: String, enum: ['none', 'rare', 'weekly', 'daily'], default: 'none' },
    sleepPattern: {
      averageHours: { type: Number, min: 0, max: 24 },
      bedtime: String,
      wakeupTime: String,
      quality: { type: String, enum: ['poor', 'fair', 'good', 'excellent'] }
    },
    stressLevel: { type: String, enum: ['low', 'moderate', 'high'], default: 'moderate' }
  }
});

const ConstitutionalAnalysisSchema = new Schema({
  prakriti: {
    vata: { type: Number, min: 0, max: 100, required: true },
    pitta: { type: Number, min: 0, max: 100, required: true },
    kapha: { type: Number, min: 0, max: 100, required: true },
    dominantDosha: { 
      type: String, 
      enum: ['vata', 'pitta', 'kapha', 'vata-pitta', 'pitta-kapha', 'vata-kapha', 'tridosha'],
      required: true 
    },
    assessmentDate: { type: Date, required: true },
    assessedBy: { type: String, required: true }
  },
  vikriti: {
    vata: { type: Number, min: 0, max: 100, required: true },
    pitta: { type: Number, min: 0, max: 100, required: true },
    kapha: { type: Number, min: 0, max: 100, required: true },
    dominantImbalance: { 
      type: String, 
      enum: ['vata', 'pitta', 'kapha', 'balanced'],
      required: true 
    },
    symptoms: [String],
    assessmentDate: { type: Date, required: true },
    assessedBy: { type: String, required: true }
  },
  agni: {
    type: { type: String, enum: ['sama', 'tikshna', 'manda', 'vishama'], required: true },
    strength: { type: String, enum: ['weak', 'moderate', 'strong'], required: true },
    symptoms: [String],
    assessmentDate: { type: Date, required: true }
  },
  ama: {
    level: { type: String, enum: ['none', 'mild', 'moderate', 'severe'], required: true },
    location: [String],
    symptoms: [String],
    assessmentDate: { type: Date, required: true }
  },
  ojas: {
    level: { type: String, enum: ['low', 'moderate', 'high'], required: true },
    indicators: [String],
    assessmentDate: { type: Date, required: true }
  }
});

const ConsultationSchema = new Schema({
  consultationId: { type: String, required: true, unique: true },
  date: { type: Date, required: true },
  practitionerId: { type: String, required: true },
  type: { type: String, enum: ['initial', 'follow-up', 'emergency'], required: true },
  chiefComplaint: { type: String, required: true },
  presentingSymptoms: [{
    symptom: { type: String, required: true },
    severity: { type: String, enum: ['mild', 'moderate', 'severe'], required: true },
    duration: { type: String, required: true },
    frequency: { type: String, required: true }
  }],
  examination: {
    pulse: {
      rate: Number,
      rhythm: String,
      quality: String,
      doshaIndication: String
    },
    tongue: {
      color: String,
      coating: String,
      texture: String,
      doshaIndication: String
    },
    eyes: {
      color: String,
      clarity: String,
      doshaIndication: String
    },
    skin: {
      texture: String,
      color: String,
      temperature: String,
      doshaIndication: String
    },
    vitals: {
      bloodPressure: String,
      temperature: Number,
      weight: Number,
      height: Number,
      bmi: Number
    }
  },
  diagnosis: {
    ayurvedicDiagnosis: { type: String, required: true },
    modernDiagnosis: String,
    doshaImbalance: { type: String, required: true },
    severity: { type: String, enum: ['mild', 'moderate', 'severe'], required: true },
    prognosis: { type: String, required: true }
  },
  treatment: {
    dietaryRecommendations: [String],
    lifestyleModifications: [String],
    herbalMedicines: [{
      name: { type: String, required: true },
      dosage: { type: String, required: true },
      frequency: { type: String, required: true },
      duration: { type: String, required: true },
      instructions: { type: String, required: true }
    }],
    therapies: [{
      name: { type: String, required: true },
      frequency: { type: String, required: true },
      duration: { type: String, required: true },
      instructions: { type: String, required: true }
    }]
  },
  dietPlanId: String,
  followUpDate: Date,
  notes: { type: String, required: true },
  attachments: [{
    type: { type: String, enum: ['image', 'document', 'report'], required: true },
    filename: { type: String, required: true },
    url: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now }
  }]
});

const PreferencesSchema = new Schema({
  dietaryPreferences: {
    vegetarian: { type: Boolean, default: false },
    vegan: { type: Boolean, default: false },
    jain: { type: Boolean, default: false },
    customRestrictions: [String]
  },
  foodLikes: [String],
  foodDislikes: [String],
  culturalDietaryPractices: [String],
  religiousObservances: [String],
  mealTimings: {
    breakfast: String,
    lunch: String,
    dinner: String,
    snacks: [String]
  },
  cookingMethods: [String],
  spicePreference: { type: String, enum: ['mild', 'moderate', 'spicy'], default: 'moderate' }
});

const ComplianceSchema = new Schema({
  dietPlanAdherence: {
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
    missedMeals: { type: Number, default: 0 },
    substitutions: [{
      originalFood: { type: String, required: true },
      substitute: { type: String, required: true },
      reason: { type: String, required: true },
      date: { type: Date, required: true }
    }]
  },
  medicationAdherence: {
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    missedDoses: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now }
  },
  lifestyleAdherence: {
    exerciseCompliance: { type: Number, min: 0, max: 100, default: 0 },
    sleepCompliance: { type: Number, min: 0, max: 100, default: 0 },
    stressManagementCompliance: { type: Number, min: 0, max: 100, default: 0 },
    lastUpdated: { type: Date, default: Date.now }
  },
  symptomTracking: [{
    date: { type: Date, required: true },
    symptoms: [{
      name: { type: String, required: true },
      severity: { type: Number, min: 1, max: 10, required: true },
      notes: String
    }],
    overallWellbeing: { type: Number, min: 1, max: 10, required: true }
  }]
});

// Main Patient Schema
const PatientSchema = new Schema({
  patientId: { 
    type: String, 
    required: true, 
    unique: true,
    index: true
  },
  demographics: { type: DemographicsSchema, required: true },
  medicalHistory: { type: MedicalHistorySchema, required: true },
  constitutionalAnalysis: { type: ConstitutionalAnalysisSchema, required: true },
  consultationHistory: [ConsultationSchema],
  currentDietPlan: String, // Reference to PostgreSQL diet plan
  preferences: { type: PreferencesSchema, required: true },
  compliance: { type: ComplianceSchema, required: true },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true,
  collection: 'patients'
});

// Indexes for performance
PatientSchema.index({ 'demographics.contactInfo.phone': 1 });
PatientSchema.index({ 'demographics.contactInfo.email': 1 });
PatientSchema.index({ 'consultationHistory.practitionerId': 1 });
PatientSchema.index({ 'constitutionalAnalysis.prakriti.dominantDosha': 1 });
PatientSchema.index({ createdAt: -1 });

// Virtual for full name
PatientSchema.virtual('fullName').get(function() {
  return `${this.demographics.firstName} ${this.demographics.lastName}`;
});

// Method to calculate age
PatientSchema.methods.calculateAge = function() {
  const today = new Date();
  const birthDate = new Date(this.demographics.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

// Pre-save middleware to update age
PatientSchema.pre<IPatient>('save', function(next) {
  if (this.demographics.dateOfBirth) {
    this.demographics.age = this.calculateAge();
  }
  next();
});

export const Patient = mongoose.model<IPatient>('Patient', PatientSchema);
export default Patient;