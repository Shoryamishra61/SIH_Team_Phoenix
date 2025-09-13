const HealthRecord = require('../models/HealthRecord');
const User = require('../models/User');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

// Create a new health record
exports.createHealthRecord = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const healthRecord = new HealthRecord({
      ...req.body,
      userId: req.user.id
    });

    await healthRecord.save();

    // Update user's last health record date
    await User.findByIdAndUpdate(req.user.id, {
      'healthProfile.lastHealthRecordDate': new Date()
    });

    logger.info(`Health record created for user ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Health record created successfully',
      data: healthRecord
    });
  } catch (error) {
    logger.error('Error creating health record:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create health record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get user's health records with pagination and filtering
exports.getHealthRecords = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      startDate,
      endDate,
      recordType,
      sortBy = 'recordedAt',
      sortOrder = 'desc'
    } = req.query;

    const query = { userId: req.user.id };

    // Date range filter
    if (startDate || endDate) {
      query.recordedAt = {};
      if (startDate) query.recordedAt.$gte = new Date(startDate);
      if (endDate) query.recordedAt.$lte = new Date(endDate);
    }

    // Record type filter
    if (recordType) {
      query.recordType = recordType;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [records, total] = await Promise.all([
      HealthRecord.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('sharedWith.userId', 'firstName lastName email'),
      HealthRecord.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        records,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalRecords: total,
          hasNext: parseInt(page) < totalPages,
          hasPrev: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching health records:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch health records',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get a specific health record
exports.getHealthRecord = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await HealthRecord.findOne({
      _id: id,
      $or: [
        { userId: req.user.id },
        { 'sharedWith.userId': req.user.id, 'sharedWith.permissions.read': true }
      ]
    }).populate('sharedWith.userId', 'firstName lastName email');

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found or access denied'
      });
    }

    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    logger.error('Error fetching health record:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch health record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update a health record
exports.updateHealthRecord = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;

    const record = await HealthRecord.findOne({
      _id: id,
      $or: [
        { userId: req.user.id },
        { 'sharedWith.userId': req.user.id, 'sharedWith.permissions.edit': true }
      ]
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found or access denied'
      });
    }

    // Update fields
    Object.assign(record, req.body);
    record.updatedAt = new Date();

    await record.save();

    logger.info(`Health record ${id} updated by user ${req.user.id}`);

    res.json({
      success: true,
      message: 'Health record updated successfully',
      data: record
    });
  } catch (error) {
    logger.error('Error updating health record:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update health record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Delete a health record
exports.deleteHealthRecord = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await HealthRecord.findOne({
      _id: id,
      userId: req.user.id // Only owner can delete
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found or access denied'
      });
    }

    await HealthRecord.findByIdAndDelete(id);

    logger.info(`Health record ${id} deleted by user ${req.user.id}`);

    res.json({
      success: true,
      message: 'Health record deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting health record:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete health record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get health analytics and trends
exports.getHealthAnalytics = async (req, res) => {
  try {
    const { period = '30d', metrics } = req.query;
    const userId = req.user.id;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (period) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    const matchStage = {
      userId: req.user.id,
      recordedAt: { $gte: startDate, $lte: endDate }
    };

    // Build aggregation pipeline
    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$recordedAt" } },
            recordType: "$recordType"
          },
          avgWeight: { $avg: "$healthMetrics.weight.value" },
          avgBloodPressureSystolic: { $avg: "$healthMetrics.bloodPressure.systolic" },
          avgBloodPressureDiastolic: { $avg: "$healthMetrics.bloodPressure.diastolic" },
          avgHeartRate: { $avg: "$healthMetrics.heartRate.value" },
          avgBloodGlucose: { $avg: "$healthMetrics.bloodGlucose.value" },
          avgSleepHours: { $avg: "$healthMetrics.sleep.hoursSlept" },
          avgSteps: { $avg: "$healthMetrics.physicalActivity.steps" },
          avgMoodScore: { $avg: "$moodTracking.overallMood" },
          recordCount: { $sum: 1 }
        }
      },
      { $sort: { "_id.date": 1 } }
    ];

    const analytics = await HealthRecord.aggregate(pipeline);

    // Get latest values for comparison
    const latestRecord = await HealthRecord.findOne(
      { userId },
      {},
      { sort: { recordedAt: -1 } }
    );

    // Calculate trends
    const trends = {};
    if (analytics.length >= 2) {
      const recent = analytics.slice(-7); // Last 7 data points
      const older = analytics.slice(-14, -7); // Previous 7 data points
      
      const calculateTrend = (recentData, olderData, field) => {
        const recentAvg = recentData.reduce((sum, item) => sum + (item[field] || 0), 0) / recentData.length;
        const olderAvg = olderData.reduce((sum, item) => sum + (item[field] || 0), 0) / olderData.length;
        
        if (olderAvg === 0) return 0;
        return ((recentAvg - olderAvg) / olderAvg) * 100;
      };

      if (recent.length > 0 && older.length > 0) {
        trends.weight = calculateTrend(recent, older, 'avgWeight');
        trends.bloodPressure = calculateTrend(recent, older, 'avgBloodPressureSystolic');
        trends.heartRate = calculateTrend(recent, older, 'avgHeartRate');
        trends.bloodGlucose = calculateTrend(recent, older, 'avgBloodGlucose');
        trends.sleep = calculateTrend(recent, older, 'avgSleepHours');
        trends.steps = calculateTrend(recent, older, 'avgSteps');
        trends.mood = calculateTrend(recent, older, 'avgMoodScore');
      }
    }

    // Get health goals progress
    const user = await User.findById(userId).select('healthProfile.healthGoals');
    const healthGoals = user?.healthProfile?.healthGoals || [];

    res.json({
      success: true,
      data: {
        analytics,
        trends,
        latestRecord,
        healthGoals,
        period,
        dateRange: {
          start: startDate,
          end: endDate
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching health analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch health analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Share health record with another user
exports.shareHealthRecord = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { email, permissions, expiresAt } = req.body;

    // Find the health record
    const record = await HealthRecord.findOne({
      _id: id,
      userId: req.user.id
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found'
      });
    }

    // Find the user to share with
    const targetUser = await User.findOne({ email }).select('_id firstName lastName email');
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if already shared with this user
    const existingShare = record.sharedWith.find(
      share => share.userId.toString() === targetUser._id.toString()
    );

    if (existingShare) {
      // Update existing share
      existingShare.permissions = permissions;
      existingShare.sharedAt = new Date();
      if (expiresAt) existingShare.expiresAt = new Date(expiresAt);
    } else {
      // Add new share
      record.sharedWith.push({
        userId: targetUser._id,
        permissions,
        sharedAt: new Date(),
        expiresAt: expiresAt ? new Date(expiresAt) : undefined
      });
    }

    await record.save();

    logger.info(`Health record ${id} shared with user ${targetUser.email} by ${req.user.email}`);

    res.json({
      success: true,
      message: 'Health record shared successfully',
      data: {
        sharedWith: {
          user: targetUser,
          permissions,
          sharedAt: new Date(),
          expiresAt: expiresAt ? new Date(expiresAt) : null
        }
      }
    });
  } catch (error) {
    logger.error('Error sharing health record:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to share health record',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Revoke access to shared health record
exports.revokeHealthRecordAccess = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const record = await HealthRecord.findOne({
      _id: id,
      userId: req.user.id
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found'
      });
    }

    // Remove the user from sharedWith array
    record.sharedWith = record.sharedWith.filter(
      share => share.userId.toString() !== userId
    );

    await record.save();

    logger.info(`Access revoked for health record ${id} from user ${userId}`);

    res.json({
      success: true,
      message: 'Access revoked successfully'
    });
  } catch (error) {
    logger.error('Error revoking health record access:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to revoke access',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get shared health records (records shared with current user)
exports.getSharedHealthRecords = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [records, total] = await Promise.all([
      HealthRecord.find({
        'sharedWith.userId': req.user.id,
        'sharedWith.permissions.read': true,
        $or: [
          { 'sharedWith.expiresAt': { $exists: false } },
          { 'sharedWith.expiresAt': { $gt: new Date() } }
        ]
      })
        .populate('userId', 'firstName lastName email')
        .sort({ recordedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      HealthRecord.countDocuments({
        'sharedWith.userId': req.user.id,
        'sharedWith.permissions.read': true,
        $or: [
          { 'sharedWith.expiresAt': { $exists: false } },
          { 'sharedWith.expiresAt': { $gt: new Date() } }
        ]
      })
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        records,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalRecords: total,
          hasNext: parseInt(page) < totalPages,
          hasPrev: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching shared health records:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch shared health records',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Export health data
exports.exportHealthData = async (req, res) => {
  try {
    const { format = 'json', startDate, endDate } = req.query;
    
    const query = { userId: req.user.id };
    
    if (startDate || endDate) {
      query.recordedAt = {};
      if (startDate) query.recordedAt.$gte = new Date(startDate);
      if (endDate) query.recordedAt.$lte = new Date(endDate);
    }

    const records = await HealthRecord.find(query)
      .sort({ recordedAt: -1 })
      .lean();

    if (format === 'csv') {
      // Convert to CSV format
      const csv = convertToCSV(records);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=health-data.csv');
      return res.send(csv);
    }

    // Default JSON format
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=health-data.json');
    res.json({
      exportedAt: new Date(),
      totalRecords: records.length,
      data: records
    });
  } catch (error) {
    logger.error('Error exporting health data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export health data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Helper function to convert records to CSV
function convertToCSV(records) {
  if (records.length === 0) return '';
  
  const headers = [
    'Date', 'Type', 'Weight', 'Height', 'BMI', 'Blood Pressure (Systolic)', 
    'Blood Pressure (Diastolic)', 'Heart Rate', 'Blood Glucose', 'Temperature',
    'Sleep Hours', 'Sleep Quality', 'Steps', 'Calories Burned', 'Mood', 'Notes'
  ];
  
  const csvRows = [headers.join(',')];
  
  records.forEach(record => {
    const row = [
      record.recordedAt?.toISOString().split('T')[0] || '',
      record.recordType || '',
      record.healthMetrics?.weight?.value || '',
      record.healthMetrics?.height?.value || '',
      record.healthMetrics?.bmi?.value || '',
      record.healthMetrics?.bloodPressure?.systolic || '',
      record.healthMetrics?.bloodPressure?.diastolic || '',
      record.healthMetrics?.heartRate?.value || '',
      record.healthMetrics?.bloodGlucose?.value || '',
      record.healthMetrics?.bodyTemperature?.value || '',
      record.healthMetrics?.sleep?.hoursSlept || '',
      record.healthMetrics?.sleep?.quality || '',
      record.healthMetrics?.physicalActivity?.steps || '',
      record.healthMetrics?.physicalActivity?.caloriesBurned || '',
      record.moodTracking?.overallMood || '',
      record.notes?.replace(/,/g, ';') || ''
    ];
    csvRows.push(row.join(','));
  });
  
  return csvRows.join('\n');
}