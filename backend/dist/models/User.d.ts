import mongoose, { Document } from 'mongoose';
interface IUser extends Document {
    email: string;
    password?: string;
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    gender: 'male' | 'female' | 'other' | 'prefer-not-to-say';
    phoneNumber?: string;
    profilePicture?: string | null;
    role: 'user' | 'doctor' | 'nutritionist' | 'admin';
    isEmailVerified: boolean;
    emailVerificationToken?: string;
    emailVerificationExpires?: Date;
    passwordResetToken?: string;
    passwordResetExpires?: Date;
    refreshTokens: {
        token: string;
        createdAt: Date;
        userAgent?: string;
        ipAddress?: string;
    }[];
    loginAttempts: number;
    accountLocked: boolean;
    lockUntil?: Date;
    lastLogin?: Date;
    lastLoginIP?: string;
    healthProfile: {
        height?: {
            value?: number;
            unit?: string;
        };
        weight?: {
            value?: number;
            unit?: string;
        };
        bloodType?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'unknown';
        allergies: {
            name?: string;
            severity?: 'mild' | 'moderate' | 'severe';
            notes?: string;
        }[];
        medicalConditions: {
            condition?: string;
            diagnosedDate?: Date;
            status?: 'active' | 'resolved' | 'managed';
            notes?: string;
        }[];
        medications: {
            name?: string;
            dosage?: string;
            frequency?: string;
            startDate?: Date;
            endDate?: Date;
            prescribedBy?: string;
            notes?: string;
        }[];
        emergencyContact?: {
            name?: string;
            relationship?: string;
            phoneNumber?: string;
            email?: string;
        };
    };
    ayurvedicProfile: {
        constitution?: {
            primary?: 'vata' | 'pitta' | 'kapha';
            secondary?: 'vata' | 'pitta' | 'kapha';
            assessmentDate?: Date;
            assessmentScore?: {
                vata?: number;
                pitta?: number;
                kapha?: number;
            };
        };
        currentImbalance?: 'vata' | 'pitta' | 'kapha' | 'balanced';
        lifestyle?: {
            sleepPattern?: {
                bedtime?: string;
                wakeTime?: string;
                quality?: 'poor' | 'fair' | 'good' | 'excellent';
            };
            stressLevel?: 'low' | 'moderate' | 'high' | 'very-high';
            exerciseFrequency?: 'none' | 'rarely' | 'weekly' | 'daily';
            dietaryPreferences: string[];
        };
    };
    fitnessProfile?: {
        activityLevel?: 'sedentary' | 'lightly-active' | 'moderately-active' | 'very-active' | 'extremely-active';
        fitnessGoals: string[];
        preferredActivities: string[];
        workoutSchedule?: {
            frequency?: number;
            duration?: number;
            preferredTime?: 'morning' | 'afternoon' | 'evening' | 'night';
        };
    };
    connectedDevices: {
        deviceType?: string;
        deviceId?: string;
        isActive?: boolean;
        lastSync?: Date;
        permissions: string[];
    }[];
    profile: {
        isProfileComplete: boolean;
        preferences: {
            language: string;
            timezone: string;
            units: {
                weight: string;
                height: string;
                temperature: string;
            };
            notifications: {
                email: boolean;
                push: boolean;
                sms: boolean;
                healthReminders: boolean;
                mealReminders: boolean;
                medicationReminders: boolean;
                appointmentReminders: boolean;
            };
            privacy: {
                shareHealthData: boolean;
                shareWithDoctors: boolean;
                shareWithResearchers: boolean;
                allowDataExport: boolean;
            };
        };
    };
    subscription?: {
        plan?: 'free' | 'basic' | 'premium' | 'family';
        status?: 'active' | 'inactive' | 'cancelled' | 'expired';
        startDate?: Date;
        endDate?: Date;
        autoRenew?: boolean;
        paymentMethod?: string;
    };
    analytics?: {
        totalLogins?: number;
        lastActiveDate?: Date;
        featureUsage?: {
            healthMonitoring?: number;
            mealPlanning?: number;
            aiConsultation?: number;
            foodRecognition?: number;
        };
    };
    fullName: string;
    age: number | null;
    bmi: string | null;
    comparePassword(candidatePassword: string): Promise<boolean>;
    isProfileComplete(): boolean;
    cleanExpiredTokens(): void;
}
declare const _default: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=User.d.ts.map