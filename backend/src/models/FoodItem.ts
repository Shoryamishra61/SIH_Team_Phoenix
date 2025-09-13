import mongoose, { Document, Schema } from 'mongoose';

export interface IFoodItem extends Document {
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  prakriti: 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Sama';
  rasa: string[]; // Tastes: e.g., Sweet, Sour, Salty, Pungent, Bitter, Astringent
  virya: 'Hot' | 'Cold'; // Potency
  vipaka: string; // Post-digestive effect
  quantity: number;
  unit: string;
}

const FoodItemSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    calories: { type: Number, required: true },
    protein: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fat: { type: Number, required: true },
    fiber: { type: Number, required: true },
    prakriti: {
      type: String,
      enum: ['Vata', 'Pitta', 'Kapha', 'Vata-Pitta', 'Pitta-Kapha', 'Vata-Kapha', 'Sama'],
      required: true,
    },
    rasa: { type: [String], required: true },
    virya: { type: String, enum: ['Hot', 'Cold'], required: true },
    vipaka: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, default: 0 }, // Default quantity to be 0
    unit: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model<IFoodItem>('FoodItem', FoodItemSchema);
