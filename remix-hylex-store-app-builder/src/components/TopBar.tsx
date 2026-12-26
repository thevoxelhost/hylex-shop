import { CreditCard, ExternalLink, ReceiptText, RotateCw, Smartphone, WifiOff } from 'lucide-react';
import { HYLEX_SHOP_URL } from '../data/catalog';
import type { AppView } from '../types/store';

interface TopBarProps {
  activeView: AppView;
  receiptCount: number;
  isOnline: boolean;
  onNavigate: (view: AppView) => void;
  onReloadStore: () => void;
  onOpenApkModal: () => void;
}

export function TopBar({
  activeView,
  receiptCount,
  isOnline,
  onNavigate,
  onReloadStore,
  onOpenApkModal,
}: TopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 h-12 border-b border-[#262626] bg-[#121212] text-white print:hidden">
        <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('store')}
              className="flex items-center gap-2 rounded-lg px-1.5 py-1 font-display text-sm font-bold tracking-tight text-white transition-colors hover:bg-[#1F1F1F] whitespace-nowrap shrink-0"
              aria-label="Open Hylex Shop storefront"
            >
              <img
                src="/icon.svg"
                alt=""
                className="h-6 w-6 rounded-md border border-[#303030] object-cover"
              />
              <span>HYLEX</span>
            </button>

            <span className="hidden text-xs text-[#71717A] sm:inline whitespace-nowrap">
              hylex.shop
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {activeView === 'store' && (
              <>
                <button
                  type="button"
                  onClick={onReloadStore}
                  aria-label="Reload hylex.shop"
                  title="Reload store"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] text-[#D4D4D8] transition-colors hover:bg-[#262626] hover:text-white shrink-0"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <a
                  href={HYLEX_SHOP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open hylex.shop in new tab"
                  title="Open site"
                  className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] text-[#D4D4D8] transition-colors hover:bg-[#262626] hover:text-white sm:inline-flex shrink-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </>
            )}

            <button
              type="button"
              onClick={() => onNavigate('receipts')}
              aria-pressed={activeView === 'receipts' || activeView === 'receipt'}
              aria-label={receiptCount > 0 ? `Receipts (${receiptCount})` : 'Receipts'}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'receipts' || activeView === 'receipt'
                  ? 'border-[#52525B] bg-[#262626] text-white'
                  : 'border-[#2A2A2A] bg-[#1A1A1A] text-[#D4D4D8] hover:bg-[#262626] hover:text-white'
              }`}
            >
              <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline tabular-nums">
                {receiptCount > 0 ? `Receipts (${receiptCount})` : 'Receipts'}
              </span>
              {receiptCount > 0 && (
                <span className="tabular-nums sm:hidden">{receiptCount}</span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenApkModal}
              aria-label="Download Android APK project"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] px-2.5 text-xs font-medium text-[#D4D4D8] transition-colors hover:bg-[#262626] hover:text-white whitespace-nowrap shrink-0"
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>APK</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate(activeView === 'gateway' ? 'store' : 'gateway')}
              aria-pressed={activeView === 'gateway'}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#E4E4E7] whitespace-nowrap shrink-0"
            >
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{activeView === 'gateway' ? 'Store' : 'Pay'}</span>
            </button>
          </div>
        </div>
      </header>

      {!isOnline && (
        <div
          role="status"
          className="border-b border-[#3F3F46] bg-[#18181B] px-4 py-1.5 text-center text-xs text-[#E4E4E7]"
        >
          <span className="inline-flex items-center gap-1.5">
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Offline — live store requires an internet connection. Saved receipts remain available.
          </span>
        </div>
      )}
    </>
  );
}
