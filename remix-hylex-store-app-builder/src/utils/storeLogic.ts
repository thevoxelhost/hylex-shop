import { BDT_PER_USD, CRYPTO_RATES_PER_USD } from '../data/catalog';
import type {
  CurrencyCode,
  GatewayConfig,
  PayerDetails,
  PaymentGatewayId,
  PaymentReceipt,
  UsdtNetwork,
} from '../types/store';

export function convertInputAmountToUsd(amount: number, currency: CurrencyCode): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return currency === 'BDT' ? amount / BDT_PER_USD : amount;
}

export function formatMoney(amountUsd: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amountUsd) && amountUsd > 0 ? amountUsd : 0;
  if (currency === 'BDT') {
    const bdt = Math.round(safe * BDT_PER_USD);
    return `৳${bdt.toLocaleString('en-US')}`;
  }
  const hasCents = Math.abs(safe - Math.round(safe)) > 0.004;
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function computeGatewayAmount(
  totalUsd: number,
  gateway: Pick<GatewayConfig, 'settlementCurrency'>
): { raw: number; formatted: string; unit: string } {
  const safeUsd = Number.isFinite(totalUsd) && totalUsd > 0 ? totalUsd : 0;
  switch (gateway.settlementCurrency) {
    case 'BDT': {
      const bdt = Math.round(safeUsd * BDT_PER_USD);
      return {
        raw: bdt,
        formatted: `৳${bdt.toLocaleString('en-US')}`,
        unit: 'BDT',
      };
    }
    case 'USDT': {
      const usdt = Math.round(safeUsd * CRYPTO_RATES_PER_USD.USDT * 100 + 1e-9) / 100;
      return {
        raw: usdt,
        formatted: `${usdt.toFixed(2)} USDT`,
        unit: 'USDT',
      };
    }
    case 'LTC': {
      const ltc = Number((safeUsd * CRYPTO_RATES_PER_USD.LTC).toFixed(4));
      return {
        raw: ltc,
        formatted: `${ltc.toFixed(4)} LTC`,
        unit: 'LTC',
      };
    }
    case 'SOL': {
      const sol = Number((safeUsd * CRYPTO_RATES_PER_USD.SOL).toFixed(4));
      return {
        raw: sol,
        formatted: `${sol.toFixed(4)} SOL`,
        unit: 'SOL',
      };
    }
  }
}

export function buildGatewayQrPayload(
  gatewayId: PaymentGatewayId,
  merchantAddress: string,
  amountRaw: number,
  network?: UsdtNetwork
): string {
  if (gatewayId === 'bkash') {
    return `bkash://payment?receiver=${merchantAddress}&amount=${amountRaw}`;
  }
  if (gatewayId === 'nagad') {
    return `nagad://pay?merchant=${merchantAddress}&amount=${amountRaw}`;
  }
  if (gatewayId === 'binance_pay') {
    return `binancepay://id/${merchantAddress}?amount=${amountRaw}&currency=USDT`;
  }
  if (gatewayId === 'usdt') {
    return `usdt:${merchantAddress}?network=${network ?? 'TRC20'}&amount=${amountRaw}`;
  }
  if (gatewayId === 'ltc') {
    return `litecoin:${merchantAddress}?amount=${amountRaw}`;
  }
  return `solana:${merchantAddress}?amount=${amountRaw}`;
}

export interface GatewayValidationErrors {
  amount?: string;
  orderLabel?: string;
  fullName?: string;
  contact?: string;
  referenceId?: string;
}

export function validateGatewayPaymentForm(
  amountText: string,
  currency: CurrencyCode,
  payer: PayerDetails,
  referenceId: string,
  gateway: Pick<GatewayConfig, 'name' | 'referenceLabel' | 'minRefLength'>
): GatewayValidationErrors {
  const errors: GatewayValidationErrors = {};
  const numeric = Number(amountText.trim());
  const minAmount = currency === 'BDT' ? 10 : 0.5;
  if (!Number.isFinite(numeric) || numeric < minAmount) {
    errors.amount =
      currency === 'BDT'
        ? 'Enter an amount of at least ৳10.'
        : 'Enter an amount of at least $0.50.';
  }

  if (payer.orderLabel.trim().length < 2) {
    errors.orderLabel = 'Enter the product name or hylex.shop order number.';
  }

  if (payer.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name.';
  }

  const contact = payer.contact.trim();
  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const looksLikePhone = /^\+?[\d\s-]{8,16}$/.test(contact);
  if (!looksLikeEmail && !looksLikePhone) {
    errors.contact = 'Enter a valid email address or mobile number.';
  }

  const cleanRef = referenceId.trim();
  if (cleanRef.length < gateway.minRefLength) {
    errors.referenceId = `${gateway.referenceLabel} must be at least ${gateway.minRefLength} characters for ${gateway.name}.`;
  }

  return errors;
}

export function generateOrderId(existingCount = 0, now = new Date()): string {
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const seq = String(1041 + existingCount).padStart(4, '0');
  return `HX-${yy}${mm}${dd}-${seq}`;
}

export function formatCountdown(secondsLeft: number): string {
  const safe = Math.max(0, Math.floor(secondsLeft));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatReceiptText(receipt: PaymentReceipt): string {
  const lines = [
    `HYLEX STORE — Payment Receipt`,
    `Receipt ID: ${receipt.id}`,
    `Status: ${receipt.status}`,
    `Order / Item: ${receipt.orderLabel}`,
    `Amount: ${receipt.payment.amountFormatted} (${receipt.inputCurrency === 'BDT' ? `৳${Math.round(receipt.inputAmount).toLocaleString('en-US')}` : `$${receipt.inputAmount.toFixed(2)}`})`,
    `Gateway: ${receipt.payment.gatewayName}${receipt.payment.network ? ` (${receipt.payment.network})` : ''}`,
    `Merchant Account: ${receipt.payment.merchantAddress}`,
    `Reference / TrxID: ${receipt.payment.referenceId}`,
    `Payer: ${receipt.payer.fullName} (${receipt.payer.contact})`,
  ];
  if (receipt.payer.note) {
    lines.push(`Note / UID: ${receipt.payer.note}`);
  }
  lines.push(`Date: ${new Date(receipt.createdAt).toLocaleString('en-US')}`);
  return lines.join('\n');
}
