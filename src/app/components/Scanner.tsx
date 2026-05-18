import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Scan, X, AlertCircle } from "lucide-react";

interface ScannerProps {
  onScanComplete: (batchId: string) => void;
  onClose: () => void;
}

export function Scanner({ onScanComplete, onClose }: ScannerProps) {
  const [isScanning, setIsScanning] = useState(false);

  const handleSimulatedScan = () => {
    setIsScanning(true);

    // Simulate scan processing
    setTimeout(() => {
      // Randomly select a batch status for demo
      const scenarios = [
        "VERIFIED-001",
        "VERIFIED-002",
        "WARNING-001",
        "RECALLED-001"
      ];
      const randomBatch = scenarios[Math.floor(Math.random() * scenarios.length)];
      onScanComplete(randomBatch);
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", duration: 0.3 }}
        className="relative w-full max-w-md"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors duration-200"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Scanner Interface */}
        <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-zinc-900 to-zinc-800 border border-white/10">
          {/* Camera Simulation Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 to-violet-900/20"></div>

          {/* Scanning Grid Overlay */}
          <div className="absolute inset-0 opacity-30">
            <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
              {Array.from({ length: 64 }).map((_, i) => (
                <div key={i} className="border border-white/10"></div>
              ))}
            </div>
          </div>

          {/* Target Area */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              animate={
                isScanning
                  ? {
                      scale: [1, 1.05, 1],
                      opacity: [1, 0.8, 1],
                    }
                  : {}
              }
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative w-64 h-64"
            >
              {/* Corner Brackets */}
              <svg
                className="absolute inset-0 w-full h-full"
                viewBox="0 0 256 256"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Top Left */}
                <path
                  d="M 20 60 L 20 20 L 60 20"
                  stroke={isScanning ? "#10B981" : "#fff"}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Top Right */}
                <path
                  d="M 196 20 L 236 20 L 236 60"
                  stroke={isScanning ? "#10B981" : "#fff"}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Bottom Left */}
                <path
                  d="M 20 196 L 20 236 L 60 236"
                  stroke={isScanning ? "#10B981" : "#fff"}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Bottom Right */}
                <path
                  d="M 196 236 L 236 236 L 236 196"
                  stroke={isScanning ? "#10B981" : "#fff"}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>

              {/* Scanning Line Animation */}
              <AnimatePresence>
                {isScanning && (
                  <motion.div
                    initial={{ top: 0 }}
                    animate={{ top: "100%" }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-lg shadow-emerald-400/50"
                  />
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Instruction Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
            <p className="text-white text-center text-sm tracking-wide">
              {isScanning
                ? "Verifying on Stellar Blockchain..."
                : "Position QR code or DataMatrix within frame"}
            </p>
          </div>
        </div>

        {/* Scan Button */}
        {!isScanning && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSimulatedScan}
            className="mt-6 w-full px-6 py-4 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-200 flex items-center justify-center gap-3"
          >
            <Scan className="w-5 h-5" />
            <span>Scan Code</span>
          </motion.button>
        )}

        {/* Offline Mode Notice */}
        <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-700 dark:text-amber-300">
            In low connectivity areas, scans are queued and verified when connection is restored.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
