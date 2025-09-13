"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dietPlanController_1 = require("../controllers/dietPlanController");
const router = express_1.default.Router();
router.post('/', dietPlanController_1.createDietPlan);
router.get('/:id', dietPlanController_1.getDietPlan);
router.get('/', dietPlanController_1.getAllDietPlans);
router.put('/:id', dietPlanController_1.updateDietPlan);
router.delete('/:id', dietPlanController_1.deleteDietPlan);
exports.default = router;
//# sourceMappingURL=dietPlanRoutes.js.map