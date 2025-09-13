"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Patient = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const DemographicsSchema = new mongoose_1.Schema({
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
const MedicalHistorySchema = new mongoose_1.Schema({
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
const ConstitutionalAnalysisSchema = new mongoose_1.Schema({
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
const ConsultationSchema = new mongoose_1.Schema({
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
const PreferencesSchema = new mongoose_1.Schema({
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
const ComplianceSchema = new mongoose_1.Schema({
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
const PatientSchema = new mongoose_1.Schema({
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
    currentDietPlan: String,
    preferences: { type: PreferencesSchema, required: true },
    compliance: { type: ComplianceSchema, required: true },
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true,
    collection: 'patients'
});
PatientSchema.index({ 'demographics.contactInfo.phone': 1 });
PatientSchema.index({ 'demographics.contactInfo.email': 1 });
PatientSchema.index({ 'consultationHistory.practitionerId': 1 });
PatientSchema.index({ 'constitutionalAnalysis.prakriti.dominantDosha': 1 });
PatientSchema.index({ createdAt: -1 });
PatientSchema.virtual('fullName').get(function () {
    return `${this.demographics.firstName} ${this.demographics.lastName}`;
});
PatientSchema.methods.calculateAge = function () {
    const today = new Date();
    const birthDate = new Date(this.demographics.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
};
PatientSchema.pre('save', function (next) {
    if (this.demographics.dateOfBirth) {
        this.demographics.age = this.calculateAge();
    }
    next();
});
exports.Patient = mongoose_1.default.model('Patient', PatientSchema);
exports.default = exports.Patient;
//# sourceMappingURL=Patient.js.map