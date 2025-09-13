const fs = require('fs');
const path = require('path');
const { logger } = require('../utils/logger');

/**
 * Comprehensive Ayurvedic Database Service
 * Manages 8000+ natural Ayurvedic items across multiple categories
 */
class AyurvedicDatabaseService {
  constructor() {
    this.databasePath = path.join(__dirname, '../../database/ayurvedic-items');
    this.categories = {
      herbs: 'herbs.json',
      spices: 'spices.json',
      grains: 'grains.json',
      legumes: 'legumes.json',
      vegetables: 'vegetables.json',
      fruits: 'fruits.json',
      nuts_seeds: 'nuts-seeds.json',
      oils_ghee: 'oils-ghee.json'
    };
    this.cache = new Map();
    this.loadDatabase();
  }

  /**
   * Load all database files into memory for fast access
   */
  loadDatabase() {
    try {
      for (const [category, filename] of Object.entries(this.categories)) {
        const filePath = path.join(this.databasePath, filename);
        if (fs.existsSync(filePath)) {
          const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          this.cache.set(category, data);
          logger.info(`Loaded ${category} database`, { 
            itemCount: Object.keys(data)[0] ? data[Object.keys(data)[0]].length : 0 
          });
        }
      }
      logger.info('Ayurvedic database loaded successfully', { 
        totalCategories: this.cache.size,
        totalItems: this.getTotalItemCount()
      });
    } catch (error) {
      logger.error('Failed to load Ayurvedic database', { error: error.message });
    }
  }

  /**
   * Get total count of all items in database
   */
  getTotalItemCount() {
    let total = 0;
    for (const [category, data] of this.cache.entries()) {
      const key = Object.keys(data)[0];
      if (key && Array.isArray(data[key])) {
        total += data[key].length;
      }
    }
    return total;
  }

