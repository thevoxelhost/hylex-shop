import { useCallback, useEffect, useState } from 'react';
import { HYLEX_SHOP_URL, PAYMENT_GATEWAYS } from './data/catalog';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import type {
  AppView,
  CurrencyCode,
  PaymentGatewayId,
  PaymentReceipt,
} from './types/store';
import { loadCurrency, loadReceipts, saveCurrency, saveReceipts } from './utils/storage';
import { generateOrderId } from './utils/storeLogic';
import { ApkModal } from './components/ApkModal';
import { PaymentGatewayView } from './components/PaymentGatewayView';
import { ReceiptView } from './components/ReceiptView';
import { ReceiptsListView } from './components/ReceiptsListView';
import { TopBar } from './components/TopBar';

function readInitialQuery(): {
  view: AppView;
  amount: string;
  orderLabel: string;
  currency?: CurrencyCode;
} {
  if (typeof window === 'undefined') {
    return { view: 'store', amount: '', orderLabel: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const payParam = params.get('pay');
  const amount = params.get('amount') ?? '';
  const orderLabel = params.get('item') ?? params.get('order') ?? '';
  const curRaw = (params.get('currency') ?? '').toUpperCase();
  const currency: CurrencyCode | undefined =
    curRaw === 'USD' || curRaw === 'BDT' ? curRaw : undefined;
  return {
    view: payParam === '1' || payParam === 'true' ? 'gateway' : 'store',
    amount,
    orderLabel,
    currency,
  };
}

export default function App() {
  const [initialQuery] = useState(readInitialQuery);
  const [activeView, setActiveView] = useState<AppView>(initialQuery.view);
  const [currency, setCurrency] = useState<CurrencyCode>(
    () => initialQuery.currency ?? loadCurrency()
  );
  const [receipts, setReceipts] = useState<PaymentReceipt[]>(() => loadReceipts());
  const [activeReceipt, setActiveReceipt] = useState<PaymentReceipt | null>(null);
  const [frameKey, setFrameKey] = useState(0);
  const [apkModalOpen, setApkModalOpen] = useState(false);

  const isOnline = useOnlineStatus();
  const { isInstallable, isIOS, install } = usePWAInstall();

  useEffect(() => {
    saveReceipts(receipts);
  }, [receipts]);

  useEffect(() => {
    saveCurrency(currency);
  }, [currency]);

  const handleNavigate = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleReloadStore = useCallback(() => {
    setFrameKey((k) => k + 1);
  }, []);

  const handleSubmitPayment = useCallback(
    (payload: {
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
    }): PaymentReceipt => {
      const gateway =
        PAYMENT_GATEWAYS.find((g) => g.id === payload.gatewayId) ?? PAYMENT_GATEWAYS[0];
      const newReceipt: PaymentReceipt = {
        id: generateOrderId(receipts.length),
        createdAt: new Date().toISOString(),
        status: 'Verified (Sandbox)',
        orderLabel: payload.orderLabel,
        inputAmount: payload.inputAmount,
        inputCurrency: payload.inputCurrency,
        amountUsd: payload.amountUsd,
        payment: {
          gatewayId: gateway.id,
          gatewayName: gateway.name,
          network: payload.network,
          amountFormatted: payload.amountFormatted,
          amountRaw: payload.amountRaw,
          settlementCurrency: payload.settlementCurrency,
          merchantAddress: payload.merchantAddress,
          referenceId: payload.referenceId,
        },
        payer: payload.payer,
      };
      setReceipts((prev) => [newReceipt, ...prev]);
      setActiveReceipt(newReceipt);
      setActiveView('receipt');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return newReceipt;
    },
    [receipts.length]
  );

  const handleDeleteReceipt = useCallback((id: string) => {
    setReceipts((prev) => prev.filter((item) => item.id !== id));
    setActiveReceipt((prev) => (prev?.id === id ? null : prev));
  }, []);

  const handleInstallPwa = useCallback(async () => {
    await install();
    setApkModalOpen(false);
  }, [install]);

  return (
    <div className="flex min-h-screen flex-col bg-[#121212] text-white">
      <TopBar
        activeView={activeView}
        receiptCount={receipts.length}
        isOnline={isOnline}
        onNavigate={handleNavigate}
        onReloadStore={handleReloadStore}
        onOpenApkModal={() => setApkModalOpen(true)}
      />

      <main className="relative flex-1">
        {/* Keep live hylex.shop mounted so browsing/cart state persists when opening Payment Gateway */}
        <div
          className={
            activeView === 'store'
              ? 'h-[calc(100vh-3rem)] w-full bg-[#121212]'
              : 'hidden'
          }
          aria-hidden={activeView !== 'store'}
        >
          <iframe
            key={frameKey}
            src={HYLEX_SHOP_URL}
            title="Hylex Shop Live Store"
            referrerPolicy="no-referrer"
            className="h-full w-full border-0 bg-[#121212]"
            allow="clipboard-write; payment"
          />
        </div>

        {activeView === 'gateway' && (
          <PaymentGatewayView
            currency={currency}
            initialAmount={initialQuery.amount}
            initialOrderLabel={initialQuery.orderLabel}
            onChangeCurrency={setCurrency}
            onBackToStore={() => handleNavigate('store')}
            onSubmitPayment={handleSubmitPayment}
          />
        )}

        {activeView === 'receipt' && activeReceipt && (
          <ReceiptView
            receipt={activeReceipt}
            onBackToStore={() => handleNavigate('store')}
            onViewReceipts={() => handleNavigate('receipts')}
          />
        )}

        {activeView === 'receipts' && (
          <ReceiptsListView
            receipts={receipts}
            onSelectReceipt={(receipt) => {
              setActiveReceipt(receipt);
              setActiveView('receipt');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onDeleteReceipt={handleDeleteReceipt}
            onOpenGateway={() => handleNavigate('gateway')}
            onBackToStore={() => handleNavigate('store')}
          />
        )}
      </main>

      <ApkModal
        open={apkModalOpen}
        isInstallable={isInstallable}
        isIOS={isIOS}
        onInstallPwa={() => void handleInstallPwa()}
        onClose={() => setApkModalOpen(false)}
      />
    </div>
  );
}
