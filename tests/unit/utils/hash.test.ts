import { describe, it, expect } from 'vitest';
import { hashPassword, comparePassword } from '../../../src/lib/utils/hash.util.js';

describe('Hash Utility', () => {
  it('should hash password correctly', async () => {
    const password = 'TestPassword123!';
    const hashed = await hashPassword(password);

    expect(hashed).toBeDefined();
    expect(hashed).not.toBe(password);
    expect(hashed.length).toBeGreaterThan(0);
  });

  it('should compare password correctly - valid password', async () => {
    const password = 'TestPassword123!';
    const hashed = await hashPassword(password);
    const isValid = await comparePassword(password, hashed);

    expect(isValid).toBe(true);
  });

  it('should compare password correctly - invalid password', async () => {
    const password = 'TestPassword123!';
    const wrongPassword = 'WrongPassword123!';
    const hashed = await hashPassword(password);
    const isValid = await comparePassword(wrongPassword, hashed);

    expect(isValid).toBe(false);
  });
});
