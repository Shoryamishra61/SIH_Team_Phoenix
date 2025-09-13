import mongoose, { Schema, Document } from 'mongoose';

// Interface definitions
export interface IClinic extends Document {
  _id: string;
  clinicId: string;
  name: string;
  description?: string;
  branding: IClinicBranding;
  contactInfo: IContactInfo;
  address: IAddress;
  settings: IClinicSettings;
  subscription: ISubscription;
  features: IClinicFeatures;
  compliance: IComplianceSettings;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IClinicBranding {
  logo?: string; // URL or base64
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;
  letterhead?: string; // URL or base64
  watermark?: string; // URL or base64
  customCSS?: string;
}

export interface IContactInfo {
  phone: string;
  email: string;
  website?: string;
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  emergencyContact?: {
    phone: string;
    email: string;
  };
}

export interface IAddress {
  street: string;
  area?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  landmark?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface IClinicSettings {
  timezone: string;
  language: string;
  currency: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  
  // Operational Settings
  operatingHours: {
    [key: string]: { // day of week
      isOpen: boolean;
      openTime?: string;
      closeTime?: string;
      breakTime?: {
        start: string;
        end: string;
      };
    };
  };
  
  // Appointment Settings
  appointmentSettings: {
    defaultDuration: number; // minutes
    bufferTime: number; // minutes between appointments
    advanceBookingDays: number;
    cancellationPolicy: {
      allowCancellation: boolean;
      cancellationHours: number; // hours before appointment
      refundPolicy: string;
    };
    reminderSettings: {
      email: {
        enabled: boolean;
        hoursBeforeAppointment: number[];
      };
      sms: {
        enabled: boolean;
        hoursBeforeAppointment: number[];
      };
    };
  };
  
  // Billing Settings
  billingSettings: {
    taxRate: number;
    taxNumber?: string;
    invoicePrefix: string;
    invoiceNumbering: 'sequential' | 'random';
    paymentMethods: string[];
    defaultConsultationFee: number;
  };
  
  // Report Settings
  reportSettings: {
    includeClinicLogo: boolean;
    includeWatermark: boolean;
    defaultTemplate: string;
    customFooter?: string;
    digitalSignature?: {
      enabled: boolean;
      signatureImage?: string;
      practitionerName: string;
      qualification: string;
    };
  };
}

export interface ISubscription {
  plan: 'basic' | 'professional' | 'enterprise' | 'custom';
  status: 'active' | 'inactive' | 'suspended' | 'cancelled';
  startDate: Date;
  endDate: Date;
  autoRenew: boolean;
  maxUsers: number;
  maxPatients: number;
  features: string[];
  billing: {
    amount: number;
    currency: string;
    frequency: 'monthly' | 'quarterly' | 'yearly';
    nextBillingDate: Date;
    paymentMethod?: string;
  };
}

export interface IClinicFeatures {
  aiDietGeneration: boolean;
  advancedAnalytics: boolean;
  multiLanguageSupport: boolean;
  teleConsultation: boolean;
  inventoryManagement: boolean;
  labIntegration: boolean;
  pharmacyIntegration: boolean;
  customReports: boolean;
  apiAccess: boolean;
  whiteLabeling: boolean;
  bulkOperations: boolean;
  dataExport: boolean;
}

export interface IComplianceSettings {
  dataRetentionPeriod: number; // days
  auditLogRetention: number; // days
  encryptionEnabled: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
  gdprCompliant: boolean;
  hipaaCompliant: boolean;
  consentManagement: {
    requireExplicitConsent: boolean;
    consentTypes: string[];
    consentRetentionPeriod: number; // days
  };
  dataProcessingAgreement: {
    signed: boolean;
    signedDate?: Date;
    version: string;
  };
}

// Mongoose Schemas
const ClinicBrandingSchema = new Schema({
  logo: { type: String },
  primaryColor: { type: String, default: '#2563eb' },
  secondaryColor: { type: String, default: '#64748b' },
  accentColor: { type: String, default: '#f59e0b' },
  fontFamily: { type: String, default: 'Inter, sans-serif' },
  letterhead: { type: String },
  watermark: { type: String },
  customCSS: { type: String }
});

const ContactInfoSchema = new Schema({
  phone: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  website: { type: String },
  socialMedia: {
    facebook: String,
    instagram: String,
    twitter: String,
    linkedin: String
  },
  emergencyContact: {
    phone: String,
    email: String
  }
});

const AddressSchema = new Schema({
  street: { type: String, required: true },
  area: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  country: { type: String, default: 'India' },
  landmark: { type: String },
  coordinates: {
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 }
  }
});

const OperatingHoursSchema = new Schema({
  monday: {
    isOpen: { type: Boolean, default: false },
    openTime: String,
    closeTime: String,
    breakTime: {
      start: String,
      end: String
    }
  },
  tuesday: {
    isOpen: { type: Boolean, default: false },
    openTime: String,
    closeTime: String,
    breakTime: {
      start: String,
      end: String
    }
  },
  wednesday: {
    isOpen: { type: Boolean, default: false },
    openTime: String,
    closeTime: String,
    breakTime: {
      start: String,
      end: String
    }
  },
  thursday: {
    isOpen: { type: Boolean, default: false },
    openTime: String,
    closeTime: String,
    breakTime: {
      start: String,
      end: String
    }
  },
  friday: {
    isOpen: { type: Boolean, default: false },
    openTime: String,
    closeTime: String,
    breakTime: {
      start: String,
      end: String
    }
  },
  saturday: {
    isOpen: { type: Boolean, default: false },
    openTime: String,
    closeTime: String,
    breakTime: {
      start: String,
      end: String
    }
  },
  sunday: {
    isOpen: { type: Boolean, default: false },
    openTime: String,
    closeTime: String,
    breakTime: {
      start: String,
      end: String
    }
  }
});

const ClinicSettingsSchema = new Schema({
  timezone: { type: String, default: 'Asia/Kolkata' },
  language: { type: String, default: 'en' },
  currency: { type: String, default: 'INR' },
  dateFormat: { type: String, default: 'DD/MM/YYYY' },
  timeFormat: { type: String, enum: ['12h', '24h'], default: '12h' },
  
  operatingHours: OperatingHoursSchema,
  
  appointmentSettings: {
    defaultDuration: { type: Number, default: 30 },
    bufferTime: { type: Number, default: 10 },
    advanceBookingDays: { type: Number, default: 30 },
    cancellationPolicy: {
      allowCancellation: { type: Boolean, default: true },
      cancellationHours: { type: Number, default: 24 },
      refundPolicy: { type: String, default: 'Full refund if cancelled 24 hours before appointment' }
    },
    reminderSettings: {
      email: {
        enabled: { type: Boolean, default: true },
        hoursBeforeAppointment: { type: [Number], default: [24, 2] }
      },
      sms: {
        enabled: { type: Boolean, default: true },
        hoursBeforeAppointment: { type: [Number], default: [24, 2] }
      }
    }
  },
  
  billingSettings: {
    taxRate: { type: Number, default: 18 }, // GST rate in India
    taxNumber: { type: String },
    invoicePrefix: { type: String, default: 'INV' },
    invoiceNumbering: { type: String, enum: ['sequential', 'random'], default: 'sequential' },
    paymentMethods: { type: [String], default: ['cash', 'card', 'upi', 'bank_transfer'] },
    defaultConsultationFee: { type: Number, default: 500 }
  },
  
  reportSettings: {
    includeClinicLogo: { type: Boolean, default: true },
    includeWatermark: { type: Boolean, default: false },
    defaultTemplate: { type: String, default: 'standard' },
    customFooter: { type: String },
    digitalSignature: {
      enabled: { type: Boolean, default: false },
      signatureImage: { type: String },
      practitionerName: { type: String },
      qualification: { type: String }
    }
  }
});

const SubscriptionSchema = new Schema({
  plan: {
    type: String,
    enum: ['basic', 'professional', 'enterprise', 'custom'],
    default: 'basic'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'cancelled'],
    default: 'active'
  },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, required: true },
  autoRenew: { type: Boolean, default: true },
  maxUsers: { type: Number, default: 5 },
  maxPatients: { type: Number, default: 1000 },
  features: [String],
  billing: {
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    frequency: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly'],
      default: 'monthly'
    },
    nextBillingDate: { type: Date, required: true },
    paymentMethod: { type: String }
  }
});

