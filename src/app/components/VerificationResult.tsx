import { motion } from "motion/react";
import { CheckCircle, AlertTriangle, XCircle, Package, Factory, Truck, MapPin, Calendar, X } from "lucide-react";

interface VerificationResultProps {
  batchId: string;
  onClose: () => void;
}

type VerificationStatus = "verified" | "warning" | "recalled" | "counterfeit";

interface BatchData {
  status: VerificationStatus;
  manufacturer: string;
  batchNumber: string;
  productName: string;
  expiryDate: string;
  handoffs: number;
  supplyChain: Array<{
    type: string;
    alias: string;
    timestamp: string;
  }>;
}

export function VerificationResult({ batchId, onClose }: VerificationResultProps) {
  // Mock data based on batchId
  const getBatchData = (id: string): BatchData => {
    if (id.startsWith("VERIFIED")) {
      return {
        status: "verified",
        manufacturer: "PharmaCorp International",
        batchNumber: "BTC-2026-04-15-A",
        productName: "Amoxicillin 500mg Capsules",
        expiryDate: "2027-04-15",
        handoffs: 4,
        supplyChain: [
          { type: "manufacturer", alias: "PharmaCorp International", timestamp: "2026-04-15 08:30" },
          { type: "distributor", alias: "Verified Distributor 08", timestamp: "2026-04-17 14:20" },
          { type: "distributor", alias: "Verified Distributor 23", timestamp: "2026-04-20 09:15" },
          { type: "pharmacy", alias: "HealthPlus Pharmacy", timestamp: "2026-04-22 11:45" },
        ],
      };
    } else if (id.startsWith("WARNING")) {
      return {
        status: "warning",
        manufacturer: "MediGlobal Ltd",
        batchNumber: "BTC-2026-03-10-B",
        productName: "Ibuprofen 400mg Tablets",
        expiryDate: "2027-03-10",
        handoffs: 3,
        supplyChain: [
          { type: "manufacturer", alias: "MediGlobal Ltd", timestamp: "2026-03-10 10:00" },
          { type: "distributor", alias: "Verified Distributor 12", timestamp: "2026-03-12 16:30" },
          { type: "pharmacy", alias: "CityMed Pharmacy", timestamp: "2026-03-15 13:20" },
        ],
      };
    } else {
      return {
        status: "recalled",
        manufacturer: "Unknown Manufacturer",
        batchNumber: "UNKNOWN",
        productName: "Unverified Product",
        expiryDate: "N/A",
        handoffs: 0,
        supplyChain: [],
      };
    }
  };

  const data = getBatchData(batchId);

  const statusConfig = {
    verified: {
      icon: <CheckCircle className="w-16 h-16" />,
      color: "emerald",
      bgGradient: "from-emerald-500/20 to-emerald-600/20",
      borderColor: "border-emerald-500/30",
      textColor: "text-emerald-600 dark:text-emerald-400",
      title: "Authentic Product",
      message: "This medication has been verified on the Stellar blockchain.",
    },
    warning: {
      icon: <AlertTriangle className="w-16 h-16" />,
      color: "amber",
      bgGradient: "from-amber-500/20 to-amber-600/20",
      borderColor: "border-amber-500/30",
      textColor: "text-amber-600 dark:text-amber-400",
      title: "Security Warning",
      message: "Scan limit reached for this batch. High security risk detected.",
    },
    recalled: {
      icon: <XCircle className="w-16 h-16" />,
      color: "red",
      bgGradient: "from-red-500/20 to-red-600/20",
      borderColor: "border-red-500/30",
      textColor: "text-red-600 dark:text-red-400",
      title: "PRODUCT RECALLED",
      message: "DO NOT CONSUME. This batch has been flagged for recall.",
    },
    counterfeit: {
      icon: <XCircle className="w-16 h-16" />,
      color: "red",
      bgGradient: "from-red-500/20 to-red-600/20",
      borderColor: "border-red-500/30",
      textColor: "text-red-600 dark:text-red-400",
      title: "Counterfeit Suspected",
      message: "Origin could not be verified. Do not use this product.",
    },
  };

  const config = statusConfig[data.status];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: "spring", duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-black/10 dark:border-white/10"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors duration-200"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Status Header */}
        <div className={`p-8 bg-gradient-to-br ${config.bgGradient} border-b ${config.borderColor}`}>
          <div className="flex flex-col items-center text-center gap-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className={config.textColor}
            >
              {config.icon}
            </motion.div>
            <div>
              <h2 className={`text-2xl mb-2 ${config.textColor}`}>{config.title}</h2>
              <p className="text-[#71717A] dark:text-[#A1A1AA]">{config.message}</p>
            </div>
          </div>
        </div>

        {/* Product Details */}
        {data.status === "verified" || data.status === "warning" ? (
          <div className="p-8 space-y-6">
            {/* Product Info */}
            <div className="space-y-4">
              <DetailRow
                icon={<Package className="w-5 h-5" />}
                label="Product"
                value={data.productName}
              />
              <DetailRow
                icon={<Factory className="w-5 h-5" />}
                label="Manufacturer"
                value={data.manufacturer}
              />
              <DetailRow
                icon={<Truck className="w-5 h-5" />}
                label="Batch Number"
                value={data.batchNumber}
              />
              <DetailRow
                icon={<Calendar className="w-5 h-5" />}
                label="Expiry Date"
                value={data.expiryDate}
              />
            </div>

            {/* Supply Chain Journey */}
            <div className="pt-6 border-t border-black/10 dark:border-white/10">
              <h3 className="mb-4 flex items-center gap-2 text-[#18181B] dark:text-[#F4F4F5]">
                <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Supply Chain Journey ({data.handoffs} Verified Handoffs)
              </h3>
              <div className="space-y-3">
                {data.supplyChain.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <div className="mt-1.5 w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400 flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#18181B] dark:text-[#F4F4F5]">
                        {step.alias}
                      </p>
                      <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                        {step.timestamp}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Blockchain Badge */}
            <div className="pt-6 border-t border-black/10 dark:border-white/10">
              <div className="flex items-center justify-center gap-2 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                <div className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-pulse"></div>
                <span>Verified on Stellar Blockchain</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8">
            <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
              <p className="text-red-700 dark:text-red-300">
                Please contact your pharmacy immediately and do not consume this product.
              </p>
            </div>
          </div>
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
    <div className="flex items-start gap-3">
      <div className="text-indigo-600 dark:text-indigo-400 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider mb-1">
          {label}
        </p>
        <p className="text-[#18181B] dark:text-[#F4F4F5]">{value}</p>
      </div>
    </div>
  );
}
