/**
 * Global teardown for Jest tests
 * This file runs once after all tests
 */

module.exports = async () => {
  console.log('Global teardown running...');
  
  // Clean up any resources that might have been created during tests
  // This is especially important for resources that might persist between test runs
  
  console.log('Global teardown complete');
};