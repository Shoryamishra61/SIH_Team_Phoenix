import FoodItem, { IFoodItem } from '../models/FoodItem';
import logger from '../utils/logger';

interface CreateFoodItemData {
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  prakriti: 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Sama';
  rasa: string[];
  virya: 'Hot' | 'Cold';
  vipaka: string;
  quantity: number;
  unit: string;
}

interface UpdateFoodItemData {
  name?: string;
  category?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  prakriti?: 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Sama';
  rasa?: string[];
  virya?: 'Hot' | 'Cold';
  vipaka?: string;
  quantity?: number;
  unit?: string;
}

class FoodItemService {
  public async createFoodItem(data: CreateFoodItemData): Promise<IFoodItem> {
    try {
      const newFoodItem = new FoodItem(data);
      logger.info('Creating food item: %o', newFoodItem);
      const savedFoodItem = await newFoodItem.save();
      return savedFoodItem;
    } catch (error: any) {
      logger.error('Error creating food item: %o', error);
      throw new Error('Could not create food item.');
    }
  }

  public async getFoodItemById(id: string): Promise<IFoodItem | null> {
    try {
      const foodItem = await FoodItem.findById(id);
      return foodItem;
    } catch (error: any) {
      logger.error(`Error fetching food item with ID ${id}: %o`, error);
      throw new Error('Could not retrieve food item.');
    }
  }

  public async getAllFoodItems(options?: { page?: number; limit?: number; category?: string; prakriti?: string }): Promise<IFoodItem[]> {
    const { page = 1, limit = 10, category, prakriti } = options || {};
    try {
      const query: any = {};
      if (category) {
        query.category = category;
      }
      if (prakriti) {
        query.prakriti = prakriti;
      }
      const foodItems = await FoodItem.find(query)
        .skip((page - 1) * limit)
        .limit(limit);
      return foodItems;
    } catch (error: any) {
      logger.error('Error fetching all food items: %o', error);
      throw new Error('Could not retrieve food items.');
    }
  }

  public async updateFoodItem(id: string, data: UpdateFoodItemData): Promise<IFoodItem | null> {
    try {
      const updatedFoodItem = await FoodItem.findByIdAndUpdate(id, data, { new: true });
      if (updatedFoodItem) {
        logger.info('Updating food item with ID %s: %o', id, updatedFoodItem);
      }
      return updatedFoodItem;
    } catch (error: any) {
      logger.error(`Error updating food item with ID ${id}: %o`, error);
      throw new Error('Could not update food item.');
    }
  }

  public async deleteFoodItem(id: string): Promise<boolean> {
    try {
      const result = await FoodItem.findByIdAndDelete(id);
      if (result) {
        logger.info('Food item with ID %s deleted successfully.', id);
        return true;
      } else {
        logger.warn('Food item with ID %s not found for deletion.', id);
        return false;
      }
    } catch (error: any) {
      logger.error(`Error deleting food item with ID ${id}: %o`, error);
      throw new Error('Could not delete food item.');
    }
  }
}

export default new FoodItemService();
