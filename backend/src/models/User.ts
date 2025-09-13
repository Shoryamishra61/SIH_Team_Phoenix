import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken'; // Import jsonwebtoken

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
    height?: { value?: number; unit?: string };
    weight?: { value?: number; unit?: string };
    bloodType?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'unknown';
    allergies: { name?: string; severity?: 'mild' | 'moderate' | 'severe'; notes?: string }[];
    medicalConditions: { condition?: string; diagnosedDate?: Date; status?: 'active' | 'resolved' | 'managed'; notes?: string }[];
    medications: { name?: string; dosage?: string; frequency?: string; startDate?: Date; endDate?: Date; prescribedBy?: string; notes?: string }[];
    emergencyContact?: { name?: string; relationship?: string; phoneNumber?: string; email?: string };
  };
  ayurvedicProfile: {
    constitution?: {
      primary?: 'vata' | 'pitta' | 'kapha';
      secondary?: 'vata' | 'pitta' | 'kapha';
      assessmentDate?: Date;
      assessmentScore?: { vata?: number; pitta?: number; kapha?: number };
    };
    currentImbalance?: 'vata' | 'pitta' | 'kapha' | 'balanced';
    lifestyle?: {
      sleepPattern?: { bedtime?: string; wakeTime?: string; quality?: 'poor' | 'fair' | 'good' | 'excellent' };
      stressLevel?: 'low' | 'moderate' | 'high' | 'very-high';
      exerciseFrequency?: 'none' | 'rarely' | 'weekly' | 'daily';
      dietaryPreferences: string[];
    };
  };
  fitnessProfile?: {
    activityLevel?: 'sedentary' | 'lightly-active' | 'moderately-active' | 'very-active' | 'extremely-active';
    fitnessGoals: string[];
    preferredActivities: string[];
    workoutSchedule?: { frequency?: number; duration?: number; preferredTime?: 'morning' | 'afternoon' | 'evening' | 'night' };
  };
  connectedDevices: { deviceType?: string; deviceId?: string; isActive?: boolean; lastSync?: Date; permissions: string[] }[];
  profile: {
    isProfileComplete: boolean;
    preferences: {
      language: string;
      timezone: string;
      units: { weight: string; height: string; temperature: string };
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
    featureUsage?: { healthMonitoring?: number; mealPlanning?: number; aiConsultation?: number; foodRecognition?: number };
  };
  fullName: string;
  age: number | null;
  bmi: string | null;
  comparePassword(candidatePassword: string): Promise<boolean>;
  isProfileComplete(): boolean;
  cleanExpiredTokens(): void;
}

const userSchema = new Schema({
  // Basic Information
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
    select: false // Don't include password in queries by default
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

  // Authentication & Security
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

  // Health Profile
  healthProfile: {
    height: {
      value: Number, // in cm
      unit: { type: String, default: 'cm' }
    },
    weight: {
      value: Number, // in kg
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

  // Ayurvedic Profile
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

  // Fitness & Activity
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
      frequency: Number, // times per week
      duration: Number, // minutes per session
      preferredTime: {
        type: String,
        enum: ['morning', 'afternoon', 'evening', 'night']
      }
    }
  },

  // Wearable Device Integration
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

  // User Preferences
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

  // Subscription & Billing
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

  // Analytics & Tracking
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
    transform: function(doc: Document, ret: Record<string, any>) {
      delete ret.password;
      delete ret.refreshTokens;
      delete ret.emailVerificationToken;
      delete ret.passwordResetToken;
      return ret;
    }
  }
});

// Indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ 'refreshTokens.token': 1 });
userSchema.index({ emailVerificationToken: 1 });
userSchema.index({ passwordResetToken: 1 });
userSchema.index({ createdAt: -1 });

// Virtual for full name
userSchema.virtual('fullName').get(function(this: IUser) {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for age calculation
userSchema.virtual('age').get(function(this: IUser): number | null {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

// Virtual for BMI calculation
userSchema.virtual('bmi').get(function(this: IUser): string | null {
  if (!this.healthProfile.height?.value || !this.healthProfile.weight?.value) return null;
  const heightInMeters = this.healthProfile.height.value / 100;
  return (this.healthProfile.weight.value / (heightInMeters * heightInMeters)).toFixed(1);
});

// Pre-save middleware to hash password
userSchema.pre<IUser>('save', async function(next: mongoose.CallbackWithoutResultAndOptionalError) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password!, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(this: IUser, candidatePassword: string): Promise<boolean> {
  if (!this.password) return false; // Handle case where password might be undefined
  return bcrypt.compare(candidatePassword, this.password);
};

// Method to check if profile is complete
userSchema.methods.isProfileComplete = function(this: IUser): boolean {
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

// Method to clean expired refresh tokens
userSchema.methods.cleanExpiredTokens = function(this: IUser): void {
  const now = new Date();
  if (this.refreshTokens && this.refreshTokens.length > 0) {
    this.refreshTokens = this.refreshTokens.filter(tokenObj => {
      try {
        const decoded = jwt.verify(tokenObj.token, process.env.JWT_REFRESH_SECRET as string);
        return (decoded as any).exp * 1000 > now.getTime();
      } catch (error) {
        return false; // Remove invalid tokens
      }
    });
  }
};

export default mongoose.model<IUser>('User', userSchema);