const ClinicFeaturesSchema = new Schema({
  aiDietGeneration: { type: Boolean, default: true },
  advancedAnalytics: { type: Boolean, default: false },
  multiLanguageSupport: { type: Boolean, default: false },
  teleConsultation: { type: Boolean, default: false },
  inventoryManagement: { type: Boolean, default: false },
  labIntegration: { type: Boolean, default: false },
  pharmacyIntegration: { type: Boolean, default: false },
  customReports: { type: Boolean, default: false },
  apiAccess: { type: Boolean, default: false },
  whiteLabeling: { type: Boolean, default: false },
  bulkOperations: { type: Boolean, default: false },
  dataExport: { type: Boolean, default: true }
});

const ComplianceSettingsSchema = new Schema({
  dataRetentionPeriod: { type: Number, default: 2555 }, // 7 years in days
  auditLogRetention: { type: Number, default: 1095 }, // 3 years in days
  encryptionEnabled: { type: Boolean, default: true },
  backupFrequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly'],
    default: 'daily'
  },
  gdprCompliant: { type: Boolean, default: true },
  hipaaCompliant: { type: Boolean, default: true },
  consentManagement: {
    requireExplicitConsent: { type: Boolean, default: true },
    consentTypes: {
      type: [String],
      default: ['data_processing', 'marketing', 'analytics', 'third_party_sharing']
    },
    consentRetentionPeriod: { type: Number, default: 2555 } // 7 years
  },
  dataProcessingAgreement: {
    signed: { type: Boolean, default: false },
    signedDate: { type: Date },
    version: { type: String, default: '1.0' }
  }
});

