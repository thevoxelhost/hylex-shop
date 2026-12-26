import { Download, Smartphone, X } from 'lucide-react';

interface ApkModalProps {
  open: boolean;
  isInstallable: boolean;
  isIOS: boolean;
  onInstallPwa: () => void;
  onClose: () => void;
}

export function ApkModal({ open, isInstallable, isIOS, onInstallPwa, onClose }: ApkModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-sheet-up w-full max-w-md rounded-2xl border border-[#2A2A2A] bg-[#181818] p-6 text-white shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#303030] bg-[#121212] text-white">
            <Smartphone className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close APK download dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#2A2A2A] text-[#D4D4D8] hover:bg-[#262626] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h2 id="apk-modal-title" className="mt-4 font-display text-lg font-semibold text-white">
          Android App (APK Project)
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">
          This environment cannot compile a binary <code className="text-white">.apk</code> directly
          because the Android SDK and Java are not installed here. Download the complete
          ready-to-build Android project below—it wraps{' '}
          <strong className="text-white">https://www.hylex.shop/</strong> natively with the
          integrated 6-gateway payment screen and includes a one-click GitHub Actions APK builder.
        </p>

        <div className="mt-5 space-y-2.5">
          <a
            href="/api/android/download"
            download="hylex-android-app.zip"
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#121212] transition-colors hover:bg-[#E4E4E7]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Android APK Project (.zip)</span>
          </a>

          {isInstallable && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#3A3A3A] bg-[#121212] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#222222]"
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Install as Mobile App Now (PWA)</span>
            </button>
          )}
        </div>

        <ol className="mt-5 space-y-1.5 border-t border-[#2A2A2A] pt-4 text-xs leading-relaxed text-[#A1A1AA]">
          <li>
            <span className="font-semibold text-white">1.</span> Unzip{' '}
            <code className="text-[#E4E4E7]">hylex-android-app.zip</code> and push to a GitHub repo
            (or open in Android Studio).
          </li>
          <li>
            <span className="font-semibold text-white">2.</span> Run the included{' '}
            <code className="text-[#E4E4E7]">Build APK</code> GitHub Action (or{' '}
            <em>Build → Build APK(s)</em> in Android Studio).
          </li>
          <li>
            <span className="font-semibold text-white">3.</span> Download and install the generated{' '}
            <code className="text-[#E4E4E7]">app-debug.apk</code> on any Android phone.
          </li>
          {isIOS && (
            <li className="pt-1 text-[#D4D4D8]">
              On iPhone/iPad: tap Safari&apos;s Share button → <strong>Add to Home Screen</strong>.
            </li>
          )}
        </ol>
      </div>
    </div>
  );
}
