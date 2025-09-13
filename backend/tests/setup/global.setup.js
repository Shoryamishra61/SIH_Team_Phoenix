/**
 * Global setup for Jest tests
 * This file runs once before all tests
 */

module.exports = async () => {
  console.log('Global setup running...');
  
  // Set test environment variables if not already set
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-for-testing-only';
  process.env.SKIP_DB = process.env.SKIP_DB || 'true';
  
  // Any other global setup can go here
  console.log('Global setup complete');
};