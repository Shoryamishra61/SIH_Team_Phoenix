"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const FoodItem_1 = __importDefault(require("../models/FoodItem"));
const logger_1 = __importDefault(require("../utils/logger"));
class FoodItemService {
    async createFoodItem(data) {
        try {
            const newFoodItem = new FoodItem_1.default(data);
            logger_1.default.info('Creating food item: %o', newFoodItem);
            const savedFoodItem = await newFoodItem.save();
            return savedFoodItem;
        }
        catch (error) {
            logger_1.default.error('Error creating food item: %o', error);
            throw new Error('Could not create food item.');
        }
    }
    async getFoodItemById(id) {
        try {
            const foodItem = await FoodItem_1.default.findById(id);
            return foodItem;
        }
        catch (error) {
            logger_1.default.error(`Error fetching food item with ID ${id}: %o`, error);
            throw new Error('Could not retrieve food item.');
        }
    }
    async getAllFoodItems(options) {
        const { page = 1, limit = 10, category, prakriti } = options || {};
        try {
            const query = {};
            if (category) {
                query.category = category;
            }
            if (prakriti) {
                query.prakriti = prakriti;
            }
            const foodItems = await FoodItem_1.default.find(query)
                .skip((page - 1) * limit)
                .limit(limit);
            return foodItems;
        }
        catch (error) {
            logger_1.default.error('Error fetching all food items: %o', error);
            throw new Error('Could not retrieve food items.');
        }
    }
    async updateFoodItem(id, data) {
        try {
            const updatedFoodItem = await FoodItem_1.default.findByIdAndUpdate(id, data, { new: true });
            if (updatedFoodItem) {
                logger_1.default.info('Updating food item with ID %s: %o', id, updatedFoodItem);
            }
            return updatedFoodItem;
        }
        catch (error) {
            logger_1.default.error(`Error updating food item with ID ${id}: %o`, error);
            throw new Error('Could not update food item.');
        }
    }
    async deleteFoodItem(id) {
        try {
            const result = await FoodItem_1.default.findByIdAndDelete(id);
            if (result) {
                logger_1.default.info('Food item with ID %s deleted successfully.', id);
                return true;
            }
            else {
                logger_1.default.warn('Food item with ID %s not found for deletion.', id);
                return false;
            }
        }
        catch (error) {
            logger_1.default.error(`Error deleting food item with ID ${id}: %o`, error);
            throw new Error('Could not delete food item.');
        }
    }
}
exports.default = new FoodItemService();
//# sourceMappingURL=foodItemService.js.map