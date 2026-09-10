import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Package, 
  Factory, 
  Truck, 
  Calendar, 
  X, 
  ShieldCheck, 
  Coins, 
  Loader2, 
  Hash, 
  Barcode,
  RefreshCw,
  ExternalLink
} from "lucide-react";
import { verifyMedication, MedicationVerificationResult, parseGS1Barcode } from "../lib/api";
import { ProvenanceTimeline } from "./ProvenanceTimeline";
import { useLanguage } from "../lib/i18n";

interface VerificationResultProps {
  batchId: string;
  onClose: () => void;
}

export function VerificationResult({ batchId, onClose }: VerificationResultProps) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<MedicationVerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function runVerification() {
      setLoading(true);
      setError(null);
      try {
        const res = await verifyMedication(batchId);
        if (isMounted) {
          setResult(res);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || "Failed to query batch verification on Stellar ledger.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    runVerification();

    return () => {
      isMounted = false;
    };
  }, [batchId]);

  const getStatusDisplay = (status: MedicationVerificationResult["status"]) => {
    switch (status) {
      case "verified":
        return {
          icon: <CheckCircle className="w-14 h-14" />,
          color: "emerald",
          bgGradient: "from-emerald-500/20 via-emerald-600/10 to-transparent",
          borderColor: "border-emerald-500/30",
          textColor: "text-emerald-600 dark:text-emerald-400",
          title: t("result.authentic"),
          message: t("result.authenticDesc"),
        };
      case "warning":
        return {
          icon: <AlertTriangle className="w-14 h-14" />,
          color: "amber",
          bgGradient: "from-amber-500/20 via-amber-600/10 to-transparent",
          borderColor: "border-amber-500/30",
          textColor: "text-amber-600 dark:text-amber-400",
          title: t("result.securityWarning"),
          message: t("result.securityWarningDesc"),
        };
      case "recalled":
        return {
          icon: <XCircle className="w-14 h-14" />,
          color: "red",
          bgGradient: "from-red-500/20 via-red-600/10 to-transparent",
          borderColor: "border-red-500/30",
          textColor: "text-red-600 dark:text-red-400",
          title: t("result.recalled"),
          message: t("result.recalledDesc"),
        };
      case "expired":
        return {
          icon: <AlertTriangle className="w-14 h-14" />,
          color: "amber",
          bgGradient: "from-orange-500/20 via-amber-600/10 to-transparent",
          borderColor: "border-orange-500/30",
          textColor: "text-orange-600 dark:text-orange-400",
          title: t("result.expired"),
          message: t("result.expiredDesc"),
        };
      default:
        return {
          icon: <XCircle className="w-14 h-14" />,
          color: "red",
          bgGradient: "from-red-500/20 via-red-600/10 to-transparent",
          borderColor: "border-red-500/30",
          textColor: "text-red-600 dark:text-red-400",
          title: t("result.counterfeit"),
          message: t("result.counterfeitDesc"),
        };
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: "spring", duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-black/10 dark:border-white/10"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] transition-colors duration-200 z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-4 text-center">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600 dark:text-indigo-400" />
            <div className="space-y-1">
              <h3 className="text-lg font-medium text-[#18181B] dark:text-[#F4F4F5]">
                {t("scanner.verifying")}
              </h3>
              <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">
                Checking cryptographic signatures and custody ledger on Soroban...
              </p>
            </div>
          </div>
        ) : error || !result ? (
          <div className="p-8 space-y-4">
            <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-center space-y-2">
              <XCircle className="w-10 h-10 text-red-500 mx-auto" />
              <h3 className="text-lg font-medium text-red-600 dark:text-red-400">Verification Query Failed</h3>
              <p className="text-xs text-red-700 dark:text-red-300">{error || "Batch records not found"}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-500 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          (() => {
            const config = getStatusDisplay(result.status);
            return (
              <>
                {/* Status Header */}
                <div className={`p-8 bg-gradient-to-br ${config.bgGradient} border-b ${config.borderColor}`}>
                  <div className="flex flex-col items-center text-center gap-3">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.1, type: "spring" }}
                      className={config.textColor}
                    >
                      {config.icon}
                    </motion.div>
                    <div>
                      <h2 className={`text-2xl font-bold mb-1 ${config.textColor}`}>{config.title}</h2>
                      <p className="text-sm text-[#71717A] dark:text-[#A1A1AA] max-w-md mx-auto">
                        {config.message}
                      </p>
                    </div>

                    {/* Zero-fee sponsored indicator */}
                    <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-medium border border-indigo-500/20">
                      <Coins className="w-3.5 h-3.5" />
                      <span>Zero-Cost Sponsored Fee-Bump Query</span>
                    </div>
                  </div>
                </div>

                {/* Product & Ledger Details */}
                <div className="p-8 space-y-8">
                  {/* Grid details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DetailRow
                      icon={<Package className="w-4 h-4" />}
                      label={t("result.product")}
                      value={result.productName}
                    />
                    <DetailRow
                      icon={<Factory className="w-4 h-4" />}
                      label={t("result.manufacturer")}
                      value={result.manufacturer}
                    />
                    <DetailRow
                      icon={<Truck className="w-4 h-4" />}
                      label={t("result.batchNumber")}
                      value={result.batchNumber}
                    />
                    <DetailRow
                      icon={<Calendar className="w-4 h-4" />}
                      label={t("result.expiryDate")}
                      value={result.expiryDate}
                    />
                    {result.gtin && (
                      <DetailRow
                        icon={<Barcode className="w-4 h-4" />}
                        label="GS1 GTIN"
                        value={result.gtin}
                      />
                    )}
                    {result.serialNumber && (
                      <DetailRow
                        icon={<Hash className="w-4 h-4" />}
                        label="Serial Number"
                        value={result.serialNumber}
                      />
                    )}
                  </div>

                  {/* Warning/Recall Alert Box if applicable */}
                  {(result.status === "recalled" || result.status === "counterfeit") && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center text-xs text-red-600 dark:text-red-400">
                      <p className="font-semibold">DO NOT DISPENSE OR CONSUME THIS PRODUCT.</p>
                      <p className="mt-1">Please return this unit to the issuing facility or contact national health authorities.</p>
                    </div>
                  )}

                  {/* Supply Chain Provenance Timeline */}
                  <div className="pt-6 border-t border-black/10 dark:border-white/10">
                    <ProvenanceTimeline batchId={result.batchNumber} />
                  </div>

                  {/* Blockchain Proof Footer */}
                  <div className="pt-6 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      <span>{t("result.blockchainVerified")}</span>
                    </div>

                    {result.stellarTxHash && (
                      <a
                        href={`https://stellar.expert/explorer/testnet/tx/${result.stellarTxHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                      >
                        Tx: {result.stellarTxHash.slice(0, 8)}...{result.stellarTxHash.slice(-8)}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </>
            );
          })()
        )}
      </motion.div>
    </motion.div>
  );
}

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DetailRow({ icon, label, value }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
      <div className="text-indigo-600 dark:text-indigo-400 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider font-medium">
          {label}
        </p>
        <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5] truncate">{value}</p>
      </div>
    </div>
  );
}
