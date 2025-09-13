import { IDietPlan } from '../models/DietPlan';
interface CreateDietPlanData {
    name: string;
    patient: string;
    duration: number;
    meals: {
        breakfast: {
            foodItem: string;
            quantity: number;
            unit: string;
        }[];
        lunch: {
            foodItem: string;
            quantity: number;
            unit: string;
        }[];
        dinner: {
            foodItem: string;
            quantity: number;
            unit: string;
        }[];
        snacks: {
            foodItem: string;
            quantity: number;
            unit: string;
        }[];
    };
}
interface UpdateDietPlanData {
    name?: string;
    duration?: number;
    meals?: {
        breakfast?: {
            foodItem: string;
            quantity: number;
            unit: string;
        }[];
        lunch?: {
            foodItem: string;
            quantity: number;
            unit: string;
        }[];
        dinner?: {
            foodItem: string;
            quantity: number;
            unit: string;
        }[];
        snacks?: {
            foodItem: string;
            quantity: number;
            unit: string;
        }[];
    };
}
declare class DietPlanService {
    private calculateNutritionalInfo;
    createDietPlan(data: CreateDietPlanData): Promise<IDietPlan>;
    getDietPlanById(id: string): Promise<IDietPlan | null>;
    getAllDietPlans(options?: {
        page?: number;
        limit?: number;
        patientId?: string;
    }): Promise<IDietPlan[]>;
    updateDietPlan(id: string, data: UpdateDietPlanData): Promise<IDietPlan | null>;
    deleteDietPlan(id: string): Promise<boolean>;
}
declare const _default: DietPlanService;
export default _default;
//# sourceMappingURL=dietPlanService.d.ts.map