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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const userSchema = new mongoose_1.Schema({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters long'],
        select: false
    },
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true,
        maxlength: [50, 'First name cannot exceed 50 characters']
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true,
        maxlength: [50, 'Last name cannot exceed 50 characters']
    },
    dateOfBirth: {
        type: Date,
        required: [true, 'Date of birth is required']
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other', 'prefer-not-to-say'],
        required: [true, 'Gender is required']
    },
    phoneNumber: {
        type: String,
        trim: true,
        match: [/^[+]?[1-9]\d{1,14}$/, 'Please provide a valid phone number']
    },
    profilePicture: {
        type: String,
        default: null
    },
    role: {
        type: String,
        enum: ['user', 'doctor', 'nutritionist', 'admin'],
        default: 'user'
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    emailVerificationToken: String,
    emailVerificationExpires: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
    refreshTokens: [{
            token: String,
            createdAt: Date,
            userAgent: String,
            ipAddress: String
        }],
    loginAttempts: {
        type: Number,
        default: 0
    },
    accountLocked: {
        type: Boolean,
        default: false
    },
    lockUntil: Date,
    lastLogin: Date,
    lastLoginIP: String,
    healthProfile: {
        height: {
            value: Number,
            unit: { type: String, default: 'cm' }
        },
        weight: {
            value: Number,
            unit: { type: String, default: 'kg' }
        },
        bloodType: {
            type: String,
            enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown']
        },
        allergies: [{
                name: String,
                severity: {
                    type: String,
                    enum: ['mild', 'moderate', 'severe']
                },
                notes: String
            }],
        medicalConditions: [{
                condition: String,
                diagnosedDate: Date,
                status: {
                    type: String,
                    enum: ['active', 'resolved', 'managed']
                },
                notes: String
            }],
        medications: [{
                name: String,
                dosage: String,
                frequency: String,
                startDate: Date,
                endDate: Date,
                prescribedBy: String,
                notes: String
            }],
        emergencyContact: {
            name: String,
            relationship: String,
            phoneNumber: String,
            email: String
        }
    },
    ayurvedicProfile: {
        constitution: {
            primary: {
                type: String,
                enum: ['vata', 'pitta', 'kapha']
            },
            secondary: {
                type: String,
                enum: ['vata', 'pitta', 'kapha']
            },
            assessmentDate: Date,
            assessmentScore: {
                vata: Number,
                pitta: Number,
                kapha: Number
            }
        },
        currentImbalance: {
            type: String,
            enum: ['vata', 'pitta', 'kapha', 'balanced']
        },
        lifestyle: {
            sleepPattern: {
                bedtime: String,
                wakeTime: String,
                quality: {
                    type: String,
                    enum: ['poor', 'fair', 'good', 'excellent']
                }
            },
            stressLevel: {
                type: String,
                enum: ['low', 'moderate', 'high', 'very-high']
            },
            exerciseFrequency: {
                type: String,
                enum: ['none', 'rarely', 'weekly', 'daily']
            },
            dietaryPreferences: [{
                    type: String,
                    enum: ['vegetarian', 'vegan', 'non-vegetarian', 'jain', 'gluten-free', 'dairy-free']
                }]
        }
    },
    fitnessProfile: {
        activityLevel: {
            type: String,
            enum: ['sedentary', 'lightly-active', 'moderately-active', 'very-active', 'extremely-active']
        },
        fitnessGoals: [{
                type: String,
                enum: ['weight-loss', 'weight-gain', 'muscle-gain', 'endurance', 'flexibility', 'general-health']
            }],
        preferredActivities: [String],
        workoutSchedule: {
            frequency: Number,
            duration: Number,
            preferredTime: {
                type: String,
                enum: ['morning', 'afternoon', 'evening', 'night']
            }
        }
    },
    connectedDevices: [{
            deviceType: {
                type: String,
                enum: ['fitbit', 'apple-watch', 'garmin', 'samsung-health', 'google-fit', 'other']
            },
            deviceId: String,
            isActive: {
                type: Boolean,
                default: true
            },
            lastSync: Date,
            permissions: [{
                    type: String,
                    enum: ['heart-rate', 'steps', 'sleep', 'calories', 'exercise', 'location']
                }]
        }],
    profile: {
        isProfileComplete: {
            type: Boolean,
            default: false
        },
        preferences: {
            language: {
                type: String,
                default: 'en',
                enum: ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'or', 'pa', 'as']
            },
            timezone: {
                type: String,
                default: 'Asia/Kolkata'
            },
            units: {
                weight: {
                    type: String,
                    enum: ['kg', 'lbs'],
                    default: 'kg'
                },
                height: {
                    type: String,
                    enum: ['cm', 'ft'],
                    default: 'cm'
                },
                temperature: {
                    type: String,
                    enum: ['celsius', 'fahrenheit'],
                    default: 'celsius'
                }
            },
            notifications: {
                email: {
                    type: Boolean,
                    default: true
                },
                push: {
                    type: Boolean,
                    default: true
                },
                sms: {
                    type: Boolean,
                    default: false
                },
                healthReminders: {
                    type: Boolean,
                    default: true
                },
                mealReminders: {
                    type: Boolean,
                    default: true
                },
                medicationReminders: {
                    type: Boolean,
                    default: true
                },
                appointmentReminders: {
                    type: Boolean,
                    default: true
                }
            },
            privacy: {
                shareHealthData: {
                    type: Boolean,
                    default: false
                },
                shareWithDoctors: {
                    type: Boolean,
                    default: true
                },
                shareWithResearchers: {
                    type: Boolean,
                    default: false
                },
                allowDataExport: {
                    type: Boolean,
                    default: true
                }
            }
        }
    },
    subscription: {
        plan: {
            type: String,
            enum: ['free', 'basic', 'premium', 'family'],
            default: 'free'
        },
        status: {
            type: String,
            enum: ['active', 'inactive', 'cancelled', 'expired'],
            default: 'active'
        },
        startDate: Date,
        endDate: Date,
        autoRenew: {
            type: Boolean,
            default: false
        },
        paymentMethod: String
    },
    analytics: {
        totalLogins: {
            type: Number,
            default: 0
        },
        lastActiveDate: Date,
        featureUsage: {
            healthMonitoring: {
                type: Number,
                default: 0
            },
            mealPlanning: {
                type: Number,
                default: 0
            },
            aiConsultation: {
                type: Number,
                default: 0
            },
            foodRecognition: {
                type: Number,
                default: 0
            }
        }
    }
}, {
    timestamps: true,
    toJSON: {
        transform: function (doc, ret) {
            delete ret.password;
            delete ret.refreshTokens;
            delete ret.emailVerificationToken;
            delete ret.passwordResetToken;
            return ret;
        }
    }
});
userSchema.index({ email: 1 });
userSchema.index({ 'refreshTokens.token': 1 });
userSchema.index({ emailVerificationToken: 1 });
userSchema.index({ passwordResetToken: 1 });
userSchema.index({ createdAt: -1 });
userSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.lastName}`;
});
userSchema.virtual('age').get(function () {
    if (!this.dateOfBirth)
        return null;
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
});
userSchema.virtual('bmi').get(function () {
    if (!this.healthProfile.height?.value || !this.healthProfile.weight?.value)
        return null;
    const heightInMeters = this.healthProfile.height.value / 100;
    return (this.healthProfile.weight.value / (heightInMeters * heightInMeters)).toFixed(1);
});
userSchema.pre('save', async function (next) {
    if (!this.isModified('password'))
        return next();
    try {
        const salt = await bcryptjs_1.default.genSalt(12);
        this.password = await bcryptjs_1.default.hash(this.password, salt);
        next();
    }
    catch (error) {
        next(error);
    }
});
userSchema.methods.comparePassword = async function (candidatePassword) {
    if (!this.password)
        return false;
    return bcryptjs_1.default.compare(candidatePassword, this.password);
};
userSchema.methods.isProfileComplete = function () {
    const required = [
        this.firstName,
        this.lastName,
        this.dateOfBirth,
        this.gender,
        this.healthProfile.height?.value,
        this.healthProfile.weight?.value
    ];
    return required.every(field => field !== null && field !== undefined && field !== '');
};
userSchema.methods.cleanExpiredTokens = function () {
    const now = new Date();
    if (this.refreshTokens && this.refreshTokens.length > 0) {
        this.refreshTokens = this.refreshTokens.filter(tokenObj => {
            try {
                const decoded = jsonwebtoken_1.default.verify(tokenObj.token, process.env.JWT_REFRESH_SECRET);
                return decoded.exp * 1000 > now.getTime();
            }
            catch (error) {
                return false;
            }
        });
    }
};
exports.default = mongoose_1.default.model('User', userSchema);
//# sourceMappingURL=User.js.map