import Decimal from 'decimal.js';
import type { Currency, ExchangeRate } from '../types/exchange';

export function estimateConversion(
  amount: string,
  from: Currency,
  rate: ExchangeRate | null,
): Decimal | null {
  if (!rate || !/^\d+(\.\d{1,2})?$/.test(amount)) return null;

  const sourceAmount = new Decimal(amount);
  if (!sourceAmount.isFinite() || !sourceAmount.gt(0) || sourceAmount.gt('9999999.99')) {
    return null;
  }

  const appliedRate = new Decimal(from === 'USD' ? rate.venta : rate.compra);
  if (!appliedRate.isFinite() || !appliedRate.gt(0)) return null;

  return (
    from === 'USD' ? sourceAmount.mul(appliedRate) : sourceAmount.div(appliedRate)
  ).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

export function formatMoney(value: number | string, currency: Currency): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatRate(value: number | string): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '—';
  return new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 4,
  }).format(amount);
}

export function formatLimaDate(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '—';
  return new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Lima',
  }).format(date);
}

export function todayInLima(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'America/Lima',
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
