import mongoose, { Document, Schema } from 'mongoose';
import { IFoodItem } from './FoodItem';
import { IPatient } from './Patient'; // Assuming Patient model is defined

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
  duration: number; // Duration in days
  meals: MealDetails;
  totalCalories: number;
  macros: Macros;
  ayurvedicBalance: AyurvedicBalance;
  createdAt: Date;
  updatedAt: Date;
}

const MealEntrySchema: Schema = new Schema({
  foodItem: { type: Schema.Types.ObjectId, ref: 'FoodItem', required: true },
  quantity: { type: Number, required: true },
  unit: { type: String, required: true },
});

const DietPlanSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    patient: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
    duration: { type: Number, required: true },
    meals: {
      breakfast: [MealEntrySchema],
      lunch: [MealEntrySchema],
      dinner: [MealEntrySchema],
      snacks: [MealEntrySchema],
    },
    totalCalories: { type: Number, required: true },
    macros: {
      protein: { type: Number, required: true },
      carbs: { type: Number, required: true },
      fat: { type: Number, required: true },
      fiber: { type: Number, required: true },
    },
    ayurvedicBalance: {
      vata: { type: Number, required: true },
      pitta: { type: Number, required: true },
      kapha: { type: Number, required: true },
    },
  },
  { timestamps: true }
);

export default mongoose.model<IDietPlan>('DietPlan', DietPlanSchema);
