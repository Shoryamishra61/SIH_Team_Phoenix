import DietPlan, { IDietPlan } from '../models/DietPlan';
import { IFoodItem } from '../models/FoodItem';
import logger from '../utils/logger';

interface CreateDietPlanData {
  name: string;
  patient: string;
  duration: number;
  meals: {
    breakfast: { foodItem: string; quantity: number; unit: string }[];
    lunch: { foodItem: string; quantity: number; unit: string }[];
    dinner: { foodItem: string; quantity: number; unit: string }[];
    snacks: { foodItem: string; quantity: number; unit: string }[];
  };
}

interface UpdateDietPlanData {
  name?: string;
  duration?: number;
  meals?: {
    breakfast?: { foodItem: string; quantity: number; unit: string }[];
    lunch?: { foodItem: string; quantity: number; unit: string }[];
    dinner?: { foodItem: string; quantity: number; unit: string }[];
    snacks?: { foodItem: string; quantity: number; unit: string }[];
  };
}

class DietPlanService {
  /**
   * Calculates the total calories, macros, and ayurvedic balance for a given list of meal entries.
   * Assumes food items are populated or passed with full details.
   * @param meals An object containing arrays of meal entries (breakfast, lunch, dinner, snacks).
   * @returns An object containing totalCalories, macros, and ayurvedicBalance.
   */
  private calculateNutritionalInfo(meals: any): { totalCalories: number; macros: any; ayurvedicBalance: any } {
    let totalCalories = 0;
    const macros = { protein: 0, carbs: 0, fat: 0, fiber: 0 };
    const ayurvedicBalance = { vata: 0, pitta: 0, kapha: 0 };

    const processMealType = (mealType: any[]) => {
      mealType.forEach(entry => {
        const foodItem = entry.foodItem as IFoodItem;
        if (foodItem) {
          const ratio = entry.quantity / foodItem.quantity;
          totalCalories += foodItem.calories * ratio;
          macros.protein += foodItem.protein * ratio;
          macros.carbs += foodItem.carbs * ratio;
          macros.fat += foodItem.fat * ratio;
          macros.fiber += foodItem.fiber * ratio;

          // Accumulate Prakriti scores (simplified for now)
          if (foodItem.prakriti === 'Vata') ayurvedicBalance.vata++;
          if (foodItem.prakriti === 'Pitta') ayurvedicBalance.pitta++;
          if (foodItem.prakriti === 'Kapha') ayurvedicBalance.kapha++;
          // Handle combined doshas or Sama if needed, current logic is basic counting
        }
      });
    };

    if (meals.breakfast) processMealType(meals.breakfast);
    if (meals.lunch) processMealType(meals.lunch);
    if (meals.dinner) processMealType(meals.dinner);
    if (meals.snacks) processMealType(meals.snacks);

    // Normalize Ayurvedic balance (simple normalization for now)
    const totalDoshaScore = ayurvedicBalance.vata + ayurvedicBalance.pitta + ayurvedicBalance.kapha;
    if (totalDoshaScore > 0) {
      ayurvedicBalance.vata = (ayurvedicBalance.vata / totalDoshaScore) * 100;
      ayurvedicBalance.pitta = (ayurvedicBalance.pitta / totalDoshaScore) * 100;
      ayurvedicBalance.kapha = (ayurvedicBalance.kapha / totalDoshaScore) * 100;
    }

    return { totalCalories, macros, ayurvedicBalance };
  }

