import express from 'express';
import {
  createDietPlan,
  getDietPlan,
  getAllDietPlans,
  updateDietPlan,
  deleteDietPlan,
} from '../controllers/dietPlanController';

const router = express.Router();

router.post('/', createDietPlan);
router.get('/:id', getDietPlan);
router.get('/', getAllDietPlans);
router.put('/:id', updateDietPlan);
router.delete('/:id', deleteDietPlan);

export default router;
