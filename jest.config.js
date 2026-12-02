module.exports = {

  // Specify the environment
  testEnvironment: 'node',

  // Define the pattern for backend test files
  testMatch: [
    '**/test/**/*.test.js',
    '**/tests/**/*.test.js'
  ],

  // Enable code coverage
  collectCoverage: true,

  // Specify files to include in coverage
  collectCoverageFrom: [
    'utils/**/*.js',
    'index.js'
  ],

  // Directory for coverage reports
  coverageDirectory: 'coverage/backend',

  // Coverage report formats
  coverageReporters: ['text', 'html'],

  // Minimum coverage thresholds
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }

};