  /**
   * Creates a new diet plan.
   * @param data The data for the new diet plan.
   * @returns The created diet plan.
   */
  public async createDietPlan(data: CreateDietPlanData): Promise<IDietPlan> {
    try {
      // Here, you would typically populate foodItem details to calculate nutritional info.
      // For now, we'll assume basic calculation or rely on frontend to send pre-calculated values for mock.
      // In a real scenario, you'd fetch food items by ID and calculate based on their actual nutritional data.

      const newDietPlan = new DietPlan({
        ...data,
        totalCalories: 0, // Placeholder, actual calculation below
        macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 }, // Placeholder
        ayurvedicBalance: { vata: 0, pitta: 0, kapha: 0 }, // Placeholder
      });

      // For proper calculation, foodItem IDs in meals need to be populated to get their nutritional data.
      // This is a simplified approach, in production, you'd use mongoose .populate()
      // and then call calculateNutritionalInfo.
      logger.info('Creating diet plan: %o', newDietPlan);
      const savedDietPlan = await newDietPlan.save();
      return savedDietPlan;
    } catch (error) {
      logger.error('Error creating diet plan: %o', error);
      throw new Error('Could not create diet plan.');
    }
  }

  /**
   * Retrieves a diet plan by its ID.
   * @param id The ID of the diet plan.
   * @returns The diet plan, or null if not found.
   */
  public async getDietPlanById(id: string): Promise<IDietPlan | null> {
    try {
      const dietPlan = await DietPlan.findById(id).populate('patient').populate({ path: 'meals.breakfast.foodItem', model: 'FoodItem' }).populate({ path: 'meals.lunch.foodItem', model: 'FoodItem' }).populate({ path: 'meals.dinner.foodItem', model: 'FoodItem' }).populate({ path: 'meals.snacks.foodItem', model: 'FoodItem' });
      return dietPlan;
    } catch (error) {
      logger.error(`Error fetching diet plan with ID ${id}: %o`, error);
      throw new Error('Could not retrieve diet plan.');
    }
  }

  /**
   * Retrieves all diet plans, with optional pagination and filters.
   * @param options Query options for pagination and filtering.
   * @returns An array of diet plans.
   */
  public async getAllDietPlans(options?: { page?: number; limit?: number; patientId?: string }): Promise<IDietPlan[]> {
    const { page = 1, limit = 10, patientId } = options || {};
    try {
      const query: any = {};
      if (patientId) {
        query.patient = patientId;
      }
      const dietPlans = await DietPlan.find(query)
        .populate('patient')
        .populate({ path: 'meals.breakfast.foodItem', model: 'FoodItem' })
        .populate({ path: 'meals.lunch.foodItem', model: 'FoodItem' })
        .populate({ path: 'meals.dinner.foodItem', model: 'FoodItem' })
        .populate({ path: 'meals.snacks.foodItem', model: 'FoodItem' })
        .skip((page - 1) * limit)
        .limit(limit);
      return dietPlans;
    } catch (error) {
      logger.error('Error fetching all diet plans: %o', error);
      throw new Error('Could not retrieve diet plans.');
    }
  }

  /**
   * Updates an existing diet plan.
   * @param id The ID of the diet plan to update.
   * @param data The update data.
   * @returns The updated diet plan, or null if not found.
   */
  public async updateDietPlan(id: string, data: UpdateDietPlanData): Promise<IDietPlan | null> {
    try {
      const existingDietPlan = await DietPlan.findById(id);

      if (!existingDietPlan) {
        return null;
      }

      // Apply updates
      if (data.name) existingDietPlan.name = data.name;
      if (data.duration) existingDietPlan.duration = data.duration;
      if (data.meals) {
        // Merge or replace meals, depending on desired behavior
        // For simplicity, replacing for now. More complex merge logic might be needed.
        existingDietPlan.meals = { ...existingDietPlan.meals, ...data.meals };

        // Recalculate nutritional info if meals are updated
        // This would require populating food items similar to getDietPlanById before calculation
        // For mock/basic, assume the frontend will handle nutritional updates or we re-fetch food data here.
        const populatedMeals = await existingDietPlan.populate('meals.breakfast.foodItem meals.lunch.foodItem meals.dinner.foodItem meals.snacks.foodItem');
        const { totalCalories, macros, ayurvedicBalance } = this.calculateNutritionalInfo(populatedMeals.meals);
        existingDietPlan.totalCalories = totalCalories;
        existingDietPlan.macros = macros;
        existingDietPlan.ayurvedicBalance = ayurvedicBalance;
      }

      existingDietPlan.updatedAt = new Date();
      logger.info('Updating diet plan with ID %s: %o', id, existingDietPlan);
      const updatedDietPlan = await existingDietPlan.save();
      return updatedDietPlan;
    } catch (error) {
      logger.error(`Error updating diet plan with ID ${id}: %o`, error);
      throw new Error('Could not update diet plan.');
    }
  }

  /**
   * Deletes a diet plan by its ID.
   * @param id The ID of the diet plan to delete.
   * @returns True if the diet plan was deleted, false otherwise.
   */
  public async deleteDietPlan(id: string): Promise<boolean> {
    try {
      const result = await DietPlan.findByIdAndDelete(id);
      if (result) {
        logger.info('Diet plan with ID %s deleted successfully.', id);
        return true;
      } else {
        logger.warn('Diet plan with ID %s not found for deletion.', id);
        return false;
      }
    } catch (error) {
      logger.error(`Error deleting diet plan with ID ${id}: %o`, error);
      throw new Error('Could not delete diet plan.');
    }
  }
}

export default new DietPlanService();
