const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const { uploadAndParse, generateDietPlan, exportDietPlanPDF, exportDietPlanExcel } = require('../controllers/prescriptionController');

// Configure multer for PDFs and images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/prescriptions');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'rx-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const allowedTypes = /pdf|jpeg|jpg|png|tiff|webp/;
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
  fileFilter: (req, file, cb) => {
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype.toLowerCase());
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Only PDF or image files are allowed'));
  }
});

router.post('/parse', upload.single('file'), uploadAndParse);
router.post('/plan', upload.single('file'), generateDietPlan);
router.post('/export/pdf', exportDietPlanPDF);
router.post('/export/excel', exportDietPlanExcel);

module.exports = router;