// Jest setup file for global test configuration
import 'jest';

// Mock console methods to reduce noise in test output
global.console = {
  ...console,
  // Comment out any of these if you want to see the logs during testing
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Set default environment variables for testing
process.env.NODE_ENV = 'test';
process.env.AWS_REGION = 'us-east-1';
process.env.ORIGINAL_BUCKET = 'test-original-bucket';
process.env.PROCESSED_BUCKET = 'test-processed-bucket';
process.env.METADATA_TABLE = 'test-metadata-table';

// Global test timeout
jest.setTimeout(10000);

// Global beforeEach setup
beforeEach(() => {
  jest.clearAllMocks();
});

// Global afterEach cleanup
afterEach(() => {
  jest.restoreAllMocks();
});
