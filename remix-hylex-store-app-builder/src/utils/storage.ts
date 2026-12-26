import type { CurrencyCode, PaymentReceipt } from '../types/store';

const KEYS = {
  receipts: 'hylex_gateway_receipts_v1',
  currency: 'hylex_gateway_currency_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export function loadReceipts(): PaymentReceipt[] {
  const parsed = readJson<unknown>(KEYS.receipts, []);
  return Array.isArray(parsed) ? (parsed as PaymentReceipt[]) : [];
}

export function saveReceipts(receipts: PaymentReceipt[]): void {
  writeJson(KEYS.receipts, receipts);
}

export function loadCurrency(): CurrencyCode {
  const val = readJson<string>(KEYS.currency, 'BDT');
  return val === 'USD' ? 'USD' : 'BDT';
}

export function saveCurrency(currency: CurrencyCode): void {
  writeJson(KEYS.currency, currency);
}
