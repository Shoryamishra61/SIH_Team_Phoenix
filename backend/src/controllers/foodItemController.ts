import { Request, Response } from 'express';
import * as yup from 'yup';
import foodItemService from '../services/foodItemService';
import logger from '../utils/logger';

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

export const createFoodItem = async (req: Request, res: Response): Promise<Response> => {
  try {
    await createFoodItemSchema.validate(req.body);
    const foodItem = await foodItemService.createFoodItem(req.body);
    return res.status(201).json({ success: true, data: foodItem });
  } catch (error: any) {
    logger.error('Error in createFoodItem: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getFoodItem = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: 'Food item ID is required.' });
    }
    const foodItem = await foodItemService.getFoodItemById(id);
    if (!foodItem) {
      return res.status(404).json({ success: false, message: 'Food item not found.' });
    }
    return res.status(200).json({ success: true, data: foodItem });
  } catch (error: any) {
    logger.error('Error in getFoodItem: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getAllFoodItems = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { page, limit, category, prakriti } = req.query;
    
    const options: { page?: number; limit?: number; category?: string; prakriti?: string } = {};

    if (page) options.page = parseInt(page as string);
    if (limit) options.limit = parseInt(limit as string);
    if (category) options.category = category as string;
    if (prakriti) options.prakriti = prakriti as string;

    const foodItems = await foodItemService.getAllFoodItems(options);
    return res.status(200).json({ success: true, data: foodItems });
  } catch (error: any) {
    logger.error('Error in getAllFoodItems: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateFoodItem = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: 'Food item ID is required.' });
    }
    await updateFoodItemSchema.validate(req.body);
    const updatedFoodItem = await foodItemService.updateFoodItem(id, req.body);
    if (!updatedFoodItem) {
      return res.status(404).json({ success: false, message: 'Food item not found.' });
    }
    return res.status(200).json({ success: true, data: updatedFoodItem });
  } catch (error: any) {
    logger.error('Error in updateFoodItem: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteFoodItem = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: 'Food item ID is required.' });
    }
    const deleted = await foodItemService.deleteFoodItem(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Food item not found.' });
    }
    return res.status(200).json({ success: true, message: 'Food item deleted successfully.' });
  } catch (error: any) {
    logger.error('Error in deleteFoodItem: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};
