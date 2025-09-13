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
exports.Clinic = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ClinicBrandingSchema = new mongoose_1.Schema({
    logo: { type: String },
    primaryColor: { type: String, default: '#2563eb' },
    secondaryColor: { type: String, default: '#64748b' },
    accentColor: { type: String, default: '#f59e0b' },
    fontFamily: { type: String, default: 'Inter, sans-serif' },
    letterhead: { type: String },
    watermark: { type: String },
    customCSS: { type: String }
});
const ContactInfoSchema = new mongoose_1.Schema({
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
const AddressSchema = new mongoose_1.Schema({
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
const OperatingHoursSchema = new mongoose_1.Schema({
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
const ClinicSettingsSchema = new mongoose_1.Schema({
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
        taxRate: { type: Number, default: 18 },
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
const SubscriptionSchema = new mongoose_1.Schema({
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
const ClinicFeaturesSchema = new mongoose_1.Schema({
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
const ComplianceSettingsSchema = new mongoose_1.Schema({
    dataRetentionPeriod: { type: Number, default: 2555 },
    auditLogRetention: { type: Number, default: 1095 },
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
        consentRetentionPeriod: { type: Number, default: 2555 }
    },
    dataProcessingAgreement: {
        signed: { type: Boolean, default: false },
        signedDate: { type: Date },
        version: { type: String, default: '1.0' }
    }
});
const ClinicSchema = new mongoose_1.Schema({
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
ClinicSchema.index({ 'contactInfo.email': 1 });
ClinicSchema.index({ 'address.city': 1, 'address.state': 1 });
ClinicSchema.index({ 'subscription.status': 1 });
ClinicSchema.index({ createdAt: -1 });
ClinicSchema.pre('save', function (next) {
    if (this.isNew && !this.clinicId) {
        this.clinicId = `CLINIC_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    if (this.isNew && this.subscription && !this.subscription.endDate) {
        const endDate = new Date();
        if (this.subscription.billing) {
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
ClinicSchema.methods.isSubscriptionActive = function () {
    return this.subscription.status === 'active' &&
        this.subscription.endDate > new Date() &&
        this.isActive;
};
ClinicSchema.methods.hasFeature = function (feature) {
    return this.features[feature] === true;
};
ClinicSchema.methods.getUserLimit = function () {
    return this.subscription.maxUsers;
};
ClinicSchema.methods.getPatientLimit = function () {
    return this.subscription.maxPatients;
};
ClinicSchema.statics.findByClinicId = function (clinicId) {
    return this.findOne({ clinicId, isActive: true });
};
ClinicSchema.statics.findByEmail = function (email) {
    return this.findOne({ 'contactInfo.email': email.toLowerCase(), isActive: true });
};
ClinicSchema.statics.findActiveSubscriptions = function () {
    return this.find({
        'subscription.status': 'active',
        'subscription.endDate': { $gt: new Date() },
        isActive: true
    });
};
ClinicSchema.statics.findExpiringSubscriptions = function (days = 7) {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + days);
    return this.find({
        'subscription.status': 'active',
        'subscription.endDate': { $lte: expiryDate, $gt: new Date() },
        isActive: true
    });
};
exports.Clinic = mongoose_1.default.model('Clinic', ClinicSchema);
exports.default = exports.Clinic;
//# sourceMappingURL=Clinic.js.map