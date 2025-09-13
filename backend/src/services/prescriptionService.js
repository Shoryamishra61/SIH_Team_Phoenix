const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');
const { logger } = require('../utils/logger');

/**
 * Service to extract and parse prescription content from PDF or image files
 */
class PrescriptionService {
  /**
   * Extract raw text from a prescription file (PDF or image)
   * @param {string} filePath
   * @param {string} mimetype
   * @returns {Promise<string>}
   */
  static async extractText(filePath, mimetype) {
    try {
      if (!fs.existsSync(filePath)) {
        throw new Error('File not found');
      }

      if (mimetype && mimetype.toLowerCase().includes('pdf') || path.extname(filePath).toLowerCase() === '.pdf') {
        const dataBuffer = fs.readFileSync(filePath);
        const result = await pdfParse(dataBuffer);
        return result.text || '';
      }

      // Treat as image for OCR
      const ocr = await Tesseract.recognize(filePath, 'eng', {
        logger: (m) => {
          if (process.env.NODE_ENV !== 'production' && m.status === 'recognizing text') {
            logger.debug('Tesseract progress', { progress: m.progress });
          }
        }
      });
      return ocr.data?.text || '';
    } catch (err) {
      logger.error('extractText error', { err: err.message });
      throw err;
    }
  }

  /**
   * Very pragmatic parser for typical prescription patterns.
   * It heuristically extracts patient info, diagnoses, and medication lines.
   * @param {string} text
   * @returns {object}
   */
  static parsePrescription(text) {
    const lines = text
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean);

    const joined = lines.join(' ');

    // Patient information
    const nameMatch = joined.match(/(?:Name|Patient)\s*[:\-]\s*([A-Za-z .]+?)(?:\s+Age|\s+Sex|\s+Gender|\s|$)/i);
    const ageMatch = joined.match(/Age\s*[:\-]\s*(\d{1,3})/i);
    const genderMatch = joined.match(/(?:Sex|Gender)\s*[:\-]\s*(Male|Female|Other|M|F)/i);
    const dateMatch = joined.match(/\b(?:Date|Dated)\s*[:\-]\s*([0-9]{1,2}[\/-][0-9]{1,2}[\/-][0-9]{2,4})/i);
    const doctorMatch = joined.match(/Dr\.?\s*([A-Za-z .]+)/);

    // Medication lines commonly start with bullets or Rx
    const meds = [];
    const medLineRegex = /^(?:\u2022|-|•|\*|Rx\s*[:\-]?\s*)?\s*([A-Za-z0-9'()\-\s]+?)\s+(\d+\s*mg|\d+\s*mcg|\d+\s*ml|\d+\s*IU)?\s*(?:\bOD\b|\bBD\b|\bTID\b|\bQID\b|once daily|twice daily|thrice daily|HS|SOS|PRN)?\s*(?:for\s*(\d+\s*(?:day|days|week|weeks|month|months)))?/i;

    for (const l of lines) {
      const m = l.match(medLineRegex);
      if (m) {
        const [_, name, dose, duration] = m;
        const freqMatch = l.match(/\b(OD|BD|TID|QID|HS|SOS|PRN|once daily|twice daily|thrice daily)\b/i);
        meds.push({
          name: (name || '').trim(),
          dose: dose ? dose.trim() : null,
          frequency: freqMatch ? freqMatch[0].toUpperCase() : null,
          duration: duration ? duration.trim() : null,
          raw: l
        });
      }
    }

    // Diagnoses: look for keywords or a section
    const diagnosisSectionIdx = lines.findIndex(l => /diagnosis|dx|impression/i.test(l));
    const diagnoses = [];
    if (diagnosisSectionIdx !== -1) {
      for (let i = diagnosisSectionIdx + 1; i < Math.min(lines.length, diagnosisSectionIdx + 6); i++) {
        const dl = lines[i];
        if (/^$/.test(dl) || /medication|rx|treatment/i.test(dl)) break;
        if (/[A-Za-z]/.test(dl)) diagnoses.push(dl.replace(/^[-*•\u2022]\s*/, ''));
      }
    } else {
      // Fallback: pick likely condition keywords
      for (const l of lines) {
        if (/diabetes|hypertension|asthma|thyroid|anemia|infection|fever|pcos|obesity|gastritis|ulcer|arthritis/i.test(l)) {
          diagnoses.push(l);
        }
      }
    }

    const dosha = PrescriptionService.estimateDosha(joined);

    return {
      patient: {
        name: nameMatch?.[1]?.trim() || null,
        age: ageMatch ? parseInt(ageMatch[1], 10) : null,
        gender: genderMatch?.[1] || null,
        date: dateMatch?.[1] || null,
        doctor: doctorMatch?.[1]?.trim() || null
      },
      diagnoses: Array.from(new Set(diagnoses)).slice(0, 5),
      medications: meds.slice(0, 15),
      notes: PrescriptionService.extractNotes(lines),
      inferredDosha: dosha
    };
  }

  static extractNotes(lines) {
    const idx = lines.findIndex(l => /notes|advice|instruction/i.test(l));
    const out = [];
    if (idx !== -1) {
      for (let i = idx + 1; i < Math.min(lines.length, idx + 8); i++) {
        const t = lines[i];
        if (/^$/.test(t) || /follow up|next visit/i.test(t)) break;
        out.push(t.replace(/^[-*•\u2022]\s*/, ''));
      }
    }
    return out;
  }

  static estimateDosha(text) {
    const t = text.toLowerCase();
    const scores = { vata: 0, pitta: 0, kapha: 0 };
    if (/anxiety|dry|constipation|insomnia|gas/i.test(t)) scores.vata += 1;
    if (/acidity|ulcer|inflammation|heat|burning/i.test(t)) scores.pitta += 1;
    if (/cold|cough|congestion|obesity|lethargy|oedema|edema/i.test(t)) scores.kapha += 1;
    return Object.entries(scores).sort((a,b) => b[1]-a[1])[0][0];
  }
}

module.exports = PrescriptionService;
