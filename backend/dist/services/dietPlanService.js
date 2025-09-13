"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const DietPlan_1 = __importDefault(require("../models/DietPlan"));
const logger_1 = __importDefault(require("../utils/logger"));
class DietPlanService {
    calculateNutritionalInfo(meals) {
        let totalCalories = 0;
        const macros = { protein: 0, carbs: 0, fat: 0, fiber: 0 };
        const ayurvedicBalance = { vata: 0, pitta: 0, kapha: 0 };
        const processMealType = (mealType) => {
            mealType.forEach(entry => {
                const foodItem = entry.foodItem;
                if (foodItem) {
                    const ratio = entry.quantity / foodItem.quantity;
                    totalCalories += foodItem.calories * ratio;
                    macros.protein += foodItem.protein * ratio;
                    macros.carbs += foodItem.carbs * ratio;
                    macros.fat += foodItem.fat * ratio;
                    macros.fiber += foodItem.fiber * ratio;
                    if (foodItem.prakriti === 'Vata')
                        ayurvedicBalance.vata++;
                    if (foodItem.prakriti === 'Pitta')
                        ayurvedicBalance.pitta++;
                    if (foodItem.prakriti === 'Kapha')
                        ayurvedicBalance.kapha++;
                }
            });
        };
        if (meals.breakfast)
            processMealType(meals.breakfast);
        if (meals.lunch)
            processMealType(meals.lunch);
        if (meals.dinner)
            processMealType(meals.dinner);
        if (meals.snacks)
            processMealType(meals.snacks);
        const totalDoshaScore = ayurvedicBalance.vata + ayurvedicBalance.pitta + ayurvedicBalance.kapha;
        if (totalDoshaScore > 0) {
            ayurvedicBalance.vata = (ayurvedicBalance.vata / totalDoshaScore) * 100;
            ayurvedicBalance.pitta = (ayurvedicBalance.pitta / totalDoshaScore) * 100;
            ayurvedicBalance.kapha = (ayurvedicBalance.kapha / totalDoshaScore) * 100;
        }
        return { totalCalories, macros, ayurvedicBalance };
    }
    async createDietPlan(data) {
        try {
            const newDietPlan = new DietPlan_1.default({
                ...data,
                totalCalories: 0,
                macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 },
                ayurvedicBalance: { vata: 0, pitta: 0, kapha: 0 },
            });
            logger_1.default.info('Creating diet plan: %o', newDietPlan);
            const savedDietPlan = await newDietPlan.save();
            return savedDietPlan;
        }
        catch (error) {
            logger_1.default.error('Error creating diet plan: %o', error);
            throw new Error('Could not create diet plan.');
        }
    }
    async getDietPlanById(id) {
        try {
            const dietPlan = await DietPlan_1.default.findById(id).populate('patient').populate({ path: 'meals.breakfast.foodItem', model: 'FoodItem' }).populate({ path: 'meals.lunch.foodItem', model: 'FoodItem' }).populate({ path: 'meals.dinner.foodItem', model: 'FoodItem' }).populate({ path: 'meals.snacks.foodItem', model: 'FoodItem' });
            return dietPlan;
        }
        catch (error) {
            logger_1.default.error(`Error fetching diet plan with ID ${id}: %o`, error);
            throw new Error('Could not retrieve diet plan.');
        }
    }
    async getAllDietPlans(options) {
        const { page = 1, limit = 10, patientId } = options || {};
        try {
            const query = {};
            if (patientId) {
                query.patient = patientId;
            }
            const dietPlans = await DietPlan_1.default.find(query)
                .populate('patient')
                .populate({ path: 'meals.breakfast.foodItem', model: 'FoodItem' })
                .populate({ path: 'meals.lunch.foodItem', model: 'FoodItem' })
                .populate({ path: 'meals.dinner.foodItem', model: 'FoodItem' })
                .populate({ path: 'meals.snacks.foodItem', model: 'FoodItem' })
                .skip((page - 1) * limit)
                .limit(limit);
            return dietPlans;
        }
        catch (error) {
            logger_1.default.error('Error fetching all diet plans: %o', error);
            throw new Error('Could not retrieve diet plans.');
        }
    }
    async updateDietPlan(id, data) {
        try {
            const existingDietPlan = await DietPlan_1.default.findById(id);
            if (!existingDietPlan) {
                return null;
            }
            if (data.name)
                existingDietPlan.name = data.name;
            if (data.duration)
                existingDietPlan.duration = data.duration;
            if (data.meals) {
                existingDietPlan.meals = { ...existingDietPlan.meals, ...data.meals };
                const populatedMeals = await existingDietPlan.populate('meals.breakfast.foodItem meals.lunch.foodItem meals.dinner.foodItem meals.snacks.foodItem');
                const { totalCalories, macros, ayurvedicBalance } = this.calculateNutritionalInfo(populatedMeals.meals);
                existingDietPlan.totalCalories = totalCalories;
                existingDietPlan.macros = macros;
                existingDietPlan.ayurvedicBalance = ayurvedicBalance;
            }
            existingDietPlan.updatedAt = new Date();
            logger_1.default.info('Updating diet plan with ID %s: %o', id, existingDietPlan);
            const updatedDietPlan = await existingDietPlan.save();
            return updatedDietPlan;
        }
        catch (error) {
            logger_1.default.error(`Error updating diet plan with ID ${id}: %o`, error);
            throw new Error('Could not update diet plan.');
        }
    }
    async deleteDietPlan(id) {
        try {
            const result = await DietPlan_1.default.findByIdAndDelete(id);
            if (result) {
                logger_1.default.info('Diet plan with ID %s deleted successfully.', id);
                return true;
            }
            else {
                logger_1.default.warn('Diet plan with ID %s not found for deletion.', id);
                return false;
            }
        }
        catch (error) {
            logger_1.default.error(`Error deleting diet plan with ID ${id}: %o`, error);
            throw new Error('Could not delete diet plan.');
        }
    }
}
exports.default = new DietPlanService();
//# sourceMappingURL=dietPlanService.js.map