// Main Clinic Schema
const ClinicSchema = new Schema({
  clinicId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  description: {
    type: String,
    trim: true
  },
  branding: {
    type: ClinicBrandingSchema,
    default: () => ({})
  },
  contactInfo: {
    type: ContactInfoSchema,
    required: true
  },
  address: {
    type: AddressSchema,
    required: true
  },
  settings: {
    type: ClinicSettingsSchema,
    default: () => ({})
  },
  subscription: {
    type: SubscriptionSchema,
    required: true
  },
  features: {
    type: ClinicFeaturesSchema,
    default: () => ({})
  },
  compliance: {
    type: ComplianceSettingsSchema,
    default: () => ({})
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  }
}, {
  timestamps: true,
  collection: 'clinics'
});

// Indexes
ClinicSchema.index({ 'contactInfo.email': 1 });
ClinicSchema.index({ 'address.city': 1, 'address.state': 1 });
ClinicSchema.index({ 'subscription.status': 1 });
ClinicSchema.index({ createdAt: -1 });

// Pre-save middleware
ClinicSchema.pre('save', function(next) {
  // Generate clinicId if new
  if (this.isNew && !this.clinicId) {
    this.clinicId = `CLINIC_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Set subscription end date if not provided
  if (this.isNew && this.subscription && !this.subscription.endDate) {
    const endDate = new Date();
    if (this.subscription.billing) { // Add null check for billing
      switch (this.subscription.billing.frequency) {
        case 'monthly':
          endDate.setMonth(endDate.getMonth() + 1);
          break;
        case 'quarterly':
          endDate.setMonth(endDate.getMonth() + 3);
          break;
        case 'yearly':
          endDate.setFullYear(endDate.getFullYear() + 1);
          break;
      }
      this.subscription.endDate = endDate;
      this.subscription.billing.nextBillingDate = endDate;
    }
  }
  
  next();
});

// Instance Methods
ClinicSchema.methods.isSubscriptionActive = function(): boolean {
  return this.subscription.status === 'active' && 
         this.subscription.endDate > new Date() &&
         this.isActive;
};

ClinicSchema.methods.hasFeature = function(feature: keyof IClinicFeatures): boolean {
  return this.features[feature] === true;
};

ClinicSchema.methods.getUserLimit = function(): number {
  return this.subscription.maxUsers;
};

ClinicSchema.methods.getPatientLimit = function(): number {
  return this.subscription.maxPatients;
};

// Static Methods
ClinicSchema.statics.findByClinicId = function(clinicId: string) {
  return this.findOne({ clinicId, isActive: true });
};

ClinicSchema.statics.findByEmail = function(email: string) {
  return this.findOne({ 'contactInfo.email': email.toLowerCase(), isActive: true });
};

ClinicSchema.statics.findActiveSubscriptions = function() {
  return this.find({
    'subscription.status': 'active',
    'subscription.endDate': { $gt: new Date() },
    isActive: true
  });
};

ClinicSchema.statics.findExpiringSubscriptions = function(days: number = 7) {
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + days);
  
  return this.find({
    'subscription.status': 'active',
    'subscription.endDate': { $lte: expiryDate, $gt: new Date() },
    isActive: true
  });
};

export const Clinic = mongoose.model<IClinic>('Clinic', ClinicSchema);
export default Clinic;