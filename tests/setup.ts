import { beforeAll, afterAll } from 'vitest';
import * as dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: '.env.test' });

beforeAll(async () => {
  console.log('🧪 Setting up test environment...');
  // Add any global test setup here
});

afterAll(async () => {
  console.log('🧹 Cleaning up test environment...');
  // Add any global test cleanup here
});
