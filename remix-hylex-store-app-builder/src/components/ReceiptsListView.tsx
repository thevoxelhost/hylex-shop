import { ArrowLeft, ChevronRight, CreditCard, ReceiptText, Trash2 } from 'lucide-react';
import type { PaymentReceipt } from '../types/store';
import { GatewayIcon } from './GatewayIcon';

interface ReceiptsListViewProps {
  receipts: PaymentReceipt[];
  onSelectReceipt: (receipt: PaymentReceipt) => void;
  onDeleteReceipt: (id: string) => void;
  onOpenGateway: () => void;
  onBackToStore: () => void;
}

export function ReceiptsListView({
  receipts,
  onSelectReceipt,
  onDeleteReceipt,
  onOpenGateway,
  onBackToStore,
}: ReceiptsListViewProps) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-8 pb-16 sm:px-6 sm:py-10">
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
            Receipts
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Payment confirmations saved locally on this device.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenGateway}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#E4E4E7]"
        >
          <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Payment</span>
        </button>
      </div>

      {receipts.length === 0 ? (
        <div className="rounded-2xl border border-[#2A2A2A] bg-[#181818] px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#242424] text-[#A1A1AA]">
            <ReceiptText className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-white">No receipts yet</h2>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Completed payments through bKash, Nagad, Binance Pay, USDT, LTC, or SOL will appear
            here.
          </p>
          <button
            type="button"
            onClick={onOpenGateway}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#121212] hover:bg-[#E4E4E7]"
          >
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            <span>Open Payment Gateway</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#2A2A2A] overflow-hidden rounded-2xl border border-[#2A2A2A] bg-[#181818]">
          {receipts.map((receipt) => {
            const dateStr = new Date(receipt.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            return (
              <div
                key={receipt.id}
                className="flex items-center justify-between gap-2 px-4 py-3.5 transition-colors hover:bg-[#202022] sm:px-5"
              >
                <button
                  type="button"
                  onClick={() => onSelectReceipt(receipt)}
                  className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
                >
                  <GatewayIcon id={receipt.payment.gatewayId} className="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {receipt.orderLabel}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-[#A1A1AA]">
                      {receipt.id} · {dateStr} · {receipt.payment.gatewayName}
                      {receipt.payment.network ? ` ${receipt.payment.network}` : ''} · Ref:{' '}
                      {receipt.payment.referenceId}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-white tabular-nums">
                      {receipt.payment.amountFormatted}
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#71717A]" aria-hidden="true" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteReceipt(receipt.id)}
                  aria-label={`Delete receipt ${receipt.id}`}
                  className="ml-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#71717A] transition-colors hover:bg-[#2C2C30] hover:text-[#F87171]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