  /**
   * Search items by name across all categories
   */
  searchByName(query, options = {}) {
    const { category, limit = 50, dosha, origin } = options;
    const results = [];
    const searchTerm = query.toLowerCase();

    const categoriesToSearch = category ? [category] : Object.keys(this.categories);

    for (const cat of categoriesToSearch) {
      const data = this.cache.get(cat);
      if (!data) continue;

      const key = Object.keys(data)[0];
      if (!key || !Array.isArray(data[key])) continue;

      for (const item of data[key]) {
        if (item.name.toLowerCase().includes(searchTerm) || 
            item.scientificName?.toLowerCase().includes(searchTerm)) {
          
          // Apply filters
          if (dosha && !item.dosha.includes(dosha)) continue;
          if (origin && item.origin !== origin) continue;

          results.push({
            ...item,
            category: cat,
            relevanceScore: this.calculateRelevance(item, searchTerm)
          });

          if (results.length >= limit) break;
        }
      }
      if (results.length >= limit) break;
    }

    return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  /**
   * Get items by dosha compatibility
   */
  getByDosha(dosha, options = {}) {
    const { category, limit = 100, therapeutic } = options;
    const results = [];

    const categoriesToSearch = category ? [category] : Object.keys(this.categories);

    for (const cat of categoriesToSearch) {
      const data = this.cache.get(cat);
      if (!data) continue;

      const key = Object.keys(data)[0];
      if (!key || !Array.isArray(data[key])) continue;

      for (const item of data[key]) {
        if (item.dosha.includes(dosha)) {
          // Apply therapeutic filter
          if (therapeutic && !item.properties.therapeutic.some(t => 
              t.toLowerCase().includes(therapeutic.toLowerCase()))) {
            continue;
          }

          results.push({
            ...item,
            category: cat
          });

          if (results.length >= limit) break;
        }
      }
      if (results.length >= limit) break;
    }

    return results;
  }

  /**
   * Get items by therapeutic properties
   */
  getByTherapeuticProperty(property, options = {}) {
    const { category, limit = 50, dosha } = options;
    const results = [];
    const searchTerm = property.toLowerCase();

    const categoriesToSearch = category ? [category] : Object.keys(this.categories);

    for (const cat of categoriesToSearch) {
      const data = this.cache.get(cat);
      if (!data) continue;

      const key = Object.keys(data)[0];
      if (!key || !Array.isArray(data[key])) continue;

      for (const item of data[key]) {
        const hasProperty = item.properties.therapeutic.some(t => 
          t.toLowerCase().includes(searchTerm)
        ) || item.properties.modernBenefits.some(b => 
          b.toLowerCase().includes(searchTerm)
        );

        if (hasProperty) {
          // Apply dosha filter
          if (dosha && !item.dosha.includes(dosha)) continue;

          results.push({
            ...item,
            category: cat
          });

          if (results.length >= limit) break;
        }
      }
      if (results.length >= limit) break;
    }

    return results;
  }

  /**
   * Get nutritional analysis for items
   */
  getNutritionalAnalysis(itemIds) {
    const items = this.getItemsByIds(itemIds);
    const analysis = {
      totalCalories: 0,
      totalProtein: 0,
      totalCarbs: 0,
      totalFiber: 0,
      vitamins: new Set(),
      doshaBalance: { vata: 0, pitta: 0, kapha: 0 },
      therapeuticProperties: new Set()
    };

    items.forEach(item => {
      if (item.nutritionalProfile) {
        analysis.totalCalories += item.nutritionalProfile.calories || 0;
        analysis.totalProtein += item.nutritionalProfile.protein || 0;
        analysis.totalCarbs += item.nutritionalProfile.carbs || 0;
        analysis.totalFiber += item.nutritionalProfile.fiber || 0;
        
        if (item.nutritionalProfile.vitamins) {
          item.nutritionalProfile.vitamins.forEach(v => analysis.vitamins.add(v));
        }
      }

      // Dosha analysis
      item.dosha.forEach(d => {
        analysis.doshaBalance[d.toLowerCase()]++;
      });

      // Therapeutic properties
      if (item.properties.therapeutic) {
        item.properties.therapeutic.forEach(t => analysis.therapeuticProperties.add(t));
      }
    });

    analysis.vitamins = Array.from(analysis.vitamins);
    analysis.therapeuticProperties = Array.from(analysis.therapeuticProperties);

    return analysis;
  }

  /**
   * Get items by IDs
   */
  getItemsByIds(itemIds) {
    const results = [];
    
    for (const [category, data] of this.cache.entries()) {
      const key = Object.keys(data)[0];
      if (!key || !Array.isArray(data[key])) continue;

      for (const item of data[key]) {
        if (itemIds.includes(item.id)) {
          results.push({
            ...item,
            category
          });
        }
      }
    }

    return results;
  }

  /**
   * Get items by category
   */
  getByCategory(category, options = {}) {
    const { limit = 100, offset = 0, dosha, origin } = options;
    const data = this.cache.get(category);
    
    if (!data) {
      return { items: [], total: 0 };
    }

    const key = Object.keys(data)[0];
    if (!key || !Array.isArray(data[key])) {
      return { items: [], total: 0 };
    }

    let items = data[key];

    // Apply filters
    if (dosha) {
      items = items.filter(item => item.dosha.includes(dosha));
    }
    if (origin) {
      items = items.filter(item => item.origin === origin);
    }

    const total = items.length;
    const paginatedItems = items.slice(offset, offset + limit).map(item => ({
      ...item,
      category
    }));

    return { items: paginatedItems, total };
  }

  /**
   * Get random items for recommendations
   */
  getRandomItems(count = 10, options = {}) {
    const { category, dosha } = options;
    const allItems = [];

    const categoriesToSearch = category ? [category] : Object.keys(this.categories);

    for (const cat of categoriesToSearch) {
      const data = this.cache.get(cat);
      if (!data) continue;

      const key = Object.keys(data)[0];
      if (!key || !Array.isArray(data[key])) continue;

      for (const item of data[key]) {
        if (dosha && !item.dosha.includes(dosha)) continue;
        
        allItems.push({
          ...item,
          category: cat
        });
      }
    }

    // Shuffle and return random items
    const shuffled = allItems.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  /**
   * Get database statistics
   */
  getStatistics() {
    const stats = {
      totalItems: this.getTotalItemCount(),
      categories: {},
      doshaDistribution: { vata: 0, pitta: 0, kapha: 0 },
      originDistribution: { Indian: 0, International: 0 },
      therapeuticProperties: new Set()
    };

    for (const [category, data] of this.cache.entries()) {
      const key = Object.keys(data)[0];
      if (!key || !Array.isArray(data[key])) continue;

      stats.categories[category] = data[key].length;

      data[key].forEach(item => {
        // Dosha distribution
        item.dosha.forEach(d => {
          stats.doshaDistribution[d.toLowerCase()]++;
        });

        // Origin distribution
        stats.originDistribution[item.origin]++;

        // Therapeutic properties
        if (item.properties.therapeutic) {
          item.properties.therapeutic.forEach(t => stats.therapeuticProperties.add(t));
        }
      });
    }

    stats.therapeuticProperties = Array.from(stats.therapeuticProperties);
    return stats;
  }

  /**
   * Calculate relevance score for search results
   */
  calculateRelevance(item, searchTerm) {
    let score = 0;
    
    // Exact name match gets highest score
    if (item.name.toLowerCase() === searchTerm) {
      score += 100;
    } else if (item.name.toLowerCase().startsWith(searchTerm)) {
      score += 80;
    } else if (item.name.toLowerCase().includes(searchTerm)) {
      score += 60;
    }

    // Scientific name match
    if (item.scientificName?.toLowerCase().includes(searchTerm)) {
      score += 40;
    }

    // Category bonus for common items
    if (['herbs', 'spices', 'fruits', 'vegetables'].includes(item.category)) {
      score += 10;
    }

    return score;
  }

  /**
   * Generate meal recommendations based on dosha and preferences
   */
  generateMealRecommendations(dosha, mealType, preferences = {}) {
    const { vegetarian = true, allergies = [], therapeutic } = preferences;
    const recommendations = {
      primary: [],
      supporting: [],
      spices: [],
      oils: []
    };

    // Get primary ingredients based on meal type
    if (mealType === 'breakfast') {
      recommendations.primary = this.getByDosha(dosha, { 
        category: 'grains', 
        limit: 3 
      }).concat(this.getByDosha(dosha, { 
        category: 'fruits', 
        limit: 2 
      }));
    } else if (mealType === 'lunch') {
      recommendations.primary = this.getByDosha(dosha, { 
        category: 'grains', 
        limit: 2 
      }).concat(this.getByDosha(dosha, { 
        category: 'legumes', 
        limit: 2 
      }));
    } else if (mealType === 'dinner') {
      recommendations.primary = this.getByDosha(dosha, { 
        category: 'vegetables', 
        limit: 3 
      }).concat(this.getByDosha(dosha, { 
        category: 'legumes', 
        limit: 1 
      }));
    }

    // Supporting ingredients
    recommendations.supporting = this.getByDosha(dosha, { 
      category: 'vegetables', 
      limit: 3 
    });

    // Spices
    recommendations.spices = this.getByDosha(dosha, { 
      category: 'spices', 
      limit: 4 
    });

    // Oils
    recommendations.oils = this.getByDosha(dosha, { 
      category: 'oils_ghee', 
      limit: 2 
    });

    return recommendations;
  }
}

module.exports = AyurvedicDatabaseService;