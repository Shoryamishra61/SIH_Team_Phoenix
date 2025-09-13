const mongoose = require('mongoose');
const { Schema } = mongoose;

// Health metrics schema for tracking various health indicators
const healthMetricsSchema = new Schema({
  // Vital signs
  bloodPressure: {
    systolic: {
      type: Number,
      min: [70, 'Systolic pressure too low'],
      max: [250, 'Systolic pressure too high']
    },
    diastolic: {
      type: Number,
      min: [40, 'Diastolic pressure too low'],
      max: [150, 'Diastolic pressure too high']
    },
    unit: {
      type: String,
      default: 'mmHg'
    }
  },
  
  // Blood glucose levels
  bloodGlucose: {
    value: {
      type: Number,
      min: [50, 'Blood glucose too low'],
      max: [600, 'Blood glucose too high']
    },
    unit: {
      type: String,
      enum: ['mg/dL', 'mmol/L'],
      default: 'mg/dL'
    },
    testType: {
      type: String,
      enum: ['fasting', 'random', 'postprandial', 'hba1c'],
      required: true
    }
  },
  
  // Heart rate
  heartRate: {
    value: {
      type: Number,
      min: [30, 'Heart rate too low'],
      max: [220, 'Heart rate too high']
    },
    unit: {
      type: String,
      default: 'bpm'
    }
  },
  
  // Body temperature
  temperature: {
    value: {
      type: Number,
      min: [90, 'Temperature too low'],
      max: [110, 'Temperature too high']
    },
    unit: {
      type: String,
      enum: ['F', 'C'],
      default: 'F'
    }
  },
  
  // Oxygen saturation
  oxygenSaturation: {
    value: {
      type: Number,
      min: [70, 'Oxygen saturation too low'],
      max: [100, 'Oxygen saturation too high']
    },
    unit: {
      type: String,
      default: '%'
    }
  },
  
  // Weight tracking
  weight: {
    value: {
      type: Number,
      min: [20, 'Weight too low'],
      max: [1000, 'Weight too high']
    },
    unit: {
      type: String,
      enum: ['kg', 'lbs'],
      default: 'kg'
    }
  },
  
  // BMI calculation
  bmi: {
    value: {
      type: Number,
      min: [10, 'BMI too low'],
      max: [80, 'BMI too high']
    },
    category: {
      type: String,
      enum: ['underweight', 'normal', 'overweight', 'obese']
    }
  },
  
  // Sleep tracking
  sleep: {
    duration: {
      type: Number, // in hours
      min: [0, 'Sleep duration cannot be negative'],
      max: [24, 'Sleep duration cannot exceed 24 hours']
    },
    quality: {
      type: String,
      enum: ['poor', 'fair', 'good', 'excellent']
    },
    bedTime: Date,
    wakeTime: Date
  },
  
  // Physical activity
  activity: {
    steps: {
      type: Number,
      min: [0, 'Steps cannot be negative'],
      max: [100000, 'Steps seem unrealistic']
    },
    caloriesBurned: {
      type: Number,
      min: [0, 'Calories burned cannot be negative']
    },
    exerciseDuration: {
      type: Number, // in minutes
      min: [0, 'Exercise duration cannot be negative']
    },
    exerciseType: {
      type: String,
      enum: ['cardio', 'strength', 'flexibility', 'sports', 'other']
    }
  }
}, {
  _id: false // Embedded schema, no separate _id needed
});

// Main health record schema
const healthRecordSchema = new Schema({
  // Reference to user
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  
  // Date and time of the record
  recordDate: {
    type: Date,
    required: [true, 'Record date is required'],
    default: Date.now,
    index: true
  },
  
  // Health metrics data
  metrics: {
    type: healthMetricsSchema,
    required: true
  },
  
  // Symptoms tracking
  symptoms: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      required: true
    },
    duration: {
      type: String, // e.g., "2 hours", "3 days"
      trim: true
    },
    notes: {
      type: String,
      maxlength: [500, 'Symptom notes cannot exceed 500 characters'],
      trim: true
    }
  }],
  
  // Medications taken
  medications: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    dosage: {
      type: String,
      required: true,
      trim: true
    },
    frequency: {
      type: String,
      required: true,
      trim: true
    },
    timeTaken: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      maxlength: [300, 'Medication notes cannot exceed 300 characters'],
      trim: true
    }
  }],
  
  // Mood and mental health
  mood: {
    rating: {
      type: Number,
      min: [1, 'Mood rating must be at least 1'],
      max: [10, 'Mood rating cannot exceed 10']
    },
    notes: {
      type: String,
      maxlength: [500, 'Mood notes cannot exceed 500 characters'],
      trim: true
    },
    stressLevel: {
      type: String,
      enum: ['low', 'moderate', 'high']
    }
  },
  
  // Data source (manual entry, device, etc.)
  dataSource: {
    type: String,
    enum: ['manual', 'fitness_tracker', 'smart_scale', 'blood_pressure_monitor', 'glucometer', 'other'],
    default: 'manual'
  },
  
  // Device information if applicable
  deviceInfo: {
    deviceName: String,
    deviceModel: String,
    firmwareVersion: String
  },
  
  // Additional notes
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    trim: true
  },
  
  // Tags for categorization
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  
  // Privacy settings
  isPrivate: {
    type: Boolean,
    default: false
  },
  
  // Sharing permissions
  sharedWith: [{
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes for better query performance
healthRecordSchema.index({ userId: 1, recordDate: -1 });
healthRecordSchema.index({ userId: 1, 'metrics.bloodGlucose.testType': 1, recordDate: -1 });
healthRecordSchema.index({ userId: 1, tags: 1 });
healthRecordSchema.index({ recordDate: -1 });

// Virtual for calculating time since record
healthRecordSchema.virtual('timeSinceRecord').get(function() {
  const now = new Date();
  const diffMs = now - this.recordDate;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffDays > 0) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } else if (diffHours > 0) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  } else {
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
  }
});

// Instance methods
healthRecordSchema.methods.calculateBMI = function() {
  if (this.metrics.weight && this.metrics.weight.value) {
    // Assuming height is stored in user profile
    // This would need to be called with height parameter
    return this;
  }
};

healthRecordSchema.methods.getHealthTrends = function(days = 30) {
  // This would be implemented to analyze trends over time
  // Returns analysis of health metrics over specified period
  return this;
};

// Static methods
healthRecordSchema.statics.getLatestByUser = function(userId, limit = 10) {
  return this.find({ userId })
    .sort({ recordDate: -1 })
    .limit(limit)
    .populate('userId', 'firstName lastName email');
};

healthRecordSchema.statics.getHealthSummary = function(userId, startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        recordDate: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: null,
        avgWeight: { $avg: '$metrics.weight.value' },
        avgBMI: { $avg: '$metrics.bmi.value' },
        avgBloodPressureSystolic: { $avg: '$metrics.bloodPressure.systolic' },
        avgBloodPressureDiastolic: { $avg: '$metrics.bloodPressure.diastolic' },
        avgHeartRate: { $avg: '$metrics.heartRate.value' },
        totalRecords: { $sum: 1 },
        latestRecord: { $max: '$recordDate' }
      }
    }
  ]);
};

module.exports = mongoose.model('HealthRecord', healthRecordSchema);