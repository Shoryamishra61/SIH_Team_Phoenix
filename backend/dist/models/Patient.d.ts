import mongoose, { Document } from 'mongoose';
export interface IPatient extends Document {
    _id: string;
    patientId: string;
    demographics: IDemographics;
    medicalHistory: IMedicalHistory;
    constitutionalAnalysis: IConstitutionalAnalysis;
    consultationHistory: IConsultation[];
    currentDietPlan?: string;
    preferences: IPreferences;
    compliance: ICompliance;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    calculateAge(): number;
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
        vata: number;
        pitta: number;
        kapha: number;
        dominantDosha: 'vata' | 'pitta' | 'kapha' | 'vata-pitta' | 'pitta-kapha' | 'vata-kapha' | 'tridosha';
        assessmentDate: Date;
        assessedBy: string;
    };
    vikriti: {
        vata: number;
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
    dietPlanId?: string;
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
        overallScore: number;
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
            severity: number;
            notes?: string;
        }[];
        overallWellbeing: number;
    }[];
}
export declare const Patient: mongoose.Model<IPatient, {}, {}, {}, mongoose.Document<unknown, {}, IPatient, {}, {}> & IPatient & Required<{
    _id: string;
}> & {
    __v: number;
}, any>;
export default Patient;
//# sourceMappingURL=Patient.d.ts.map