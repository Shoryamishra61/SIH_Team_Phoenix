import mongoose, { Document } from 'mongoose';
import { IFoodItem } from './FoodItem';
import { IPatient } from './Patient';
interface MealEntry {
    foodItem: IFoodItem['_id'];
    quantity: number;
    unit: string;
}
interface MealDetails {
    breakfast: MealEntry[];
    lunch: MealEntry[];
    dinner: MealEntry[];
    snacks: MealEntry[];
}
interface Macros {
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
}
interface AyurvedicBalance {
    vata: number;
    pitta: number;
    kapha: number;
}
export interface IDietPlan extends Document {
    name: string;
    patient: IPatient['_id'];
    duration: number;
    meals: MealDetails;
    totalCalories: number;
    macros: Macros;
    ayurvedicBalance: AyurvedicBalance;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IDietPlan, {}, {}, {}, mongoose.Document<unknown, {}, IDietPlan, {}, {}> & IDietPlan & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=DietPlan.d.ts.map