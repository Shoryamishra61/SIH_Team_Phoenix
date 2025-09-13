const { logger } = require('../utils/logger');

/**
 * Diet Plan Generator that fuses Ayurvedic principles with modern nutrition
 */
class DietPlanService {
  /**
   * Generate diet plan based on duration and parsed prescription
   * @param {object} parsed - output of PrescriptionService.parsePrescription
   * @param {object} opts - { allergies: string[], preferences: string[], vegetarian: boolean, duration: 'weekly'|'monthly'|'quarterly' }
   */
  static generateDietPlan(parsed, opts = {}) {
    const duration = opts.duration || 'weekly';
    
    switch (duration) {
      case 'weekly':
        return DietPlanService.generateWeeklyPlan(parsed, opts);
      case 'monthly':
        return DietPlanService.generateMonthlyPlan(parsed, opts);
      case 'quarterly':
        return DietPlanService.generateQuarterlyPlan(parsed, opts);
      default:
        return DietPlanService.generateWeeklyPlan(parsed, opts);
    }
  }

  /**
   * Generate a 7-day plan based on parsed prescription and preferences
   * @param {object} parsed - output of PrescriptionService.parsePrescription
   * @param {object} opts - { allergies: string[], preferences: string[], vegetarian: boolean }
   */
  static generateWeeklyPlan(parsed, opts = {}) {
    const { inferredDosha } = parsed || { inferredDosha: 'pitta' };
    const vegetarian = opts.vegetarian !== false; // default true

    const baseMeals = DietPlanService.getDoshaMeals(inferredDosha, vegetarian);
    const plan = DietPlanService.createMealPlan(baseMeals, 7);

    return {
      duration: 'weekly',
      totalDays: 7,
      dosha: inferredDosha,
      vegetarian,
      principles: DietPlanService.getPrinciples(inferredDosha),
      plan,
      notes: DietPlanService.getGeneralAdvice(inferredDosha),
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Generate a 30-day monthly plan
   */
  static generateMonthlyPlan(parsed, opts = {}) {
    const { inferredDosha } = parsed || { inferredDosha: 'pitta' };
    const vegetarian = opts.vegetarian !== false;

    const baseMeals = DietPlanService.getDoshaMeals(inferredDosha, vegetarian);
    const plan = DietPlanService.createMealPlan(baseMeals, 30);

    return {
      duration: 'monthly',
      totalDays: 30,
      dosha: inferredDosha,
      vegetarian,
      principles: DietPlanService.getPrinciples(inferredDosha),
      plan,
      notes: DietPlanService.getGeneralAdvice(inferredDosha),
      weeklyRotation: true,
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Generate a 90-day quarterly plan
   */
  static generateQuarterlyPlan(parsed, opts = {}) {
    const { inferredDosha } = parsed || { inferredDosha: 'pitta' };
    const vegetarian = opts.vegetarian !== false;

    const baseMeals = DietPlanService.getDoshaMeals(inferredDosha, vegetarian);
    const plan = DietPlanService.createMealPlan(baseMeals, 90);

    return {
      duration: 'quarterly',
      totalDays: 90,
      dosha: inferredDosha,
      vegetarian,
      principles: DietPlanService.getPrinciples(inferredDosha),
      plan,
      notes: DietPlanService.getGeneralAdvice(inferredDosha),
      weeklyRotation: true,
      seasonalAdjustments: DietPlanService.getSeasonalTips(),
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Create meal plan for specified number of days
   */
  static createMealPlan(baseMeals, totalDays) {
    const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
    const plan = {};
    
    for (let i = 0; i < totalDays; i++) {
      const dayName = days[i % 7];
      const dayNumber = i + 1;
      const weekNumber = Math.floor(i / 7) + 1;
      
      plan[`day_${dayNumber}`] = {
        dayName,
        weekNumber,
        date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        meals: {
          breakfast: {
            name: baseMeals.breakfast[i % baseMeals.breakfast.length],
            time: '07:00-09:00',
            calories: '300-400',
            notes: 'Start day with warm, nourishing meal'
          },
          lunch: {
            name: baseMeals.lunch[i % baseMeals.lunch.length],
            time: '12:00-14:00',
            calories: '400-500',
            notes: 'Main meal of the day, eat mindfully'
          },
          dinner: {
            name: baseMeals.dinner[i % baseMeals.dinner.length],
            time: '18:00-20:00',
            calories: '300-400',
            notes: 'Light, easily digestible evening meal'
          },
          snacks: {
            name: baseMeals.snacks[i % baseMeals.snacks.length],
            time: '15:00-16:00',
            calories: '100-150',
            notes: 'Healthy mid-day snack'
          }
        }
      };
    }
    
    return plan;
  }

  static getPrinciples(dosha) {
    const common = ['Seasonal, fresh, minimally processed', 'Adequate hydration', 'Mindful eating'];
    const map = {
      vata: ['Warm, moist, grounding foods', 'Favour sweet, sour, salty', 'Regular meal timings'],
      pitta: ['Cooling, mildly spiced foods', 'Favour sweet, bitter, astringent', 'Avoid very spicy and oily'],
      kapha: ['Light, warm, stimulating foods', 'Favour pungent, bitter, astringent', 'Reduce sugar and heavy foods']
    };
    return common.concat(map[dosha] || []);
  }

  static getDoshaMeals(dosha, vegetarian) {
    const veg = vegetarian;
    const meals = {
      vata: {
        breakfast: veg ? ['Oatmeal with ghee & dates', 'Moong dal chilla with chutney'] : ['Egg bhurji with ghee', 'Chicken oats porridge'],
        lunch: veg ? ['Khichdi with ghee', 'Vegetable pulao with raita'] : ['Chicken stew with rice', 'Fish curry with rice'],
        dinner: veg ? ['Lentil soup with rice', 'Paneer curry with roti'] : ['Chicken soup with rice', 'Light lamb stew'],
        snacks: ['Soaked almonds', 'Warm milk with turmeric']
      },
      pitta: {
        breakfast: veg ? ['Coconut rice & cucumber raita', 'Ragi porridge with cardamom'] : ['Egg white upma', 'Grilled fish with cucumber'],
        lunch: veg ? ['Quinoa salad with mint', 'Vegetable biryani with raita'] : ['Grilled chicken with coconut rice', 'Fish pulao'],
        dinner: veg ? ['Moong dal soup', 'Vegetable stew'] : ['Fish stew', 'Chicken soup'],
        snacks: ['Coconut water', 'Sweet fruits like ripe mango']
      },
      kapha: {
        breakfast: veg ? ['Millet upma with ginger', 'Besan chilla'] : ['Egg white omelet with veggies', 'Grilled chicken salad'],
        lunch: veg ? ['Barley khichdi', 'Vegetable soup with quinoa'] : ['Lean chicken salad', 'Fish & veggie stir-fry'],
        dinner: veg ? ['Light vegetable soup', 'Sauteed greens with dal'] : ['Chicken soup with veggies', 'Grilled fish with greens'],
        snacks: ['Spiced herbal tea', 'Roasted chickpeas']
      }
    };

    return meals[dosha] || meals.pitta;
  }

  static getGeneralAdvice(dosha) {
    const advice = {
      vata: ['Keep warm, avoid cold raw foods', 'Use ghee and warm spices', 'Maintain routine'],
      pitta: ['Avoid very spicy, fried items', 'Prefer cooling herbs like coriander', 'Don\'t skip meals'],
      kapha: ['Limit sugar and dairy', 'Prefer light dinners', 'Stay active through the day']
    };
    return advice[dosha] || advice.pitta;
  }

  static getSeasonalTips() {
    return {
      spring: ['Focus on detoxifying foods', 'Reduce heavy, oily foods', 'Include bitter greens'],
      summer: ['Emphasize cooling foods', 'Increase fresh fruits and vegetables', 'Stay hydrated'],
      monsoon: ['Boost immunity with warm spices', 'Avoid raw foods', 'Include ginger and turmeric'],
      winter: ['Increase warming foods', 'Include healthy fats', 'Use heating spices like cinnamon']
    };
  }
}

module.exports = DietPlanService;
