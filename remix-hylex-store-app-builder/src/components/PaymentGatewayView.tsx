import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, Copy, Lock, ShieldCheck } from 'lucide-react';
import {
  PAYMENT_GATEWAYS,
  QUICK_AMOUNT_PRESETS_BDT,
  QUICK_AMOUNT_PRESETS_USD,
} from '../data/catalog';
import {
  buildGatewayQrPayload,
  computeGatewayAmount,
  convertInputAmountToUsd,
  formatCountdown,
  formatMoney,
  validateGatewayPaymentForm,
  type GatewayValidationErrors,
} from '../utils/storeLogic';
import type {
  CurrencyCode,
  PayerDetails,
  PaymentGatewayId,
  PaymentReceipt,
  UsdtNetwork,
} from '../types/store';
import { GatewayIcon } from './GatewayIcon';
import { QrCodeMatrix } from './QrCodeMatrix';

interface PaymentGatewayViewProps {
  currency: CurrencyCode;
  initialAmount?: string;
  initialOrderLabel?: string;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onBackToStore: () => void;
  onSubmitPayment: (payload: {
    orderLabel: string;
    inputAmount: number;
    inputCurrency: CurrencyCode;
    amountUsd: number;
    gatewayId: PaymentGatewayId;
    network?: string;
    amountFormatted: string;
    amountRaw: number;
    settlementCurrency: string;
    merchantAddress: string;
    referenceId: string;
    payer: { fullName: string; contact: string; note?: string };
  }) => PaymentReceipt;
}

