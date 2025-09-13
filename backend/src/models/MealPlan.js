const mongoose = require('mongoose');
const { Schema } = mongoose;

// Nutritional information schema
const nutritionSchema = new Schema({
  calories: {
    type: Number,
    required: true,
    min: [0, 'Calories cannot be negative']
  },
  protein: {
    type: Number,
    required: true,
    min: [0, 'Protein cannot be negative']
  },
  carbohydrates: {
    type: Number,
    required: true,
    min: [0, 'Carbohydrates cannot be negative']
  },
  fat: {
    type: Number,
    required: true,
    min: [0, 'Fat cannot be negative']
  },
  fiber: {
    type: Number,
    min: [0, 'Fiber cannot be negative']
  },
  sugar: {
    type: Number,
    min: [0, 'Sugar cannot be negative']
  },
  sodium: {
    type: Number,
    min: [0, 'Sodium cannot be negative']
  },
  cholesterol: {
    type: Number,
    min: [0, 'Cholesterol cannot be negative']
  },
  // Vitamins and minerals
  vitamins: {
    vitaminA: Number,
    vitaminC: Number,
    vitaminD: Number,
    vitaminE: Number,
    vitaminK: Number,
    thiamine: Number,
    riboflavin: Number,
    niacin: Number,
    vitaminB6: Number,
    folate: Number,
    vitaminB12: Number
  },
  minerals: {
    calcium: Number,
    iron: Number,
    magnesium: Number,
    phosphorus: Number,
    potassium: Number,
    zinc: Number,
    copper: Number,
    manganese: Number,
    selenium: Number
  }
}, {
  _id: false
});

// Food item schema
const foodItemSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Food item name is required'],
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative']
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['g', 'kg', 'ml', 'l', 'cup', 'tbsp', 'tsp', 'piece', 'slice', 'oz', 'lb'],
    trim: true
  },
  nutrition: {
    type: nutritionSchema,
    required: true
  },
  foodId: {
    type: String, // Reference to external food database
    trim: true
  },
  category: {
    type: String,
    enum: ['protein', 'carbohydrate', 'vegetable', 'fruit', 'dairy', 'fat', 'grain', 'legume', 'nut', 'seed', 'spice', 'beverage', 'other'],
    required: true
  },
  allergens: [{
    type: String,
    enum: ['milk', 'eggs', 'fish', 'shellfish', 'tree_nuts', 'peanuts', 'wheat', 'soybeans', 'sesame']
  }],
  isOrganic: {
    type: Boolean,
    default: false
  },
  isVegan: {
    type: Boolean,
    default: false
  },
  isVegetarian: {
    type: Boolean,
    default: false
  },
  isGlutenFree: {
    type: Boolean,
    default: false
  },
  isDairyFree: {
    type: Boolean,
    default: false
  }
}, {
  _id: false
});

