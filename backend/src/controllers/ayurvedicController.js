const AyurvedicDatabaseService = require('../services/ayurvedicDatabaseService');
const { logger } = require('../utils/logger');

// Initialize the service
const ayurvedicDB = new AyurvedicDatabaseService();

/**
 * Search Ayurvedic items by name
 */
exports.searchItems = async (req, res) => {
  try {
    const { query, category, dosha, origin, limit } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const options = {
      category,
      dosha,
      origin,
      limit: parseInt(limit) || 50
    };

    const results = ayurvedicDB.searchByName(query, options);
    
    res.json({
      success: true,
      data: {
        items: results,
        total: results.length,
        query,
        filters: options
      }
    });
  } catch (error) {
    logger.error('Search items error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to search items',
      error: error.message
    });
  }
};

/**
 * Get items by dosha compatibility
 */
exports.getItemsByDosha = async (req, res) => {
  try {
    const { dosha } = req.params;
    const { category, therapeutic, limit } = req.query;
    
    if (!['Vata', 'Pitta', 'Kapha'].includes(dosha)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid dosha. Must be Vata, Pitta, or Kapha'
      });
    }

    const options = {
      category,
      therapeutic,
      limit: parseInt(limit) || 100
    };

    const results = ayurvedicDB.getByDosha(dosha, options);
    
    res.json({
      success: true,
      data: {
        items: results,
        total: results.length,
        dosha,
        filters: options
      }
    });
  } catch (error) {
    logger.error('Get items by dosha error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get items by dosha',
      error: error.message
    });
  }
};

/**
 * Get items by therapeutic property
 */
exports.getItemsByTherapeutic = async (req, res) => {
  try {
    const { property } = req.params;
    const { category, dosha, limit } = req.query;
    
    if (!property) {
      return res.status(400).json({
        success: false,
        message: 'Therapeutic property is required'
      });
    }

    const options = {
      category,
      dosha,
      limit: parseInt(limit) || 50
    };

    const results = ayurvedicDB.getByTherapeuticProperty(property, options);
    
    res.json({
      success: true,
      data: {
        items: results,
        total: results.length,
        property,
        filters: options
      }
    });
  } catch (error) {
    logger.error('Get items by therapeutic property error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get items by therapeutic property',
      error: error.message
    });
  }
};

/**
 * Get items by category
 */
exports.getItemsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { limit, offset, dosha, origin } = req.query;
    
    const validCategories = ['herbs', 'spices', 'grains', 'legumes', 'vegetables', 'fruits', 'nuts_seeds', 'oils_ghee'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${validCategories.join(', ')}`
      });
    }

    const options = {
      limit: parseInt(limit) || 100,
      offset: parseInt(offset) || 0,
      dosha,
      origin
    };

    const result = ayurvedicDB.getByCategory(category, options);
    
    res.json({
      success: true,
      data: {
        items: result.items,
        total: result.total,
        category,
        pagination: {
          limit: options.limit,
          offset: options.offset,
          hasMore: options.offset + options.limit < result.total
        }
      }
    });
  } catch (error) {
    logger.error('Get items by category error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get items by category',
      error: error.message
    });
  }
};

/**
 * Get nutritional analysis for selected items
 */
exports.getNutritionalAnalysis = async (req, res) => {
  try {
    const { itemIds } = req.body;
    
    if (!itemIds || !Array.isArray(itemIds) || itemIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Item IDs array is required'
      });
    }

    const analysis = ayurvedicDB.getNutritionalAnalysis(itemIds);
    
    res.json({
      success: true,
      data: {
        analysis,
        itemCount: itemIds.length
      }
    });
  } catch (error) {
    logger.error('Nutritional analysis error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to generate nutritional analysis',
      error: error.message
    });
  }
};

/**
 * Get random item recommendations
 */
exports.getRecommendations = async (req, res) => {
  try {
    const { count, category, dosha } = req.query;
    
    const options = {
      category,
      dosha
    };

    const recommendations = ayurvedicDB.getRandomItems(parseInt(count) || 10, options);
    
    res.json({
      success: true,
      data: {
        recommendations,
        count: recommendations.length,
        filters: options
      }
    });
  } catch (error) {
    logger.error('Get recommendations error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get recommendations',
      error: error.message
    });
  }
};

/**
 * Generate meal recommendations
 */
exports.generateMealRecommendations = async (req, res) => {
  try {
    const { dosha, mealType } = req.params;
    const { vegetarian, allergies, therapeutic } = req.query;
    
    if (!['Vata', 'Pitta', 'Kapha'].includes(dosha)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid dosha. Must be Vata, Pitta, or Kapha'
      });
    }

    if (!['breakfast', 'lunch', 'dinner', 'snack'].includes(mealType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid meal type. Must be breakfast, lunch, dinner, or snack'
      });
    }

    const preferences = {
      vegetarian: vegetarian === 'true',
      allergies: allergies ? allergies.split(',') : [],
      therapeutic
    };

    const recommendations = ayurvedicDB.generateMealRecommendations(dosha, mealType, preferences);
    
    res.json({
      success: true,
      data: {
        recommendations,
        dosha,
        mealType,
        preferences
      }
    });
  } catch (error) {
    logger.error('Generate meal recommendations error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to generate meal recommendations',
      error: error.message
    });
  }
};

/**
 * Get database statistics
 */
exports.getStatistics = async (req, res) => {
  try {
    const stats = ayurvedicDB.getStatistics();
    
    res.json({
      success: true,
      data: {
        statistics: stats,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Get statistics error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get database statistics',
      error: error.message
    });
  }
};

/**
 * Get item details by ID
 */
exports.getItemById = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    if (!itemId) {
      return res.status(400).json({
        success: false,
        message: 'Item ID is required'
      });
    }

    const items = ayurvedicDB.getItemsByIds([itemId]);
    
    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.json({
      success: true,
      data: {
        item: items[0]
      }
    });
  } catch (error) {
    logger.error('Get item by ID error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get item details',
      error: error.message
    });
  }
};

/**
 * Get all categories
 */
exports.getCategories = async (req, res) => {
  try {
    const categories = [
      { id: 'herbs', name: 'Herbs', description: 'Medicinal and therapeutic herbs' },
      { id: 'spices', name: 'Spices', description: 'Culinary and medicinal spices' },
      { id: 'grains', name: 'Grains & Cereals', description: 'Nutritious grains and cereals' },
      { id: 'legumes', name: 'Legumes & Pulses', description: 'Protein-rich legumes and pulses' },
      { id: 'vegetables', name: 'Vegetables', description: 'Fresh and nutritious vegetables' },
      { id: 'fruits', name: 'Fruits', description: 'Seasonal and tropical fruits' },
      { id: 'nuts_seeds', name: 'Nuts & Seeds', description: 'Healthy nuts and seeds' },
      { id: 'oils_ghee', name: 'Oils & Ghee', description: 'Cooking oils and medicated ghee' }
    ];

    // Add item counts for each category
    const stats = ayurvedicDB.getStatistics();
    const categoriesWithCounts = categories.map(cat => ({
      ...cat,
      itemCount: stats.categories[cat.id] || 0
    }));

    res.json({
      success: true,
      data: {
        categories: categoriesWithCounts,
        totalCategories: categories.length,
        totalItems: stats.totalItems
      }
    });
  } catch (error) {
    logger.error('Get categories error', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get categories',
      error: error.message
    });
  }
};