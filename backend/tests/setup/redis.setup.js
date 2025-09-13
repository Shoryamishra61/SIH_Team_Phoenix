// Redis Setup for Testing
// Configures Redis Mock for isolated cache testing

const Redis = require('ioredis-mock');
const { cacheManager } = require('../../src/config/cache');

let mockRedisClient;
let originalRedisClient;

// Setup Redis mock before all tests
beforeAll(async () => {
  try {
    // Skip Redis setup if SKIP_DB is true
    if (process.env.SKIP_DB === 'true') {
      console.log('Skipping Redis mock setup due to SKIP_DB=true');
      return;
    }
    
    // Create Redis mock instance
    mockRedisClient = new Redis({
      data: {},
      lazyConnect: false
    });
    
    // Store original Redis client
    originalRedisClient = cacheManager.redisClient;
    
    // Replace with mock client
    cacheManager.redisClient = mockRedisClient;
    
    // Initialize mock data
    await mockRedisClient.flushall();
    
    console.log('Redis mock setup completed');
  } catch (error) {
    console.error('Redis setup failed:', error);
    throw error;
  }
});

// Clean up after each test
afterEach(async () => {
  try {
    if (mockRedisClient) {
      // Clear all Redis data
      await mockRedisClient.flushall();
      
      // Reset cache statistics
      if (cacheManager.cacheStats) {
        cacheManager.cacheStats.hits = 0;
        cacheManager.cacheStats.misses = 0;
        cacheManager.cacheStats.sets = 0;
        cacheManager.cacheStats.deletes = 0;
        cacheManager.cacheStats.errors = 0;
      }
      
      // Clear memory cache
      if (cacheManager.memoryCache) {
        cacheManager.memoryCache.clear();
      }
    }
  } catch (error) {
    console.error('Redis cleanup failed:', error);
  }
});

// Teardown Redis mock after all tests
afterAll(async () => {
  try {
    // Restore original Redis client
    if (originalRedisClient) {
      cacheManager.redisClient = originalRedisClient;
    }
    
    // Disconnect mock client
    if (mockRedisClient) {
      await mockRedisClient.disconnect();
    }
    
    console.log('Redis mock teardown completed');
  } catch (error) {
    console.error('Redis teardown failed:', error);
  }
});

