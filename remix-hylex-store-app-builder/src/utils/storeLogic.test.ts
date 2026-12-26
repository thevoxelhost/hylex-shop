import test from 'node:test';
import assert from 'node:assert/strict';
import { PAYMENT_GATEWAYS } from '../data/catalog';
import {
  buildGatewayQrPayload,
  computeGatewayAmount,
  convertInputAmountToUsd,
  formatCountdown,
  formatMoney,
  formatReceiptText,
  generateOrderId,
  validateGatewayPaymentForm,
} from './storeLogic';

test('convertInputAmountToUsd converts BDT and USD accurately', () => {
  assert.equal(convertInputAmountToUsd(1200, 'BDT'), 10);
  assert.equal(convertInputAmountToUsd(25, 'USD'), 25);
  assert.equal(convertInputAmountToUsd(-5, 'BDT'), 0);
  assert.equal(convertInputAmountToUsd(Number.NaN, 'USD'), 0);
});

test('formatMoney formats USD and BDT accurately', () => {
  assert.equal(formatMoney(100, 'USD'), '$100');
  assert.equal(formatMoney(100.5, 'USD'), '$100.50');
  assert.equal(formatMoney(100, 'BDT'), '৳12,000');
});

test('computeGatewayAmount supports all 6 payment gateway currencies', () => {
  const bkash = PAYMENT_GATEWAYS.find((g) => g.id === 'bkash')!;
  const nagad = PAYMENT_GATEWAYS.find((g) => g.id === 'nagad')!;
  const binance = PAYMENT_GATEWAYS.find((g) => g.id === 'binance_pay')!;
  const usdt = PAYMENT_GATEWAYS.find((g) => g.id === 'usdt')!;
  const ltc = PAYMENT_GATEWAYS.find((g) => g.id === 'ltc')!;
  const sol = PAYMENT_GATEWAYS.find((g) => g.id === 'sol')!;

  assert.equal(computeGatewayAmount(100, bkash).formatted, '৳12,000');
  assert.equal(computeGatewayAmount(100, nagad).formatted, '৳12,000');
  assert.equal(computeGatewayAmount(100, binance).formatted, '100.00 USDT');
  assert.equal(computeGatewayAmount(100, usdt).formatted, '100.00 USDT');
  assert.equal(computeGatewayAmount(999 / 120, usdt).formatted, '8.33 USDT');
  assert.ok(computeGatewayAmount(100, ltc).raw > 1);
  assert.ok(computeGatewayAmount(100, sol).raw > 0.5);
});

test('buildGatewayQrPayload generates valid deep links per gateway', () => {
  assert.equal(
    buildGatewayQrPayload('bkash', '01700-482910', 999),
    'bkash://payment?receiver=01700-482910&amount=999'
  );
  assert.equal(
    buildGatewayQrPayload('usdt', '0x123', 10, 'BEP20'),
    'usdt:0x123?network=BEP20&amount=10'
  );
  assert.equal(buildGatewayQrPayload('sol', 'HyL3x', 0.25), 'solana:HyL3x?amount=0.25');
});

test('validateGatewayPaymentForm rejects invalid inputs and accepts complete entries', () => {
  const bkash = PAYMENT_GATEWAYS.find((g) => g.id === 'bkash')!;
  const bad = validateGatewayPaymentForm(
    '5',
    'BDT',
    { orderLabel: 'x', fullName: 'A', contact: 'nope', note: '' },
    '123',
    bkash
  );
  assert.ok(bad.amount);
  assert.ok(bad.orderLabel);
  assert.ok(bad.fullName);
  assert.ok(bad.contact);
  assert.ok(bad.referenceId);

  const ok = validateGatewayPaymentForm(
    '999',
    'BDT',
    {
      orderLabel: 'Minecraft Java & Bedrock',
      fullName: 'Arif Rahman',
      contact: '01712345678',
      note: 'UID 882910',
    },
    'BL729XQ4M1',
    bkash
  );
  assert.deepEqual(ok, {});
});

test('generateOrderId, formatCountdown, and formatReceiptText are deterministic', () => {
  const id = generateOrderId(2, new Date('2026-12-25T10:00:00Z'));
  assert.equal(id, 'HX-261225-1043');
  assert.equal(formatCountdown(905), '15:05');
  assert.equal(formatCountdown(-4), '00:00');

  const text = formatReceiptText({
    id,
    createdAt: '2026-12-25T10:00:00Z',
    status: 'Verified (Sandbox)',
    orderLabel: 'Minecraft Java & Bedrock',
    inputAmount: 999,
    inputCurrency: 'BDT',
    amountUsd: 999 / 120,
    payment: {
      gatewayId: 'bkash',
      gatewayName: 'bKash',
      amountFormatted: '৳999',
      amountRaw: 999,
      settlementCurrency: 'BDT',
      merchantAddress: '01700-482910',
      referenceId: 'BL729XQ4M1',
    },
    payer: {
      fullName: 'Arif Rahman',
      contact: '01712345678',
    },
  });
  assert.ok(text.includes('HX-261225-1043'));
  assert.ok(text.includes('BL729XQ4M1'));
  assert.ok(text.includes('Minecraft Java & Bedrock'));
});
