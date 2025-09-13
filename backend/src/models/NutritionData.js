const mongoose = require('mongoose');
const { Schema } = mongoose;

// Detailed nutritional composition schema
const detailedNutritionSchema = new Schema({
  // Macronutrients (per 100g)
  macronutrients: {
    calories: {
      value: {
        type: Number,
        required: true,
        min: [0, 'Calories cannot be negative']
      },
      unit: {
        type: String,
        default: 'kcal'
      }
    },
    protein: {
      value: {
        type: Number,
        required: true,
        min: [0, 'Protein cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    totalCarbohydrates: {
      value: {
        type: Number,
        required: true,
        min: [0, 'Carbohydrates cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    dietaryFiber: {
      value: {
        type: Number,
        min: [0, 'Fiber cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    totalSugars: {
      value: {
        type: Number,
        min: [0, 'Sugars cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    addedSugars: {
      value: {
        type: Number,
        min: [0, 'Added sugars cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    totalFat: {
      value: {
        type: Number,
        required: true,
        min: [0, 'Fat cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    saturatedFat: {
      value: {
        type: Number,
        min: [0, 'Saturated fat cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    transFat: {
      value: {
        type: Number,
        min: [0, 'Trans fat cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    monounsaturatedFat: {
      value: {
        type: Number,
        min: [0, 'Monounsaturated fat cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    polyunsaturatedFat: {
      value: {
        type: Number,
        min: [0, 'Polyunsaturated fat cannot be negative']
      },
      unit: {
        type: String,
        default: 'g'
      }
    },
    cholesterol: {
      value: {
        type: Number,
        min: [0, 'Cholesterol cannot be negative']
      },
      unit: {
        type: String,
        default: 'mg'
      }
    },
    sodium: {
      value: {
        type: Number,
        min: [0, 'Sodium cannot be negative']
      },
      unit: {
        type: String,
        default: 'mg'
      }
    }
  },
  
  // Vitamins (per 100g)
  vitamins: {
    vitaminA: {
      value: Number,
      unit: { type: String, default: 'μg' }
    },
    vitaminC: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    vitaminD: {
      value: Number,
      unit: { type: String, default: 'μg' }
    },
    vitaminE: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    vitaminK: {
      value: Number,
      unit: { type: String, default: 'μg' }
    },
    thiamine: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    riboflavin: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    niacin: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    vitaminB6: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    folate: {
      value: Number,
      unit: { type: String, default: 'μg' }
    },
    vitaminB12: {
      value: Number,
      unit: { type: String, default: 'μg' }
    },
    biotin: {
      value: Number,
      unit: { type: String, default: 'μg' }
    },
    pantothenicAcid: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    choline: {
      value: Number,
      unit: { type: String, default: 'mg' }
    }
  },
  
  // Minerals (per 100g)
  minerals: {
    calcium: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    iron: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    magnesium: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    phosphorus: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    potassium: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    zinc: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    copper: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    manganese: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    selenium: {
      value: Number,
      unit: { type: String, default: 'μg' }
    },
    iodine: {
      value: Number,
      unit: { type: String, default: 'μg' }
    },
    fluoride: {
      value: Number,
      unit: { type: String, default: 'mg' }
    }
  },
  
  // Amino acids (per 100g)
  aminoAcids: {
    histidine: { value: Number, unit: { type: String, default: 'mg' } },
    isoleucine: { value: Number, unit: { type: String, default: 'mg' } },
    leucine: { value: Number, unit: { type: String, default: 'mg' } },
    lysine: { value: Number, unit: { type: String, default: 'mg' } },
    methionine: { value: Number, unit: { type: String, default: 'mg' } },
    phenylalanine: { value: Number, unit: { type: String, default: 'mg' } },
    threonine: { value: Number, unit: { type: String, default: 'mg' } },
    tryptophan: { value: Number, unit: { type: String, default: 'mg' } },
    valine: { value: Number, unit: { type: String, default: 'mg' } }
  },
  
  // Fatty acids (per 100g)
  fattyAcids: {
    omega3: {
      ala: { value: Number, unit: { type: String, default: 'g' } },
      epa: { value: Number, unit: { type: String, default: 'g' } },
      dha: { value: Number, unit: { type: String, default: 'g' } }
    },
    omega6: {
      linoleicAcid: { value: Number, unit: { type: String, default: 'g' } },
      arachidonicAcid: { value: Number, unit: { type: String, default: 'g' } }
    }
  },
  
  // Other compounds
  otherCompounds: {
    caffeine: {
      value: Number,
      unit: { type: String, default: 'mg' }
    },
    alcohol: {
      value: Number,
      unit: { type: String, default: 'g' }
    },
    water: {
      value: Number,
      unit: { type: String, default: 'g' }
    },
    ash: {
      value: Number,
      unit: { type: String, default: 'g' }
    }
  }
}, {
  _id: false
});

// Main nutrition data schema
const nutritionDataSchema = new Schema({
  // Food identification
  name: {
    type: String,
    required: [true, 'Food name is required'],
    trim: true,
    index: true
  },
  
  commonNames: [{
    type: String,
    trim: true
  }],
  
  scientificName: {
    type: String,
    trim: true
  },
  
  // External database references
  externalIds: {
    usda: String, // USDA FoodData Central ID
    fao: String,  // FAO/INFOODS ID
    ean: String,  // European Article Number (barcode)
    upc: String,  // Universal Product Code
    custom: String // Custom internal ID
  },
  
  // Food categorization
  category: {
    primary: {
      type: String,
      required: true,
      enum: [
        'fruits', 'vegetables', 'grains', 'protein_foods', 'dairy', 
        'fats_oils', 'beverages', 'snacks', 'sweets', 'condiments_spices',
        'baby_foods', 'prepared_foods', 'fast_foods', 'ethnic_foods'
      ]
    },
    secondary: {
      type: String,
      trim: true
    },
    subcategory: {
      type: String,
      trim: true
    }
  },
  
  // Food properties
  properties: {
    isOrganic: {
      type: Boolean,
      default: false
    },
    isProcessed: {
      type: Boolean,
      default: false
    },
    processingLevel: {
      type: String,
      enum: ['unprocessed', 'minimally_processed', 'processed', 'ultra_processed']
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
    },
    isKosher: {
      type: Boolean,
      default: false
    },
    isHalal: {
      type: Boolean,
      default: false
    }
  },
  
  // Allergen information
  allergens: [{
    type: String,
    enum: [
      'milk', 'eggs', 'fish', 'shellfish', 'tree_nuts', 'peanuts', 
      'wheat', 'soybeans', 'sesame', 'sulfites', 'mustard', 'celery'
    ]
  }],
  
  // Nutritional information
  nutrition: {
    type: detailedNutritionSchema,
    required: true
  },
  
  // Serving information
  servingInfo: {
    standardServing: {
      amount: {
        type: Number,
        required: true,
        min: [0, 'Serving amount cannot be negative']
      },
      unit: {
        type: String,
        required: true,
        enum: ['g', 'ml', 'cup', 'tbsp', 'tsp', 'piece', 'slice', 'oz', 'fl_oz']
      },
      description: {
        type: String,
        trim: true
      }
    },
    alternativeServings: [{
      amount: Number,
      unit: String,
      description: String,
      gramsEquivalent: Number
    }]
  },
  
  // Glycemic information
  glycemicInfo: {
    glycemicIndex: {
      value: {
        type: Number,
        min: [0, 'Glycemic index cannot be negative'],
        max: [100, 'Glycemic index cannot exceed 100']
      },
      category: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    },
    glycemicLoad: {
      value: {
        type: Number,
        min: [0, 'Glycemic load cannot be negative']
      },
      category: {
        type: String,
        enum: ['low', 'medium', 'high']
      }
    }
  },
  
  // Health and nutrition scores
  healthScores: {
    nutrientDensity: {
      type: Number,
      min: [0, 'Nutrient density cannot be negative'],
      max: [100, 'Nutrient density cannot exceed 100']
    },
    inflammatoryIndex: {
      type: Number,
      min: [-10, 'Inflammatory index too low'],
      max: [10, 'Inflammatory index too high']
    },
    antioxidantCapacity: {
      orac: Number, // Oxygen Radical Absorbance Capacity
      teac: Number, // Trolox Equivalent Antioxidant Capacity
      frap: Number  // Ferric Reducing Antioxidant Power
    }
  },
  
  // Preparation and storage
  preparation: {
    cookingMethods: [{
      type: String,
      enum: ['raw', 'boiled', 'steamed', 'grilled', 'baked', 'fried', 'roasted', 'sauteed']
    }],
    storageInstructions: {
      type: String,
      trim: true
    },
    shelfLife: {
      value: Number, // in days
      conditions: String
    }
  },
  
  // Seasonal and geographical information
  seasonality: {
    peak: [{
      type: String,
      enum: ['spring', 'summer', 'fall', 'winter']
    }],
    regions: [{
      type: String,
      trim: true
    }]
  },
  
  // Environmental impact
  sustainability: {
    carbonFootprint: {
      value: Number, // kg CO2 equivalent per kg of food
      unit: { type: String, default: 'kg CO2e/kg' }
    },
    waterFootprint: {
      value: Number, // liters per kg of food
      unit: { type: String, default: 'L/kg' }
    },
    landUse: {
      value: Number, // m² per kg of food
      unit: { type: String, default: 'm²/kg' }
    }
  },
  
  // Data source and quality
  dataSource: {
    primary: {
      type: String,
      required: true,
      enum: ['usda', 'fao', 'laboratory_analysis', 'manufacturer', 'literature', 'estimation']
    },
    references: [{
      type: String,
      trim: true
    }],
    lastUpdated: {
      type: Date,
      default: Date.now
    },
    dataQuality: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium'
    },
    confidence: {
      type: Number,
      min: [0, 'Confidence cannot be negative'],
      max: [1, 'Confidence cannot exceed 1'],
      default: 0.8
    }
  },
  
  // Usage statistics
  usage: {
    popularityScore: {
      type: Number,
      default: 0
    },
    searchCount: {
      type: Number,
      default: 0
    },
    lastSearched: {
      type: Date
    }
  },
  
  // Additional metadata
  images: [{
    url: {
      type: String,
      trim: true
    },
    alt: {
      type: String,
      trim: true
    },
    type: {
      type: String,
      enum: ['product', 'nutrition_label', 'preparation']
    }
  }],
  
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters'],
    trim: true
  },
  
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  
  // Status and visibility
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending_review', 'deprecated'],
    default: 'active'
  },
  
  isVerified: {
    type: Boolean,
    default: false
  },
  
  verifiedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  verifiedAt: {
    type: Date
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
nutritionDataSchema.index({ name: 'text', commonNames: 'text', tags: 'text' });
nutritionDataSchema.index({ 'category.primary': 1, 'category.secondary': 1 });
nutritionDataSchema.index({ 'externalIds.usda': 1 });
nutritionDataSchema.index({ 'externalIds.ean': 1 });
nutritionDataSchema.index({ 'externalIds.upc': 1 });
nutritionDataSchema.index({ allergens: 1 });
nutritionDataSchema.index({ 'properties.isVegan': 1 });
nutritionDataSchema.index({ 'properties.isVegetarian': 1 });
nutritionDataSchema.index({ 'properties.isGlutenFree': 1 });
nutritionDataSchema.index({ status: 1, isVerified: 1 });
nutritionDataSchema.index({ 'usage.popularityScore': -1 });

// Virtual for calories per gram
nutritionDataSchema.virtual('caloriesPerGram').get(function() {
  return this.nutrition.macronutrients.calories.value / 100;
});

// Virtual for protein percentage
nutritionDataSchema.virtual('proteinPercentage').get(function() {
  const protein = this.nutrition.macronutrients.protein.value;
  const calories = this.nutrition.macronutrients.calories.value;
  return calories > 0 ? (protein * 4 / calories) * 100 : 0;
});

// Instance methods
nutritionDataSchema.methods.calculateNutritionForServing = function(amount, unit) {
  const standardServing = this.servingInfo.standardServing;
  let gramsEquivalent = amount;
  
  // Convert to grams if needed
  if (unit !== 'g') {
    if (standardServing.unit === unit) {
      gramsEquivalent = (amount / standardServing.amount) * 100;
    } else {
      // Look for alternative serving conversion
      const altServing = this.servingInfo.alternativeServings.find(s => s.unit === unit);
      if (altServing) {
        gramsEquivalent = (amount / altServing.amount) * altServing.gramsEquivalent;
      }
    }
  }
  
  const factor = gramsEquivalent / 100; // Nutrition data is per 100g
  const nutrition = JSON.parse(JSON.stringify(this.nutrition));
  
  // Scale all nutritional values
  const scaleNutrition = (obj) => {
    for (const key in obj) {
      if (obj[key] && typeof obj[key] === 'object') {
        if (obj[key].value !== undefined) {
          obj[key].value *= factor;
        } else {
          scaleNutrition(obj[key]);
        }
      }
    }
  };
  
  scaleNutrition(nutrition);
  return nutrition;
};

nutritionDataSchema.methods.incrementUsage = function() {
  this.usage.searchCount += 1;
  this.usage.lastSearched = new Date();
  this.usage.popularityScore = Math.log(this.usage.searchCount + 1);
  return this.save();
};

nutritionDataSchema.methods.checkAllergens = function(userAllergens) {
  return this.allergens.filter(allergen => userAllergens.includes(allergen));
};

// Static methods
nutritionDataSchema.statics.searchFoods = function(query, filters = {}) {
  const searchCriteria = {
    $text: { $search: query },
    status: 'active'
  };
  
  if (filters.category) {
    searchCriteria['category.primary'] = filters.category;
  }
  
  if (filters.allergenFree && filters.allergenFree.length > 0) {
    searchCriteria.allergens = { $nin: filters.allergenFree };
  }
  
  if (filters.isVegan) {
    searchCriteria['properties.isVegan'] = true;
  }
  
  if (filters.isVegetarian) {
    searchCriteria['properties.isVegetarian'] = true;
  }
  
  if (filters.isGlutenFree) {
    searchCriteria['properties.isGlutenFree'] = true;
  }
  
  return this.find(searchCriteria)
    .sort({ score: { $meta: 'textScore' }, 'usage.popularityScore': -1 })
    .limit(50);
};

nutritionDataSchema.statics.findByBarcode = function(barcode) {
  return this.findOne({
    $or: [
      { 'externalIds.ean': barcode },
      { 'externalIds.upc': barcode }
    ],
    status: 'active'
  });
};

nutritionDataSchema.statics.getPopularFoods = function(category, limit = 20) {
  const criteria = { status: 'active' };
  if (category) {
    criteria['category.primary'] = category;
  }
  
  return this.find(criteria)
    .sort({ 'usage.popularityScore': -1 })
    .limit(limit);
};

nutritionDataSchema.statics.getNutrientRichFoods = function(nutrient, limit = 10) {
  const sortCriteria = {};
  sortCriteria[`nutrition.${nutrient}.value`] = -1;
  
  return this.find({ status: 'active' })
    .sort(sortCriteria)
    .limit(limit);
};

module.exports = mongoose.model('NutritionData', nutritionDataSchema);