import express from 'express';
import {
  createFoodItem,
  getFoodItem,
  getAllFoodItems,
  updateFoodItem,
  deleteFoodItem,
} from '../controllers/foodItemController';

const router = express.Router();

router.post('/', createFoodItem);
router.get('/:id', getFoodItem);
router.get('/', getAllFoodItems);
router.put('/:id', updateFoodItem);
router.delete('/:id', deleteFoodItem);

export default router;