export function PaymentGatewayView({
  currency,
  initialAmount = '',
  initialOrderLabel = '',
  onChangeCurrency,
  onBackToStore,
  onSubmitPayment,
}: PaymentGatewayViewProps) {
  const [selectedGatewayId, setSelectedGatewayId] = useState<PaymentGatewayId>('bkash');
  const [selectedUsdtNetwork, setSelectedUsdtNetwork] = useState<UsdtNetwork>('TRC20');
  const [amountText, setAmountText] = useState(initialAmount);
  const [payer, setPayer] = useState<PayerDetails>({
    orderLabel: initialOrderLabel,
    fullName: '',
    contact: '',
    note: '',
  });
  const [referenceId, setReferenceId] = useState('');
  const [errors, setErrors] = useState<GatewayValidationErrors>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(900);

  useEffect(() => {
    setSecondsLeft(900);
    setReferenceId('');
    setErrors((prev) => ({ ...prev, referenceId: undefined }));
  }, [selectedGatewayId, selectedUsdtNetwork]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const numericAmount = Number(amountText.trim());
  const validAmount = Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 0;
  const amountUsd = convertInputAmountToUsd(validAmount, currency);

  const activeGateway =
    PAYMENT_GATEWAYS.find((g) => g.id === selectedGatewayId) ?? PAYMENT_GATEWAYS[0];
  const activeNetworkObj = activeGateway.networks?.find((n) => n.id === selectedUsdtNetwork);
  const merchantAddress = activeNetworkObj?.address ?? activeGateway.merchantAddress;
  const converted = computeGatewayAmount(amountUsd, activeGateway);

  const mobileWallets = PAYMENT_GATEWAYS.filter((g) => g.group === 'mobile_wallet');
  const cryptoGateways = PAYMENT_GATEWAYS.filter((g) => g.group === 'crypto');
  const presets = currency === 'BDT' ? QUICK_AMOUNT_PRESETS_BDT : QUICK_AMOUNT_PRESETS_USD;

  const qrPayload = useMemo(
    () =>
      buildGatewayQrPayload(
        activeGateway.id,
        merchantAddress,
        converted.raw > 0 ? converted.raw : 0,
        selectedUsdtNetwork
      ),
    [activeGateway.id, merchantAddress, converted.raw, selectedUsdtNetwork]
  );

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateGatewayPaymentForm(
      amountText,
      currency,
      payer,
      referenceId,
      activeGateway
    );
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    onSubmitPayment({
      orderLabel: payer.orderLabel.trim(),
      inputAmount: validAmount,
      inputCurrency: currency,
      amountUsd,
      gatewayId: activeGateway.id,
      network: activeNetworkObj?.id,
      amountFormatted: converted.formatted,
      amountRaw: converted.raw,
      settlementCurrency: activeGateway.settlementCurrency,
      merchantAddress,
      referenceId: referenceId.trim(),
      payer: {
        fullName: payer.fullName.trim(),
        contact: payer.contact.trim(),
        note: payer.note.trim() || undefined,
      },
    });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-6 pb-16 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to hylex.shop</span>
          </button>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Payment Gateway
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Pay for any order from hylex.shop using bKash, Nagad, Binance Pay, USDT, LTC, or SOL.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#2A2A2A] bg-[#1A1A1A] px-3.5 py-2 text-xs text-[#A1A1AA]">
          <Clock className="h-3.5 w-3.5 text-white" aria-hidden="true" />
          <span>Rate lock</span>
          <span className="font-mono font-semibold text-white tabular-nums">
            {formatCountdown(secondsLeft)}
          </span>
        </div>
      </div>

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-[#2E2E32] bg-[#1A1A1E] px-4 py-3 text-xs text-[#D4D4D8]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
        <p>
          <strong>Sandbox Gateway:</strong> Merchant numbers, Pay IDs, and wallet addresses shown
          here are placeholders. Submitting a transaction reference saves a verified local receipt
          without transferring real funds.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Step 1: Order & Amount */}
          <div className="rounded-2xl border border-[#2A2A2A] bg-[#181818] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-white">
                1. Order &amp; Amount
              </h2>

              <div
                role="group"
                aria-label="Payment input currency"
                className="inline-flex rounded-lg border border-[#2A2A2A] bg-[#121212] p-0.5"
              >
                {(['BDT', 'USD'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      onChangeCurrency(code);
                      if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                    }}
                    aria-pressed={currency === code}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                      currency === code
                        ? 'bg-white text-[#121212]'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {code === 'BDT' ? 'BDT (৳)' : 'USD ($)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="gateway-order-label"
                  className="block text-xs font-medium text-[#E4E4E7]"
                >
                  Product Name or Order # *
                </label>
                <input
                  id="gateway-order-label"
                  type="text"
                  value={payer.orderLabel}
                  onChange={(e) => {
                    setPayer((prev) => ({ ...prev, orderLabel: e.target.value }));
                    if (errors.orderLabel) {
                      setErrors((prev) => ({ ...prev, orderLabel: undefined }));
                    }
                  }}
                  placeholder="e.g. Minecraft Java & Bedrock"
                  className={`mt-1.5 h-11 w-full rounded-xl border bg-[#121212] px-3.5 text-sm text-white placeholder:text-[#71717A] ${
                    errors.orderLabel ? 'border-[#EF4444]' : 'border-[#2E2E2E]'
                  }`}
                />
                {errors.orderLabel && (
                  <p className="mt-1 text-xs text-[#F87171]">{errors.orderLabel}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="gateway-amount-input"
                  className="block text-xs font-medium text-[#E4E4E7]"
                >
                  Amount ({currency === 'BDT' ? '৳' : '$'}) *
                </label>
                <input
                  id="gateway-amount-input"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={amountText}
                  onChange={(e) => {
                    setAmountText(e.target.value);
                    if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                  }}
                  placeholder={currency === 'BDT' ? 'e.g. 999' : 'e.g. 10'}
                  className={`mt-1.5 h-11 w-full rounded-xl border bg-[#121212] px-3.5 font-mono text-sm text-white placeholder:font-sans placeholder:text-[#71717A] tabular-nums ${
                    errors.amount ? 'border-[#EF4444]' : 'border-[#2E2E2E]'
                  }`}
                />
                {errors.amount && <p className="mt-1 text-xs text-[#F87171]">{errors.amount}</p>}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-[#71717A]">Quick fill:</span>
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setAmountText(String(val));
                    if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                  }}
                  className="rounded-lg border border-[#2A2A2A] bg-[#121212] px-2.5 py-1 text-xs font-medium text-[#D4D4D8] transition-colors hover:border-[#52525B] hover:text-white tabular-nums"
                >
                  {currency === 'BDT' ? `৳${val.toLocaleString('en-US')}` : `$${val}`}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Select Payment Gateway */}
          <div className="rounded-2xl border border-[#2A2A2A] bg-[#181818] p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              2. Choose Payment Gateway
            </h2>

            <div className="mt-4 space-y-5">
              <div>
                <p className="mb-2.5 text-xs font-medium text-[#A1A1AA]">
                  Bangladesh Mobile Wallets (BDT)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {mobileWallets.map((gw) => {
                    const active = gw.id === activeGateway.id;
                    const amt = computeGatewayAmount(amountUsd, gw);
                    return (
                      <button
                        key={gw.id}
                        type="button"
                        onClick={() => setSelectedGatewayId(gw.id)}
                        aria-pressed={active}
                        className={`flex min-h-[66px] items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-white bg-[#232326]'
                            : 'border-[#2A2A2A] bg-[#121212] hover:border-[#52525B]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <GatewayIcon id={gw.id} />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white">{gw.name}</p>
                            <p className="truncate text-xs text-[#A1A1AA]">{gw.subtitle}</p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-semibold text-white tabular-nums">
                          {validAmount > 0 ? amt.formatted : '—'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-medium text-[#A1A1AA]">
                  Binance Pay &amp; Crypto
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {cryptoGateways.map((gw) => {
                    const active = gw.id === activeGateway.id;
                    const amt = computeGatewayAmount(amountUsd, gw);
                    return (
                      <button
                        key={gw.id}
                        type="button"
                        onClick={() => setSelectedGatewayId(gw.id)}
                        aria-pressed={active}
                        className={`flex min-h-[66px] items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-white bg-[#232326]'
                            : 'border-[#2A2A2A] bg-[#121212] hover:border-[#52525B]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <GatewayIcon id={gw.id} />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white">{gw.name}</p>
                            <p className="truncate text-xs text-[#A1A1AA]">{gw.subtitle}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-semibold text-white tabular-nums">
                          {validAmount > 0 ? amt.formatted : '—'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {activeGateway.networks && (
              <div className="mt-5 border-t border-[#2A2A2A] pt-4">
                <p className="mb-2 text-xs font-medium text-[#E4E4E7]">Select USDT Network</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {activeGateway.networks.map((net) => {
                    const selected = net.id === selectedUsdtNetwork;
                    return (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => setSelectedUsdtNetwork(net.id)}
                        aria-pressed={selected}
                        className={`min-h-[48px] rounded-xl border px-3 py-2 text-left transition-colors ${
                          selected
                            ? 'border-white bg-white text-[#121212]'
                            : 'border-[#2A2A2A] bg-[#121212] text-white hover:border-[#52525B]'
                        }`}
                      >
                        <p className="text-xs font-semibold">{net.label}</p>
                        <p
                          className={`text-[11px] ${
                            selected ? 'text-[#52525B]' : 'text-[#A1A1AA]'
                          }`}
                        >
                          {net.feeNote}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Step 3: Payer & Reference Verification */}
          <div className="rounded-2xl border border-[#2A2A2A] bg-[#181818] p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold text-white">
              3. Verify Payment &amp; Contact
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="payment-ref-input"
                  className="block text-xs font-medium text-[#E4E4E7]"
                >
                  {activeGateway.referenceLabel} *
                </label>
                <input
                  id="payment-ref-input"
                  type="text"
                  value={referenceId}
                  onChange={(e) => {
                    setReferenceId(e.target.value);
                    if (errors.referenceId) {
                      setErrors((prev) => ({ ...prev, referenceId: undefined }));
                    }
                  }}
                  placeholder={activeGateway.referencePlaceholder}
                  className={`mt-1.5 h-11 w-full rounded-xl border bg-[#121212] px-3.5 font-mono text-sm text-white placeholder:font-sans placeholder:text-[#71717A] ${
                    errors.referenceId ? 'border-[#EF4444]' : 'border-[#2E2E2E]'
                  }`}
                />
                {errors.referenceId ? (
                  <p className="mt-1 text-xs text-[#F87171]">{errors.referenceId}</p>
                ) : (
                  <p className="mt-1 text-xs text-[#A1A1AA]">{activeGateway.referenceHint}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="payer-name-input"
                  className="block text-xs font-medium text-[#E4E4E7]"
                >
                  Full Name *
                </label>
                <input
                  id="payer-name-input"
                  type="text"
                  value={payer.fullName}
                  onChange={(e) => {
                    setPayer((prev) => ({ ...prev, fullName: e.target.value }));
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                  placeholder="e.g. Arif Rahman"
                  className={`mt-1.5 h-11 w-full rounded-xl border bg-[#121212] px-3.5 text-sm text-white placeholder:text-[#71717A] ${
                    errors.fullName ? 'border-[#EF4444]' : 'border-[#2E2E2E]'
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#F87171]">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="payer-contact-input"
                  className="block text-xs font-medium text-[#E4E4E7]"
                >
                  Phone or Email *
                </label>
                <input
                  id="payer-contact-input"
                  type="text"
                  value={payer.contact}
                  onChange={(e) => {
                    setPayer((prev) => ({ ...prev, contact: e.target.value }));
                    if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
                  }}
                  placeholder="017XXXXXXXX or you@email.com"
                  className={`mt-1.5 h-11 w-full rounded-xl border bg-[#121212] px-3.5 text-sm text-white placeholder:text-[#71717A] ${
                    errors.contact ? 'border-[#EF4444]' : 'border-[#2E2E2E]'
                  }`}
                />
                {errors.contact && (
                  <p className="mt-1 text-xs text-[#F87171]">{errors.contact}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="payer-note-input"
                  className="block text-xs font-medium text-[#E4E4E7]"
                >
                  Player UID / Sender Note (optional)
                </label>
                <input
                  id="payer-note-input"
                  type="text"
                  value={payer.note}
                  onChange={(e) => setPayer((prev) => ({ ...prev, note: e.target.value }))}
                  placeholder="Optional game UID, server, or sender number"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#2E2E2E] bg-[#121212] px-3.5 text-sm text-white placeholder:text-[#71717A]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Payment Panel */}
        <div className="lg:col-span-5">
          <div className="space-y-5 rounded-2xl border border-[#2A2A2A] bg-[#181818] p-5 sm:p-6 lg:sticky lg:top-16">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <GatewayIcon id={activeGateway.id} className="h-10 w-10" />
                <div>
                  <h2 className="font-display text-base font-semibold text-white">
                    {activeGateway.name}
                    {activeNetworkObj ? ` (${activeNetworkObj.id})` : ''}
                  </h2>
                  <p className="text-xs text-[#A1A1AA]">{activeGateway.estimatedConfirmation}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#71717A]">Exact Due</p>
                <p
                  className={`text-base font-semibold text-white tabular-nums ${
                    activeGateway.settlementCurrency === 'BDT' ? 'font-display' : 'font-mono'
                  }`}
                >
                  {validAmount > 0 ? converted.formatted : '—'}
                </p>
              </div>
            </div>

            <div className="flex justify-center rounded-xl border border-[#2A2A2A] bg-[#121212] py-4">
              <QrCodeMatrix
                value={qrPayload}
                size={156}
                label={`${activeGateway.name} payment QR code`}
              />
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-[#A1A1AA]">{activeGateway.merchantLabel}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <code className="flex-1 truncate rounded-lg border border-[#2E2E2E] bg-[#121212] px-3 py-2 font-mono text-xs text-white">
                    {merchantAddress}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyValue('address', merchantAddress)}
                    aria-label="Copy payment address"
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#3A3A3A] bg-[#222222] px-3 text-xs font-medium text-white transition-colors hover:bg-[#2E2E2E]"
                  >
                    {copiedKey === 'address' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {validAmount > 0 && (
                <div>
                  <p className="text-xs font-medium text-[#A1A1AA]">
                    Exact Amount ({formatMoney(amountUsd, currency === 'BDT' ? 'USD' : 'BDT')} eq.)
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="flex-1 rounded-lg border border-[#2E2E2E] bg-[#121212] px-3 py-2 font-mono text-xs font-semibold text-white tabular-nums">
                      {converted.formatted}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue('amount', String(converted.raw))}
                      aria-label="Copy exact payment amount"
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#3A3A3A] bg-[#222222] px-3 text-xs font-medium text-white transition-colors hover:bg-[#2E2E2E]"
                    >
                      {copiedKey === 'amount' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <ol className="space-y-1.5 border-t border-[#2A2A2A] pt-4 text-xs leading-relaxed text-[#A1A1AA]">
              {activeGateway.instructions.map((step, i) => (
                <li key={step}>
                  <span className="font-semibold text-white tabular-nums">{i + 1}.</span> {step}
                </li>
              ))}
            </ol>

            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#121212] transition-colors hover:bg-[#E4E4E7]"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>
                Verify &amp; Submit Payment
                {validAmount > 0 ? ` · ${converted.formatted}` : ''}
              </span>
            </button>

            <p className="text-center text-[11px] text-[#71717A]">
              Receipts are saved locally on this device under Receipts.
            </p>
          </div>
        </div>
      </form>
    </section>
  );
}
