const path = require('path');
const fs = require('fs');
const PrescriptionService = require('../services/prescriptionService');
const DietPlanService = require('../services/dietPlanService');
const { logger } = require('../utils/logger');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

exports.uploadAndParse = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const mimetype = req.file.mimetype;

    const rawText = await PrescriptionService.extractText(filePath, mimetype);
    const parsed = PrescriptionService.parsePrescription(rawText);

    return res.json({ success: true, parsed, rawTextLength: rawText.length });
  } catch (err) {
    logger.error('uploadAndParse error', { err: err.message });
    return res.status(500).json({ success: false, message: 'Failed to process prescription', error: err.message });
  } finally {
    try {
      if (req.file && /uploads/.test(req.file.path)) {
        // keep for audit in dev; uncomment to delete
        // fs.unlinkSync(req.file.path);
      }
    } catch (e) {
      logger.warn('Failed to cleanup uploaded file', { e: e.message });
    }
  }
};

exports.generateDietPlan = async (req, res) => {
  try {
    let parsed = req.body?.parsed;

    // If a file is uploaded, extract and parse it to build parsed object
    if (!parsed && req.file) {
      const filePath = req.file.path;
      const mimetype = req.file.mimetype;
      const rawText = await PrescriptionService.extractText(filePath, mimetype);
      parsed = PrescriptionService.parsePrescription(rawText);
    }

    if (!parsed) {
      return res.status(400).json({ success: false, message: 'parsed prescription not provided and no file uploaded' });
    }

    // Preferences/options: { vegetarian: boolean, allergies: string[], preferences: string[], duration: 'weekly'|'monthly'|'quarterly' }
    const opts = req.body?.preferences || req.body?.options || {};
    const duration = req.body?.duration || opts.duration || 'weekly';
    opts.duration = duration;

    const plan = DietPlanService.generateDietPlan(parsed, opts);
    return res.json({ success: true, plan });
  } catch (err) {
    logger.error('generateDietPlan error', { err: err.message });
    return res.status(500).json({ success: false, message: 'Failed to generate diet plan', error: err.message });
  } finally {
    try {
      if (req.file && /uploads/.test(req.file.path)) {
        // keep for audit in dev; uncomment to delete
        // fs.unlinkSync(req.file.path);
      }
    } catch (e) {
      logger.warn('Failed to cleanup uploaded file (plan)', { e: e.message });
    }
  }
};

exports.exportDietPlanPDF = async (req, res) => {
  try {
    const { plan } = req.body;
    if (!plan) {
      return res.status(400).json({ success: false, message: 'Diet plan data required' });
    }

    const doc = new PDFDocument({ margin: 50 });
    const filename = `diet-plan-${plan.duration}-${Date.now()}.pdf`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    doc.pipe(res);

    // Header
    doc.fontSize(20).fillColor('#2d5016').text('NutriVeda - Ayurvedic Diet Plan', { align: 'center' });
    doc.moveDown();
    
    // Plan Info
    doc.fontSize(14).fillColor('#000')
       .text(`Duration: ${plan.duration.toUpperCase()} (${plan.totalDays} days)`, { align: 'left' })
       .text(`Dosha: ${plan.dosha.toUpperCase()}`, { continued: true })
       .text(`  |  Vegetarian: ${plan.vegetarian ? 'Yes' : 'No'}`);
    doc.moveDown();

    // Principles
    doc.fontSize(16).fillColor('#2d5016').text('Ayurvedic Principles:');
    doc.fontSize(12).fillColor('#000');
    plan.principles.forEach(principle => {
      doc.text(`• ${principle}`);
    });
    doc.moveDown();

    // Meal Plan
    doc.fontSize(16).fillColor('#2d5016').text('Meal Plan:');
    doc.fontSize(10).fillColor('#000');
    
    Object.entries(plan.plan).forEach(([dayKey, dayData]) => {
      if (doc.y > 700) doc.addPage();
      
      doc.fontSize(12).fillColor('#2d5016')
         .text(`Day ${dayData.weekNumber ? dayData.weekNumber + '-' : ''}${dayKey.replace('day_', '')} (${dayData.dayName})`);
      
      Object.entries(dayData.meals).forEach(([mealType, meal]) => {
        doc.fontSize(10).fillColor('#000')
           .text(`${mealType.toUpperCase()}: ${meal.name} (${meal.time}) - ${meal.calories} cal`);
      });
      doc.moveDown(0.5);
    });

    // Notes
    if (plan.notes && plan.notes.length > 0) {
      doc.addPage();
      doc.fontSize(16).fillColor('#2d5016').text('Additional Notes:');
      doc.fontSize(12).fillColor('#000');
      plan.notes.forEach(note => {
        doc.text(`• ${note}`);
      });
    }

    doc.end();
  } catch (err) {
    logger.error('exportDietPlanPDF error', { err: err.message });
    return res.status(500).json({ success: false, message: 'Failed to export PDF', error: err.message });
  }
};

exports.exportDietPlanExcel = async (req, res) => {
  try {
    const { plan } = req.body;
    if (!plan) {
      return res.status(400).json({ success: false, message: 'Diet plan data required' });
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Diet Plan');
    const filename = `diet-plan-${plan.duration}-${Date.now()}.xlsx`;

    // Header styling
    const headerStyle = {
      font: { bold: true, color: { argb: 'FFFFFF' } },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: '2d5016' } },
      alignment: { horizontal: 'center' }
    };

    // Plan info
    worksheet.addRow(['NutriVeda - Ayurvedic Diet Plan']);
    worksheet.addRow([`Duration: ${plan.duration.toUpperCase()} (${plan.totalDays} days)`]);
    worksheet.addRow([`Dosha: ${plan.dosha.toUpperCase()}`, `Vegetarian: ${plan.vegetarian ? 'Yes' : 'No'}`]);
    worksheet.addRow([]);

    // Headers
    const headers = ['Day', 'Date', 'Breakfast', 'Lunch', 'Dinner', 'Snacks'];
    const headerRow = worksheet.addRow(headers);
    headerRow.eachCell(cell => { cell.style = headerStyle; });

    // Meal data
    Object.entries(plan.plan).forEach(([dayKey, dayData]) => {
      const row = worksheet.addRow([
        `Day ${dayKey.replace('day_', '')} (${dayData.dayName})`,
        dayData.date,
        `${dayData.meals.breakfast.name} (${dayData.meals.breakfast.time})`,
        `${dayData.meals.lunch.name} (${dayData.meals.lunch.time})`,
        `${dayData.meals.dinner.name} (${dayData.meals.dinner.time})`,
        `${dayData.meals.snacks.name} (${dayData.meals.snacks.time})`
      ]);
    });

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      column.width = 25;
    });

    // Principles sheet
    const principlesSheet = workbook.addWorksheet('Principles & Notes');
    principlesSheet.addRow(['Ayurvedic Principles:']);
    plan.principles.forEach(principle => {
      principlesSheet.addRow([principle]);
    });
    
    if (plan.notes && plan.notes.length > 0) {
      principlesSheet.addRow([]);
      principlesSheet.addRow(['Additional Notes:']);
      plan.notes.forEach(note => {
        principlesSheet.addRow([note]);
      });
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    logger.error('exportDietPlanExcel error', { err: err.message });
    return res.status(500).json({ success: false, message: 'Failed to export Excel', error: err.message });
  }
};