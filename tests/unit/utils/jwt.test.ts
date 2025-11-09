import { describe, it, expect } from 'vitest';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  JwtPayload,
} from '../../../src/lib/utils/jwt.util.js';

describe('JWT Utility', () => {
  const mockPayload: JwtPayload = {
    userId: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    role: 'USER',
  };

  it('should generate access token', () => {
    const token = generateAccessToken(mockPayload);
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });

  it('should generate refresh token', () => {
    const token = generateRefreshToken(mockPayload);
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });

  it('should verify access token correctly', () => {
    const token = generateAccessToken(mockPayload);
    const decoded = verifyAccessToken(token);

    expect(decoded.userId).toBe(mockPayload.userId);
    expect(decoded.email).toBe(mockPayload.email);
    expect(decoded.role).toBe(mockPayload.role);
  });

  it('should verify refresh token correctly', () => {
    const token = generateRefreshToken(mockPayload);
    const decoded = verifyRefreshToken(token);

    expect(decoded.userId).toBe(mockPayload.userId);
    expect(decoded.email).toBe(mockPayload.email);
    expect(decoded.role).toBe(mockPayload.role);
  });

  it('should throw error for invalid token', () => {
    expect(() => verifyAccessToken('invalid-token')).toThrow();
  });
});
