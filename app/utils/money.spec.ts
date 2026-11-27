import { describe, expect, it } from 'vitest';
import type { ExchangeRate } from '../types/exchange';
import { estimateConversion, formatRate, todayInLima } from './money';

const rate: ExchangeRate = {
  id: 'rate-1',
  compra: '3.733',
  venta: '3.739',
  origen: 'SUNAT',
  moneda: 'USD',
  fecha: '2026-11-26',
  fetchedAt: '2026-11-26T15:00:00.000Z',
};

describe('exchange estimate', () => {
  it('uses the sale rate for USD to PEN', () => {
    expect(estimateConversion('100', 'USD', rate)?.toString()).toBe('373.9');
  });

  it('uses the purchase rate and half-up rounding for PEN to USD', () => {
    expect(estimateConversion('100', 'PEN', rate)?.toString()).toBe('26.79');
  });

  it('rejects invalid, non-positive, or out-of-range amounts', () => {
    expect(estimateConversion('0', 'USD', rate)).toBeNull();
    expect(estimateConversion('-10', 'USD', rate)).toBeNull();
    expect(estimateConversion('100.001', 'USD', rate)).toBeNull();
    expect(estimateConversion('10000000', 'USD', rate)).toBeNull();
    expect(estimateConversion('abc', 'USD', rate)).toBeNull();
  });

  it('does not estimate without a valid rate', () => {
    expect(estimateConversion('100', 'USD', null)).toBeNull();
    expect(estimateConversion('100', 'USD', { ...rate, venta: '0' })).toBeNull();
  });
});

describe('exchange display helpers', () => {
  it('formats rate to three or four decimal places', () => {
    expect(formatRate('3.739')).toBe('3.739');
  });

  it('returns a Peru calendar date for date inputs', () => {
    expect(todayInLima()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
