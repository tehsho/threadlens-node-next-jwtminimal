import { describe, expect, it } from 'vitest';
import { normalizeVector, parseLimit, parsePage } from './search.utils.js';

describe('search utils', () => {
  describe('normalizeVector', () => {
    it('returns undefined for empty input', () => {
      expect(normalizeVector()).toBeUndefined();
      expect(normalizeVector('')).toBeUndefined();
      expect(normalizeVector('   ')).toBeUndefined();
    });

    it('wraps comma-separated vector in brackets', () => {
      expect(normalizeVector('0.11,0.20,0.30,0.39'))
        .toBe('[0.11,0.20,0.30,0.39]');
    });

    it('keeps already bracketed vector unchanged', () => {
      expect(normalizeVector('[0.11,0.20,0.30,0.39]'))
        .toBe('[0.11,0.20,0.30,0.39]');
    });
  });

  describe('parseLimit', () => {
    it('uses fallback for invalid values', () => {
      expect(parseLimit(undefined, 10)).toBe(10);
      expect(parseLimit('abc', 10)).toBe(10);
      expect(parseLimit(0, 10)).toBe(10);
      expect(parseLimit(-5, 10)).toBe(10);
    });

    it('parses valid values', () => {
      expect(parseLimit('5', 10)).toBe(5);
      expect(parseLimit(20, 10)).toBe(20);
    });

    it('caps values at 100', () => {
      expect(parseLimit(500, 10)).toBe(100);
    });
  });

  describe('parsePage', () => {
    it('uses fallback for invalid values', () => {
      expect(parsePage(undefined, 1)).toBe(1);
      expect(parsePage('abc', 1)).toBe(1);
      expect(parsePage(0, 1)).toBe(1);
      expect(parsePage(-2, 1)).toBe(1);
    });

    it('parses valid page values', () => {
      expect(parsePage('1', 1)).toBe(1);
      expect(parsePage(3, 1)).toBe(3);
      expect(parsePage(4.8, 1)).toBe(4);
    });
  });
});