import { useState } from "react";
import { motion } from "motion/react";
import { ShieldCheck, Lock, Check } from "lucide-react";
import { useLanguage } from "../lib/i18n";

interface PrivacyDisclosureModalProps {
  isOpen: boolean;
  onConfirm?: () => void;
  onAccept?: () => void;
  onCancel: () => void;
}

export function PrivacyDisclosureModal({
  isOpen,
  onConfirm,
  onAccept,
  onCancel,
}: PrivacyDisclosureModalProps) {
  const { t } = useLanguage();
  const [hasAgreed, setHasAgreed] = useState(false);

  if (!isOpen) return null;

  const handleAction = () => {
    if (onConfirm) onConfirm();
    else if (onAccept) onAccept();
  };

  return (
    <div
      data-testid="privacy-modal"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/10 dark:border-white/10"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              {t("privacy.title", "Zero-Knowledge Patient Privacy")}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-0.5">
              <Lock className="w-3.5 h-3.5" /> Zero-Knowledge Packaging Verification
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed space-y-2 mb-6">
          <p>
            {t(
              "privacy.body",
              "Vymed uses your camera strictly to decode the 2D DataMatrix barcode on medication packaging. No facial imagery, photos, video streams, or personal health records (PHI) are captured, stored, or transmitted to the Stellar blockchain."
            )}
          </p>
          <ul className="list-disc list-inside text-xs text-zinc-500 dark:text-zinc-400 space-y-1 pt-1">
            <li>No biometric or facial data collected</li>
            <li>No prescription or patient identity uploaded</li>
            <li>Direct cryptographic lookup against Stellar smart contract</li>
          </ul>
        </div>

        <label className="flex items-start gap-3 cursor-pointer select-none mb-6">
          <div className="relative mt-0.5">
            <input
              type="checkbox"
              data-testid="privacy-checkbox"
              checked={hasAgreed}
              onChange={(e) => setHasAgreed(e.target.checked)}
              className="sr-only"
            />
            <div
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                hasAgreed
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : "border-zinc-300 dark:border-zinc-700 bg-transparent"
              }`}
            >
              {hasAgreed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          </div>
          <span className="text-xs text-zinc-600 dark:text-zinc-300 leading-normal">
            {t("privacy.confirm", "I understand only packaging barcodes are scanned for verification.")}
          </span>
        </label>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="privacy-confirm-btn"
            disabled={!hasAgreed}
            onClick={handleAction}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-md ${
              hasAgreed
                ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/25"
                : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed shadow-none"
            }`}
          >
            {t("privacy.acceptBtn", "Confirm & Enable Camera")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