// Redis utilities for testing
global.redisUtils = {
  // Get mock Redis client
  getClient: () => mockRedisClient,
  
  // Get cache manager
  getCacheManager: () => cacheManager,
  
  // Set test data
  setTestData: async (key, value, ttl = 3600) => {
    if (typeof value === 'object') {
      value = JSON.stringify(value);
    }
    if (ttl) {
      await mockRedisClient.setex(key, ttl, value);
    } else {
      await mockRedisClient.set(key, value);
    }
  },
  
  // Get test data
  getTestData: async (key) => {
    const value = await mockRedisClient.get(key);
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  },
  
  // Delete test data
  deleteTestData: async (key) => {
    return await mockRedisClient.del(key);
  },
  
  // Check if key exists
  keyExists: async (key) => {
    return await mockRedisClient.exists(key);
  },
  
  // Get TTL for key
  getTTL: async (key) => {
    return await mockRedisClient.ttl(key);
  },
  
  // Get all keys
  getAllKeys: async (pattern = '*') => {
    return await mockRedisClient.keys(pattern);
  },
  
  // Clear all data
  clearAll: async () => {
    await mockRedisClient.flushall();
  },
  
  // Get database size
  getDbSize: async () => {
    return await mockRedisClient.dbsize();
  },
  
  // Set multiple keys
  setMultiple: async (keyValuePairs) => {
    const pipeline = mockRedisClient.pipeline();
    for (const [key, value] of Object.entries(keyValuePairs)) {
      const serializedValue = typeof value === 'object' ? JSON.stringify(value) : value;
      pipeline.set(key, serializedValue);
    }
    return await pipeline.exec();
  },
  
  // Get multiple keys
  getMultiple: async (keys) => {
    const values = await mockRedisClient.mget(keys);
    return values.map(value => {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    });
  },
  
  // Increment counter
  increment: async (key, amount = 1) => {
    return await mockRedisClient.incrby(key, amount);
  },
  
  // Decrement counter
  decrement: async (key, amount = 1) => {
    return await mockRedisClient.decrby(key, amount);
  },
  
  // Add to set
  addToSet: async (key, ...members) => {
    return await mockRedisClient.sadd(key, ...members);
  },
  
  // Get set members
  getSetMembers: async (key) => {
    return await mockRedisClient.smembers(key);
  },
  
  // Remove from set
  removeFromSet: async (key, ...members) => {
    return await mockRedisClient.srem(key, ...members);
  },
  
  // Add to sorted set
  addToSortedSet: async (key, score, member) => {
    return await mockRedisClient.zadd(key, score, member);
  },
  
  // Get sorted set range
  getSortedSetRange: async (key, start = 0, stop = -1) => {
    return await mockRedisClient.zrange(key, start, stop);
  },
  
  // Push to list
  pushToList: async (key, ...values) => {
    return await mockRedisClient.lpush(key, ...values);
  },
  
  // Pop from list
  popFromList: async (key) => {
    return await mockRedisClient.lpop(key);
  },
  
  // Get list range
  getListRange: async (key, start = 0, stop = -1) => {
    return await mockRedisClient.lrange(key, start, stop);
  },
  
  // Set hash field
  setHashField: async (key, field, value) => {
    const serializedValue = typeof value === 'object' ? JSON.stringify(value) : value;
    return await mockRedisClient.hset(key, field, serializedValue);
  },
  
  // Get hash field
  getHashField: async (key, field) => {
    const value = await mockRedisClient.hget(key, field);
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  },
  
  // Get all hash fields
  getAllHashFields: async (key) => {
    const hash = await mockRedisClient.hgetall(key);
    const result = {};
    for (const [field, value] of Object.entries(hash)) {
      try {
        result[field] = JSON.parse(value);
      } catch {
        result[field] = value;
      }
    }
    return result;
  },
  
  // Delete hash field
  deleteHashField: async (key, field) => {
    return await mockRedisClient.hdel(key, field);
  },
  
  // Simulate Redis connection issues
  simulateConnectionError: () => {
    mockRedisClient.emit('error', new Error('Simulated Redis connection error'));
  },
  
  // Simulate Redis reconnection
  simulateReconnection: () => {
    mockRedisClient.emit('connect');
  },
  
  // Get cache statistics
  getCacheStats: () => {
    return cacheManager.getStats ? cacheManager.getStats() : null;
  },
  
  // Reset cache statistics
  resetCacheStats: () => {
    if (cacheManager.cacheStats) {
      cacheManager.cacheStats.hits = 0;
      cacheManager.cacheStats.misses = 0;
      cacheManager.cacheStats.sets = 0;
      cacheManager.cacheStats.deletes = 0;
      cacheManager.cacheStats.errors = 0;
    }
  },
  
  // Test cache performance
  testCachePerformance: async (operations = 1000) => {
    const startTime = Date.now();
    
    // Perform set operations
    for (let i = 0; i < operations; i++) {
      await mockRedisClient.set(`test:${i}`, `value:${i}`);
    }
    
    const setTime = Date.now();
    
    // Perform get operations
    for (let i = 0; i < operations; i++) {
      await mockRedisClient.get(`test:${i}`);
    }
    
    const getTime = Date.now();
    
    // Clean up
    await mockRedisClient.flushall();
    
    return {
      operations,
      setTime: setTime - startTime,
      getTime: getTime - setTime,
      totalTime: getTime - startTime,
      setOpsPerSecond: Math.round(operations / ((setTime - startTime) / 1000)),
      getOpsPerSecond: Math.round(operations / ((getTime - setTime) / 1000))
    };
  }
};

// Mock Redis events for testing
if (mockRedisClient) {
  mockRedisClient.on = jest.fn();
  mockRedisClient.emit = jest.fn();
}

// Export for use in tests
module.exports = {
  mockRedisClient,
  redisUtils: global.redisUtils
};