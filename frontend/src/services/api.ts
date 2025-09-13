import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: false,
});

export interface IFoodItem {
  _id: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface MealEntry {
  foodItem: string | IFoodItem;
  quantity: number;
  unit: string;
}

export interface MealDetails {
  breakfast: MealEntry[];
  lunch: MealEntry[];
  dinner: MealEntry[];
  snacks: MealEntry[];
}

export interface Macros {
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface AyurvedicBalance {
  vata: number;
  pitta: number;
  kapha: number;
}

export interface IDietPlan {
  _id: string;
  name: string;
  patient: string;
  duration: number; // Duration in days
  meals: MealDetails;
  totalCalories: number;
  macros: Macros;
  ayurvedicBalance: AyurvedicBalance;
  createdAt: string;
  updatedAt: string;
}

export interface PrescriptionData {
  patientInfo?: {
    name?: string;
    age?: string;
    gender?: string;
  };
  medications?: string[];
  diagnoses?: string[];
  notes?: string;
  inferredDosha?: 'Vata' | 'Pitta' | 'Kapha' | 'Vata-Pitta' | 'Pitta-Kapha' | 'Vata-Kapha' | 'Sama';
}

export interface GeneratedDietPlan {
  duration: 'weekly' | 'monthly' | 'quarterly';
  totalDays: number;
  dosha: string;
  vegetarian: boolean;
  principles: string[];
  plan: Record<string, any>; // Detailed meal plan structure for each day
  notes: string[];
  createdAt: string;
}

export interface MLRecommendationsRequestBody {
  userId: string;
  healthGoals: string[];
  currentDosha: 'Vata' | 'Pitta' | 'Kapha' | 'Balanced' | string;
  dietaryRestrictions: string[];
  preferences?: { [key: string]: any };
}

export async function getMLRecommendations(payload: MLRecommendationsRequestBody) {
  const res = await api.post('/ai/ml-recommendations', payload);
  return res.data;
}

export async function uploadFoodImage(file: File) {
  const formData = new FormData();
  formData.append('image', file);
  const res = await api.post('/ai/food-recognition', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

// Prescription API calls
export const parsePrescription = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post<{ success: boolean; parsed: PrescriptionData }>('/prescription/parse', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.parsed;
};

export const generateDietPlanFromPrescription = async (payload: { parsed: PrescriptionData; duration: string; preferences: any }) => {
  const res = await api.post<{ success: boolean; plan: GeneratedDietPlan }>('/prescription/plan', payload);
  return res.data.plan;
};

export const exportDietPlanPdf = async (plan: GeneratedDietPlan) => {
  const res = await api.post('/prescription/export/pdf', { plan }, { responseType: 'blob' });
  return res.data;
};

export const exportDietPlanExcel = async (plan: GeneratedDietPlan) => {
  const res = await api.post('/prescription/export/excel', { plan }, { responseType: 'blob' });
  return res.data;
};

// Food Item API calls
export const createFoodItem = async (foodItem: Omit<IFoodItem, '_id' | 'createdAt' | 'updatedAt'>) => {
  const res = await api.post<IFoodItem>('/fooditems', foodItem);
  return res.data;
};

export const getFoodItemById = async (id: string) => {
  const res = await api.get<IFoodItem>(`/fooditems/${id}`);
  return res.data;
};

export const getAllFoodItems = async (params?: { page?: number; limit?: number; category?: string; prakriti?: string }) => {
  const res = await api.get<{ data: IFoodItem[] }>('/fooditems', { params });
  return res.data.data; // Assuming the API returns { data: IFoodItem[] }
};

export const updateFoodItem = async (id: string, updates: Partial<IFoodItem>) => {
  const res = await api.put<IFoodItem>(`/fooditems/${id}`, updates);
  return res.data;
};

export const deleteFoodItem = async (id: string) => {
  await api.delete(`/fooditems/${id}`);
};

// Diet Plan API calls
export const createDietPlan = async (dietPlan: Omit<IDietPlan, '_id' | 'createdAt' | 'updatedAt' | 'totalCalories' | 'macros' | 'ayurvedicBalance'>) => {
  const res = await api.post<IDietPlan>('/dietplans', dietPlan);
  return res.data;
};

export const getDietPlanById = async (id: string) => {
  const res = await api.get<IDietPlan>(`/dietplans/${id}`);
  return res.data;
};

export const getAllDietPlans = async (params?: { page?: number; limit?: number; patientId?: string }) => {
  const res = await api.get<{ data: IDietPlan[] }>('/dietplans', { params });
  return res.data.data; // Assuming the API returns { data: IDietPlan[] }
};

export const updateDietPlan = async (id: string, updates: Partial<IDietPlan>) => {
  const res = await api.put<IDietPlan>(`/dietplans/${id}`, updates);
  return res.data;
};

export const deleteDietPlan = async (id: string) => {
  await api.delete(`/dietplans/${id}`);
};

export default api;