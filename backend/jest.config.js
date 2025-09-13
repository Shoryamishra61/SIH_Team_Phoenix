// Jest Configuration for SIH Health Management Platform Backend
// Comprehensive testing setup with coverage, mocking, and performance monitoring

module.exports = {
  // Test environment
  testEnvironment: 'node',
  
  // Root directory for tests
  rootDir: '.',
  
  // Test file patterns
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.{js,jsx,ts,tsx}',
    '<rootDir>/src/**/*.(test|spec).{js,jsx,ts,tsx}',
    '<rootDir>/tests/**/*.{js,jsx,ts,tsx}'
  ],
  
  // Files to ignore
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/build/',
    '/coverage/'
  ],
  
  // Module file extensions
  moduleFileExtensions: ['js', 'json', 'jsx', 'ts', 'tsx', 'node'],
  
  // Module name mapping for path aliases
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@config/(.*)$': '<rootDir>/src/config/$1',
    '^@controllers/(.*)$': '<rootDir>/src/controllers/$1',
    '^@middleware/(.*)$': '<rootDir>/src/middleware/$1',
    '^@models/(.*)$': '<rootDir>/src/models/$1',
    '^@routes/(.*)$': '<rootDir>/src/routes/$1',
    '^@services/(.*)$': '<rootDir>/src/services/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@websocket/(.*)$': '<rootDir>/src/websocket/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1'
  },
  
  // Setup files
  setupFilesAfterEnv: [
    '<rootDir>/tests/setup/jest.setup.js',
    '<rootDir>/tests/setup/database.setup.js',
    '<rootDir>/tests/setup/redis.setup.js'
  ],
  
  // Global setup and teardown
  globalSetup: '<rootDir>/tests/setup/global.setup.js',
  globalTeardown: '<rootDir>/tests/setup/global.teardown.js',
  
  // Transform configuration
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest'
  },
  
  // Transform ignore patterns
  transformIgnorePatterns: [
    '/node_modules/(?!(axios|@babel|@jest)/)',
  ],
  
  // Coverage configuration - temporarily disabled for e2e tests
  collectCoverage: false,
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/index.js',
    '!src/server.js',
    '!src/**/__tests__/**',
    '!src/**/*.test.{js,jsx,ts,tsx}',
    '!src/**/*.spec.{js,jsx,ts,tsx}',
    '!src/config/database.js',
    '!src/config/redis.js'
  ],
  
  // Coverage thresholds - temporarily disabled for e2e tests
  coverageThreshold: null,
  
  // Coverage reporters
  coverageReporters: [
    'text',
    'text-summary',
    'html',
    'lcov',
    'json',
    'clover'
  ],
  
  // Coverage directory
  coverageDirectory: '<rootDir>/coverage',
  
  // Test timeout
  testTimeout: 30000,
  
  // Verbose output
  verbose: true,
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Restore mocks after each test
  restoreMocks: true,
  
  // Reset modules between tests
  resetModules: true,
  
  // Error on deprecated features
  errorOnDeprecated: true,
  
  // Detect open handles
  detectOpenHandles: true,
  
  // Force exit after tests complete
  forceExit: true,
  
  // Maximum worker processes
  maxWorkers: '50%',
  
  // Cache directory
  cacheDirectory: '<rootDir>/.jest-cache',
  
  // Reporters
  reporters: [
    'default'
    // Custom reporters disabled for now - install dependencies first
    // Uncomment after installing: npm install --save-dev jest-html-reporters jest-junit
    /*
    [
      'jest-html-reporters',
      {
        publicPath: './coverage/html-report',
        filename: 'report.html',
        expand: true,
        hideIcon: false,
        pageTitle: 'SIH Health Platform Test Report'
      }
    ],
    [
      'jest-junit',
      {
        outputDirectory: './coverage',
        outputName: 'junit.xml',
        ancestorSeparator: ' › ',
        uniqueOutputName: 'false',
        suiteNameTemplate: '{filepath}',
        classNameTemplate: '{classname}',
        titleTemplate: '{title}'
      }
    ]
    */
  ],
  
  // Watch plugins - commented out until dependencies are installed
  watchPlugins: [
    // 'jest-watch-typeahead/filename',
    // 'jest-watch-typeahead/testname'
  ],
  
  // Notify mode
  notify: false,
  
  // Bail on first test failure
  bail: false,
  
  // Run tests in band (not in parallel)
  // Note: runInBand is now a CLI option, not a config option
  
  // Test name pattern
  testNamePattern: undefined,
  
  // Watch mode ignore patterns
  watchPathIgnorePatterns: [
    '/node_modules/',
    '/coverage/',
    '/dist/',
    '/build/'
  ],
  
  // Module directories
  moduleDirectories: ['node_modules', 'src'],
  
  // Preset
  preset: undefined,
  
  // Projects (for multi-project setup)
  projects: undefined,
  
  // Runner
  runner: 'jest-runner',
  
  // Snapshot serializers
  snapshotSerializers: [],
  
  // Test results processor
  testResultsProcessor: undefined,
  
  // Test runner
  testRunner: 'jest-circus/runner',
  
  // Test environment options
  testEnvironmentOptions: {
    url: 'http://localhost',
    NODE_ENV: 'test',
    JWT_SECRET: 'test-jwt-secret',
    MONGODB_URI: 'mongodb://localhost:27017/sih_health_test',
    REDIS_URL: 'redis://localhost:6379/1'
  },
  
  // Timer implementation
  fakeTimers: {
    enableGlobally: false
  },
  
  // Unmocked module path patterns
  unmockedModulePathPatterns: ['node_modules/react/', 'node_modules/enzyme/'],
  
  // Use stderr
  useStderr: false,
  
  // Watch
  watch: false,
  
  // Watch all
  watchAll: false,
  
  // Custom globals
  // Note: testEnvironmentOptions moved up to replace deprecated testURL
  
  // Custom globals
  globals: {
    __DEV__: false,
    __TEST__: true,
    __PROD__: false
  }
};