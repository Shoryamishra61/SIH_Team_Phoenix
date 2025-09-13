import { IFoodItem } from '../models/FoodItem';
interface CreateFoodItemData {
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
interface UpdateFoodItemData {
    name?: string;
    category?: string;
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    fiber?: number;
    prakriti?: 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Sama';
    rasa?: string[];
    virya?: 'Hot' | 'Cold';
    vipaka?: string;
    quantity?: number;
    unit?: string;
}
declare class FoodItemService {
    createFoodItem(data: CreateFoodItemData): Promise<IFoodItem>;
    getFoodItemById(id: string): Promise<IFoodItem | null>;
    getAllFoodItems(options?: {
        page?: number;
        limit?: number;
        category?: string;
        prakriti?: string;
    }): Promise<IFoodItem[]>;
    updateFoodItem(id: string, data: UpdateFoodItemData): Promise<IFoodItem | null>;
    deleteFoodItem(id: string): Promise<boolean>;
}
declare const _default: FoodItemService;
export default _default;
//# sourceMappingURL=foodItemService.d.ts.map