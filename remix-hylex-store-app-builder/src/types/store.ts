export type CurrencyCode = 'USD' | 'BDT';

export type PaymentGatewayId = 'bkash' | 'nagad' | 'binance_pay' | 'usdt' | 'ltc' | 'sol';

export type UsdtNetwork = 'TRC20' | 'BEP20' | 'SOL';

export type AppView = 'store' | 'gateway' | 'receipt' | 'receipts';

export interface GatewayConfig {
  id: PaymentGatewayId;
  name: string;
  shortName: string;
  group: 'mobile_wallet' | 'crypto';
  subtitle: string;
  accentColor: string;
  settlementCurrency: 'BDT' | 'USDT' | 'LTC' | 'SOL';
  merchantLabel: string;
  merchantAddress: string;
  referenceLabel: string;
  referencePlaceholder: string;
  referenceHint: string;
  instructions: string[];
  minRefLength: number;
  estimatedConfirmation: string;
  networks?: {
    id: UsdtNetwork;
    label: string;
    address: string;
    feeNote: string;
  }[];
}

export interface PayerDetails {
  orderLabel: string;
  fullName: string;
  contact: string;
  note: string;
}

export interface PaymentReceipt {
  id: string;
  createdAt: string;
  status: 'Verified (Sandbox)' | 'Pending Verification';
  orderLabel: string;
  inputAmount: number;
  inputCurrency: CurrencyCode;
  amountUsd: number;
  payment: {
    gatewayId: PaymentGatewayId;
    gatewayName: string;
    network?: string;
    amountFormatted: string;
    amountRaw: number;
    settlementCurrency: string;
    merchantAddress: string;
    referenceId: string;
  };
  payer: {
    fullName: string;
    contact: string;
    note?: string;
  };
}
