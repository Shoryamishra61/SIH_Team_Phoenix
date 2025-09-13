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
exports.deleteFoodItem = exports.updateFoodItem = exports.getAllFoodItems = exports.getFoodItem = exports.createFoodItem = void 0;
const yup = __importStar(require("yup"));
const foodItemService_1 = __importDefault(require("../services/foodItemService"));
const logger_1 = __importDefault(require("../utils/logger"));
const createFoodItemSchema = yup.object().shape({
    name: yup.string().required('Food item name is required.'),
    category: yup.string().required('Category is required.'),
    calories: yup.number().min(0).required('Calories are required.'),
    protein: yup.number().min(0).required('Protein is required.'),
    carbs: yup.number().min(0).required('Carbohydrates are required.'),
    fat: yup.number().min(0).required('Fat is required.'),
    fiber: yup.number().min(0).required('Fiber is required.'),
    prakriti: yup.string().oneOf(['Vata', 'Pitta', 'Kapha', 'Vata-Pitta', 'Pitta-Kapha', 'Vata-Kapha', 'Sama']).required('Prakriti is required.'),
    rasa: yup.array().of(yup.string().required()).required('Rasa (tastes) are required.'),
    virya: yup.string().oneOf(['Hot', 'Cold']).required('Virya (potency) is required.'),
    vipaka: yup.string().required('Vipaka (post-digestive effect) is required.'),
    quantity: yup.number().min(0).required('Quantity is required.'),
    unit: yup.string().required('Unit is required.'),
});
const updateFoodItemSchema = yup.object().shape({
    name: yup.string(),
    category: yup.string(),
    calories: yup.number().min(0),
    protein: yup.number().min(0),
    carbs: yup.number().min(0),
    fat: yup.number().min(0),
    fiber: yup.number().min(0),
    prakriti: yup.string().oneOf(['Vata', 'Pitta', 'Kapha', 'Vata-Pitta', 'Pitta-Kapha', 'Vata-Kapha', 'Sama']),
    rasa: yup.array().of(yup.string().required()),
    virya: yup.string().oneOf(['Hot', 'Cold']),
    vipaka: yup.string(),
    quantity: yup.number().min(0),
    unit: yup.string(),
});
const createFoodItem = async (req, res) => {
    try {
        await createFoodItemSchema.validate(req.body);
        const foodItem = await foodItemService_1.default.createFoodItem(req.body);
        return res.status(201).json({ success: true, data: foodItem });
    }
    catch (error) {
        logger_1.default.error('Error in createFoodItem: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.createFoodItem = createFoodItem;
const getFoodItem = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: 'Food item ID is required.' });
        }
        const foodItem = await foodItemService_1.default.getFoodItemById(id);
        if (!foodItem) {
            return res.status(404).json({ success: false, message: 'Food item not found.' });
        }
        return res.status(200).json({ success: true, data: foodItem });
    }
    catch (error) {
        logger_1.default.error('Error in getFoodItem: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.getFoodItem = getFoodItem;
const getAllFoodItems = async (req, res) => {
    try {
        const { page, limit, category, prakriti } = req.query;
        const options = {};
        if (page)
            options.page = parseInt(page);
        if (limit)
            options.limit = parseInt(limit);
        if (category)
            options.category = category;
        if (prakriti)
            options.prakriti = prakriti;
        const foodItems = await foodItemService_1.default.getAllFoodItems(options);
        return res.status(200).json({ success: true, data: foodItems });
    }
    catch (error) {
        logger_1.default.error('Error in getAllFoodItems: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.getAllFoodItems = getAllFoodItems;
const updateFoodItem = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: 'Food item ID is required.' });
        }
        await updateFoodItemSchema.validate(req.body);
        const updatedFoodItem = await foodItemService_1.default.updateFoodItem(id, req.body);
        if (!updatedFoodItem) {
            return res.status(404).json({ success: false, message: 'Food item not found.' });
        }
        return res.status(200).json({ success: true, data: updatedFoodItem });
    }
    catch (error) {
        logger_1.default.error('Error in updateFoodItem: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.updateFoodItem = updateFoodItem;
const deleteFoodItem = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: 'Food item ID is required.' });
        }
        const deleted = await foodItemService_1.default.deleteFoodItem(id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Food item not found.' });
        }
        return res.status(200).json({ success: true, message: 'Food item deleted successfully.' });
    }
    catch (error) {
        logger_1.default.error('Error in deleteFoodItem: %o', error);
        return res.status(400).json({ success: false, message: error.message });
    }
};
exports.deleteFoodItem = deleteFoodItem;
//# sourceMappingURL=foodItemController.js.map