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
exports.deleteDietPlan = exports.updateDietPlan = exports.getAllDietPlans = exports.getDietPlan = exports.createDietPlan = void 0;
const yup = __importStar(require("yup"));
const dietPlanService_1 = __importDefault(require("../services/dietPlanService"));
const logger_1 = __importDefault(require("../utils/logger"));
const createDietPlanSchema = yup.object().shape({
    name: yup.string().required('Diet plan name is required.'),
    patient: yup.string().required('Patient ID is required.'),
    duration: yup.number().min(1).required('Duration is required.'),
    meals: yup.object().shape({
        breakfast: yup.array().of(yup.object().shape({
            foodItem: yup.string().required(),
            quantity: yup.number().min(0).required(),
            unit: yup.string().required(),
        })),
        lunch: yup.array().of(yup.object().shape({
            foodItem: yup.string().required(),
            quantity: yup.number().min(0).required(),
            unit: yup.string().required(),
        })),
        dinner: yup.array().of(yup.object().shape({
            foodItem: yup.string().required(),
            quantity: yup.number().min(0).required(),
            unit: yup.string().required(),
        })),
        snacks: yup.array().of(yup.object().shape({
            foodItem: yup.string().required(),
            quantity: yup.number().min(0).required(),
            unit: yup.string().required(),
        })),
    }),
});
const updateDietPlanSchema = yup.object().shape({
    name: yup.string(),
    duration: yup.number().min(1),
    meals: yup.object().shape({
        breakfast: yup.array().of(yup.object().shape({
            foodItem: yup.string().required(),
            quantity: yup.number().min(0).required(),
            unit: yup.string().required(),
        })),
        lunch: yup.array().of(yup.object().shape({
            foodItem: yup.string().required(),
            quantity: yup.number().min(0).required(),
            unit: yup.string().required(),
        })),
        dinner: yup.array().of(yup.object().shape({
            foodItem: yup.string().required(),
            quantity: yup.number().min(0).required(),
            unit: yup.string().required(),
        })),
        snacks: yup.array().of(yup.object().shape({
            foodItem: yup.string().required(),
            quantity: yup.number().min(0).required(),
            unit: yup.string().required(),
        })),
    }),
});
const createDietPlan = async (req, res) => {
    try {
        await createDietPlanSchema.validate(req.body);
        const dietPlan = await dietPlanService_1.default.createDietPlan(req.body);
        return res.status(201).json({ success: true, data: dietPlan });
    }
    catch (error) {
        logger_1.default.error('Error in createDietPlan: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.createDietPlan = createDietPlan;
const getDietPlan = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: 'Diet plan ID is required.' });
        }
        const dietPlan = await dietPlanService_1.default.getDietPlanById(id);
        if (!dietPlan) {
            return res.status(404).json({ success: false, message: 'Diet plan not found.' });
        }
        return res.status(200).json({ success: true, data: dietPlan });
    }
    catch (error) {
        logger_1.default.error('Error in getDietPlan: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.getDietPlan = getDietPlan;
const getAllDietPlans = async (req, res) => {
    try {
        const { page, limit, patientId } = req.query;
        const options = {};
        if (page)
            options.page = parseInt(page);
        if (limit)
            options.limit = parseInt(limit);
        if (patientId)
            options.patientId = patientId;
        const dietPlans = await dietPlanService_1.default.getAllDietPlans(options);
        return res.status(200).json({ success: true, data: dietPlans });
    }
    catch (error) {
        logger_1.default.error('Error in getAllDietPlans: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.getAllDietPlans = getAllDietPlans;
const updateDietPlan = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: 'Diet plan ID is required.' });
        }
        await updateDietPlanSchema.validate(req.body);
        const updatedDietPlan = await dietPlanService_1.default.updateDietPlan(id, req.body);
        if (!updatedDietPlan) {
            return res.status(404).json({ success: false, message: 'Diet plan not found.' });
        }
        return res.status(200).json({ success: true, data: updatedDietPlan });
    }
    catch (error) {
        logger_1.default.error('Error in updateDietPlan: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.updateDietPlan = updateDietPlan;
const deleteDietPlan = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: 'Diet plan ID is required.' });
        }
        const deleted = await dietPlanService_1.default.deleteDietPlan(id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Diet plan not found.' });
        }
        return res.status(200).json({ success: true, message: 'Diet plan deleted successfully.' });
    }
    catch (error) {
        logger_1.default.error('Error in deleteDietPlan: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.deleteDietPlan = deleteDietPlan;
//# sourceMappingURL=dietPlanController.js.map