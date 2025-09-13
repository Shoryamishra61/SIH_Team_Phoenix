"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const foodItemController_1 = require("../controllers/foodItemController");
const router = express_1.default.Router();
router.post('/', foodItemController_1.createFoodItem);
router.get('/:id', foodItemController_1.getFoodItem);
router.get('/', foodItemController_1.getAllFoodItems);
router.put('/:id', foodItemController_1.updateFoodItem);
router.delete('/:id', foodItemController_1.deleteFoodItem);
exports.default = router;
//# sourceMappingURL=foodItemRoutes.js.map