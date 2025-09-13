import { Request, Response } from 'express';
import * as yup from 'yup';
import dietPlanService from '../services/dietPlanService';
import logger from '../utils/logger';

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

export const createDietPlan = async (req: Request, res: Response): Promise<Response> => {
  try {
    await createDietPlanSchema.validate(req.body);
    const dietPlan = await dietPlanService.createDietPlan(req.body);
    return res.status(201).json({ success: true, data: dietPlan });
  } catch (error: any) {
    logger.error('Error in createDietPlan: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getDietPlan = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: 'Diet plan ID is required.' });
    }
    const dietPlan = await dietPlanService.getDietPlanById(id);
    if (!dietPlan) {
      return res.status(404).json({ success: false, message: 'Diet plan not found.' });
    }
    return res.status(200).json({ success: true, data: dietPlan });
  } catch (error: any) {
    logger.error('Error in getDietPlan: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const getAllDietPlans = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { page, limit, patientId } = req.query;
    
    const options: { page?: number; limit?: number; patientId?: string } = {};

    if (page) options.page = parseInt(page as string);
    if (limit) options.limit = parseInt(limit as string);
    if (patientId) options.patientId = patientId as string;

    const dietPlans = await dietPlanService.getAllDietPlans(options);
    return res.status(200).json({ success: true, data: dietPlans });
  } catch (error: any) {
    logger.error('Error in getAllDietPlans: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateDietPlan = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: 'Diet plan ID is required.' });
    }
    await updateDietPlanSchema.validate(req.body);
    const updatedDietPlan = await dietPlanService.updateDietPlan(id, req.body);
    if (!updatedDietPlan) {
      return res.status(404).json({ success: false, message: 'Diet plan not found.' });
    }
    return res.status(200).json({ success: true, data: updatedDietPlan });
  } catch (error: any) {
    logger.error('Error in updateDietPlan: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteDietPlan = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: 'Diet plan ID is required.' });
    }
    const deleted = await dietPlanService.deleteDietPlan(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Diet plan not found.' });
    }
    return res.status(200).json({ success: true, message: 'Diet plan deleted successfully.' });
  } catch (error: any) {
    logger.error('Error in deleteDietPlan: %o', error);
    return res.status(400).json({ success: false, message: error.message });
  }
};
