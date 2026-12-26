import { useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, Printer, ReceiptText } from 'lucide-react';
import { formatReceiptText } from '../utils/storeLogic';
import type { PaymentReceipt } from '../types/store';
import { GatewayIcon } from './GatewayIcon';

interface ReceiptViewProps {
  receipt: PaymentReceipt;
  onBackToStore: () => void;
  onViewReceipts: () => void;
}

export function ReceiptView({ receipt, onBackToStore, onViewReceipts }: ReceiptViewProps) {
  const [copied, setCopied] = useState(false);

  const placedAt = new Date(receipt.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const handleCopyReceipt = async () => {
    const text = formatReceiptText(receipt);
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
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-8 pb-16 sm:px-6 sm:py-12 print:max-w-none print:p-0">
      <div className="rounded-2xl border border-[#2A2A2A] bg-[#181818] p-6 sm:p-8 print:rounded-none print:border-0 print:bg-white print:text-black">
        <div className="flex flex-col items-start gap-4 border-b border-[#2A2A2A] pb-6 sm:flex-row sm:items-center sm:justify-between print:border-black/20">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[#4ADE80] print:text-emerald-700" aria-hidden="true" />
            <div>
              <h1 className="font-display text-2xl font-semibold tracking-tight text-white print:text-black">
                Payment Submitted
              </h1>
              <p className="mt-1 text-sm text-[#A1A1AA] print:text-neutral-600">
                <span className="font-mono font-medium text-white print:text-black">{receipt.id}</span> · {placedAt}
              </p>
            </div>
          </div>

          <span className="text-xs font-medium text-[#4ADE80] print:text-emerald-700">{receipt.status}</span>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#A1A1AA] print:text-neutral-600">Gateway &amp; Reference</p>
            <div className="flex items-center gap-3">
              <GatewayIcon id={receipt.payment.gatewayId} className="h-9 w-9" />
              <div>
                <p className="text-sm font-semibold text-white print:text-black">
                  {receipt.payment.gatewayName}
                  {receipt.payment.network ? ` (${receipt.payment.network})` : ''}
                </p>
                <p className="font-mono text-xs text-[#D4D4D8] tabular-nums print:text-neutral-700">
                  {receipt.payment.amountFormatted}
                </p>
              </div>
            </div>
            <p className="pt-1 text-xs text-[#A1A1AA] print:text-neutral-600">
              Ref ID:{' '}
              <span className="break-all font-mono text-white print:text-black">{receipt.payment.referenceId}</span>
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-[#A1A1AA] print:text-neutral-600">Payer Details</p>
            <p className="text-sm font-semibold text-white print:text-black">{receipt.payer.fullName}</p>
            <p className="text-xs text-[#D4D4D8] print:text-neutral-700">{receipt.payer.contact}</p>
            {receipt.payer.note && (
              <p className="text-xs text-[#A1A1AA] print:text-neutral-600">Note / UID: {receipt.payer.note}</p>
            )}
          </div>
        </div>

        <dl className="mt-6 space-y-2.5 border-t border-[#2A2A2A] pt-5 text-sm print:border-black/20">
          <div className="flex justify-between gap-4">
            <dt className="text-[#A1A1AA] print:text-neutral-600">Order / Product</dt>
            <dd className="text-right font-medium text-white print:text-black">{receipt.orderLabel}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#A1A1AA] print:text-neutral-600">Entered Amount</dt>
            <dd className="font-mono text-white tabular-nums print:text-black">
              {receipt.inputCurrency === 'BDT'
                ? `৳${Math.round(receipt.inputAmount).toLocaleString('en-US')}`
                : `$${receipt.inputAmount.toFixed(2)}`}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[#2A2A2A] pt-3 text-base font-semibold print:border-black/20">
            <dt className="text-white print:text-black">Paid ({receipt.payment.gatewayName})</dt>
            <dd className="font-mono text-white tabular-nums print:text-black">{receipt.payment.amountFormatted}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handleCopyReceipt}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#3A3A3A] bg-[#222222] px-4 text-xs font-medium text-white transition-colors hover:bg-[#2E2E2E]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                <span>Receipt Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Receipt</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#3A3A3A] bg-[#222222] px-4 text-xs font-medium text-white transition-colors hover:bg-[#2E2E2E]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / PDF</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-3 border-t border-[#2A2A2A] pt-5 print:hidden">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#121212] transition-colors hover:bg-[#E4E4E7]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Store</span>
          </button>
          <button
            type="button"
            onClick={onViewReceipts}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#3A3A3A] bg-[#121212] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#222222]"
          >
            <ReceiptText className="h-4 w-4" aria-hidden="true" />
            <span>All Receipts</span>
          </button>
        </div>
      </div>
    </section>
  );
}
