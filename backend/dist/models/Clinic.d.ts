import mongoose, { Document } from 'mongoose';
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
    logo?: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    fontFamily: string;
    letterhead?: string;
    watermark?: string;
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
    operatingHours: {
        [key: string]: {
            isOpen: boolean;
            openTime?: string;
            closeTime?: string;
            breakTime?: {
                start: string;
                end: string;
            };
        };
    };
    appointmentSettings: {
        defaultDuration: number;
        bufferTime: number;
        advanceBookingDays: number;
        cancellationPolicy: {
            allowCancellation: boolean;
            cancellationHours: number;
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
    billingSettings: {
        taxRate: number;
        taxNumber?: string;
        invoicePrefix: string;
        invoiceNumbering: 'sequential' | 'random';
        paymentMethods: string[];
        defaultConsultationFee: number;
    };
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
    dataRetentionPeriod: number;
    auditLogRetention: number;
    encryptionEnabled: boolean;
    backupFrequency: 'daily' | 'weekly' | 'monthly';
    gdprCompliant: boolean;
    hipaaCompliant: boolean;
    consentManagement: {
        requireExplicitConsent: boolean;
        consentTypes: string[];
        consentRetentionPeriod: number;
    };
    dataProcessingAgreement: {
        signed: boolean;
        signedDate?: Date;
        version: string;
    };
}
export declare const Clinic: mongoose.Model<IClinic, {}, {}, {}, mongoose.Document<unknown, {}, IClinic, {}, {}> & IClinic & Required<{
    _id: string;
}> & {
    __v: number;
}, any>;
export default Clinic;
//# sourceMappingURL=Clinic.d.ts.map