// Meal schema (breakfast, lunch, dinner, snack)
const mealSchema = new Schema({
  type: {
    type: String,
    enum: ['breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout'],
    required: true
  },
  name: {
    type: String,
    required: [true, 'Meal name is required'],
    trim: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    trim: true
  },
  foods: [{
    type: foodItemSchema,
    required: true
  }],
  totalNutrition: {
    type: nutritionSchema,
    required: true
  },
  preparationTime: {
    type: Number, // in minutes
    min: [0, 'Preparation time cannot be negative']
  },
  cookingTime: {
    type: Number, // in minutes
    min: [0, 'Cooking time cannot be negative']
  },
  servings: {
    type: Number,
    required: true,
    min: [1, 'Servings must be at least 1']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'easy'
  },
  instructions: [{
    step: {
      type: Number,
      required: true
    },
    instruction: {
      type: String,
      required: true,
      trim: true
    }
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  imageUrl: {
    type: String,
    trim: true
  },
  isCustom: {
    type: Boolean,
    default: false
  }
}, {
  _id: false
});

// Main meal plan schema
const mealPlanSchema = new Schema({
  // Reference to user
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  
  // Plan details
  name: {
    type: String,
    required: [true, 'Meal plan name is required'],
    trim: true,
    maxlength: [100, 'Plan name cannot exceed 100 characters']
  },
  
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    trim: true
  },
  
  // Date range for the meal plan
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    index: true
  },
  
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function(value) {
        return value > this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  
  // Daily meals organized by date
  dailyMeals: [{
    date: {
      type: Date,
      required: true,
      index: true
    },
    meals: [{
      type: mealSchema,
      required: true
    }],
    dailyNutritionGoals: {
      type: nutritionSchema,
      required: true
    },
    dailyNutritionActual: {
      type: nutritionSchema,
      required: true
    },
    waterIntake: {
      target: {
        type: Number, // in ml
        default: 2000
      },
      actual: {
        type: Number,
        default: 0
      }
    },
    notes: {
      type: String,
      maxlength: [300, 'Daily notes cannot exceed 300 characters'],
      trim: true
    }
  }],
  
  // Plan configuration
  planType: {
    type: String,
    enum: ['weight_loss', 'weight_gain', 'maintenance', 'muscle_gain', 'athletic_performance', 'therapeutic', 'custom'],
    required: true
  },
  
  // Dietary preferences and restrictions
  dietaryPreferences: {
    diet: {
      type: String,
      enum: ['omnivore', 'vegetarian', 'vegan', 'pescatarian', 'keto', 'paleo', 'mediterranean', 'dash', 'low_carb', 'low_fat', 'custom']
    },
    allergies: [{
      type: String,
      enum: ['milk', 'eggs', 'fish', 'shellfish', 'tree_nuts', 'peanuts', 'wheat', 'soybeans', 'sesame']
    }],
    intolerances: [{
      type: String,
      enum: ['lactose', 'gluten', 'fructose', 'histamine', 'fodmap']
    }],
    dislikes: [{
      type: String,
      trim: true
    }],
    preferences: [{
      type: String,
      trim: true
    }]
  },
  
  // Nutritional targets
  nutritionTargets: {
    daily: {
      type: nutritionSchema,
      required: true
    },
    weekly: {
      type: nutritionSchema
    }
  },
  
  // AI generation metadata
  aiGenerated: {
    isGenerated: {
      type: Boolean,
      default: false
    },
    model: {
      type: String,
      trim: true
    },
    version: {
      type: String,
      trim: true
    },
    generatedAt: {
      type: Date
    },
    prompt: {
      type: String,
      trim: true
    },
    confidence: {
      type: Number,
      min: [0, 'Confidence cannot be negative'],
      max: [1, 'Confidence cannot exceed 1']
    }
  },
  
  // Plan status
  status: {
    type: String,
    enum: ['draft', 'active', 'completed', 'paused', 'cancelled'],
    default: 'draft'
  },
  
  // Progress tracking
  progress: {
    adherence: {
      type: Number, // percentage
      min: [0, 'Adherence cannot be negative'],
      max: [100, 'Adherence cannot exceed 100%'],
      default: 0
    },
    completedDays: {
      type: Number,
      default: 0
    },
    totalDays: {
      type: Number,
      required: true
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  
  // Sharing and collaboration
  isPublic: {
    type: Boolean,
    default: false
  },
  
  sharedWith: [{
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit', 'copy'],
      default: 'view'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Ratings and feedback
  rating: {
    average: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5']
    },
    count: {
      type: Number,
      default: 0
    }
  },
  
  // Tags for categorization
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  
  // Additional metadata
  metadata: {
    totalCost: {
      type: Number,
      min: [0, 'Cost cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD'
    },
    shoppingList: [{
      item: String,
      quantity: Number,
      unit: String,
      category: String,
      purchased: {
        type: Boolean,
        default: false
      }
    }]
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes for better query performance
mealPlanSchema.index({ userId: 1, status: 1, startDate: -1 });
mealPlanSchema.index({ userId: 1, planType: 1 });
mealPlanSchema.index({ 'dailyMeals.date': 1 });
mealPlanSchema.index({ tags: 1 });
mealPlanSchema.index({ isPublic: 1, 'rating.average': -1 });

// Virtual for plan duration
mealPlanSchema.virtual('duration').get(function() {
  const diffTime = Math.abs(this.endDate - this.startDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// Virtual for current day
mealPlanSchema.virtual('currentDay').get(function() {
  const today = new Date();
  if (today < this.startDate || today > this.endDate) {
    return null;
  }
  const diffTime = today - this.startDate;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays + 1;
});

// Instance methods
mealPlanSchema.methods.calculateDailyNutrition = function(date) {
  const dayMeals = this.dailyMeals.find(dm => 
    dm.date.toDateString() === date.toDateString()
  );
  
  if (!dayMeals) return null;
  
  const totalNutrition = {
    calories: 0,
    protein: 0,
    carbohydrates: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    sodium: 0,
    cholesterol: 0
  };
  
  dayMeals.meals.forEach(meal => {
    Object.keys(totalNutrition).forEach(key => {
      totalNutrition[key] += meal.totalNutrition[key] || 0;
    });
  });
  
  return totalNutrition;
};

mealPlanSchema.methods.updateProgress = function() {
  const today = new Date();
  const completedDays = this.dailyMeals.filter(dm => dm.date < today).length;
  const adherence = this.progress.completedDays > 0 ? 
    (this.progress.completedDays / completedDays) * 100 : 0;
  
  this.progress.completedDays = completedDays;
  this.progress.adherence = Math.min(adherence, 100);
  this.progress.lastUpdated = new Date();
  
  return this.save();
};

mealPlanSchema.methods.generateShoppingList = function() {
  const shoppingList = new Map();
  
  this.dailyMeals.forEach(dayMeal => {
    dayMeal.meals.forEach(meal => {
      meal.foods.forEach(food => {
        const key = `${food.name}_${food.unit}`;
        if (shoppingList.has(key)) {
          shoppingList.get(key).quantity += food.quantity;
        } else {
          shoppingList.set(key, {
            item: food.name,
            quantity: food.quantity,
            unit: food.unit,
            category: food.category,
            purchased: false
          });
        }
      });
    });
  });
  
  this.metadata.shoppingList = Array.from(shoppingList.values());
  return this.save();
};

// Static methods
mealPlanSchema.statics.getActivePlans = function(userId) {
  return this.find({
    userId,
    status: 'active',
    startDate: { $lte: new Date() },
    endDate: { $gte: new Date() }
  }).populate('userId', 'firstName lastName email');
};

mealPlanSchema.statics.getPopularPlans = function(limit = 10) {
  return this.find({
    isPublic: true,
    'rating.count': { $gte: 5 }
  })
  .sort({ 'rating.average': -1, 'rating.count': -1 })
  .limit(limit)
  .populate('userId', 'firstName lastName');
};

mealPlanSchema.statics.searchPlans = function(query, filters = {}) {
  const searchCriteria = {
    $or: [
      { name: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } },
      { tags: { $in: [new RegExp(query, 'i')] } }
    ]
  };
  
  if (filters.planType) {
    searchCriteria.planType = filters.planType;
  }
  
  if (filters.diet) {
    searchCriteria['dietaryPreferences.diet'] = filters.diet;
  }
  
  if (filters.isPublic !== undefined) {
    searchCriteria.isPublic = filters.isPublic;
  }
  
  return this.find(searchCriteria)
    .populate('userId', 'firstName lastName')
    .sort({ 'rating.average': -1, createdAt: -1 });
};

module.exports = mongoose.model('MealPlan', mealPlanSchema);