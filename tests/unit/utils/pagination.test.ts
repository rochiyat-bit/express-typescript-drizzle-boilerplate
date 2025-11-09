import { describe, it, expect } from 'vitest';
import {
  calculatePagination,
  getOffset,
  validatePagination,
} from '../../../src/lib/utils/pagination.util.js';

describe('Pagination Utility', () => {
  describe('calculatePagination', () => {
    it('should calculate pagination correctly', () => {
      const result = calculatePagination(1, 10, 100);

      expect(result).toEqual({
        page: 1,
        limit: 10,
        total: 100,
        totalPages: 10,
      });
    });

    it('should handle non-divisible totals', () => {
      const result = calculatePagination(2, 10, 95);

      expect(result).toEqual({
        page: 2,
        limit: 10,
        total: 95,
        totalPages: 10,
      });
    });
  });

  describe('getOffset', () => {
    it('should calculate offset for page 1', () => {
      const offset = getOffset(1, 10);
      expect(offset).toBe(0);
    });

    it('should calculate offset for page 2', () => {
      const offset = getOffset(2, 10);
      expect(offset).toBe(10);
    });

    it('should calculate offset for page 5', () => {
      const offset = getOffset(5, 20);
      expect(offset).toBe(80);
    });
  });

  describe('validatePagination', () => {
    it('should return valid pagination params', () => {
      const result = validatePagination(2, 20);

      expect(result).toEqual({
        page: 2,
        limit: 20,
      });
    });

    it('should correct negative page number', () => {
      const result = validatePagination(-1, 10);
      expect(result.page).toBe(1);
    });

    it('should correct page 0 to 1', () => {
      const result = validatePagination(0, 10);
      expect(result.page).toBe(1);
    });

    it('should limit max items per page', () => {
      const result = validatePagination(1, 200);
      expect(result.limit).toBe(100);
    });

    it('should correct negative limit', () => {
      const result = validatePagination(1, -10);
      expect(result.limit).toBe(1);
    });
  });
});
