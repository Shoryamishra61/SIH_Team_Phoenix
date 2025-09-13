import mongoose, { Document } from 'mongoose';
export interface IFoodItem extends Document {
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
declare const _default: mongoose.Model<IFoodItem, {}, {}, {}, mongoose.Document<unknown, {}, IFoodItem, {}, {}> & IFoodItem & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=FoodItem.d.ts.map