import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Scan, 
  X, 
  AlertCircle, 
  Camera, 
  CameraOff, 
  WifiOff, 
  Upload, 
  RefreshCw, 
  CheckCircle2, 
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { offlineQueue } from "../lib/offlineQueue";
import { useLanguage } from "../lib/i18n";
import { PrivacyDisclosureModal } from "./PrivacyDisclosureModal";
import { parseGS1Barcode } from "../lib/api";

interface ScannerProps {
  onScanComplete: (batchId: string, parsedData?: ReturnType<typeof parseGS1Barcode>) => void;
  onClose: () => void;
}

export function Scanner({ onScanComplete, onClose }: ScannerProps) {
  const { t } = useLanguage();
  const [isScanning, setIsScanning] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [queuedNotice, setQueuedNotice] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Check privacy acceptance first
  useEffect(() => {
    const accepted = localStorage.getItem("vymed_privacy_accepted");
    if (!accepted) {
      setShowPrivacyModal(true);
    } else {
      startCamera();
    }

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      stopCamera();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handlePrivacyAccept = () => {
    localStorage.setItem("vymed_privacy_accepted", "true");
    setShowPrivacyModal(false);
    startCamera();
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError("Camera API not supported in this environment. Manual entry enabled.");
        setCameraActive(false);
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          const playPromise = videoRef.current.play?.();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(() => {});
          }
        } catch {}
      }
      setCameraActive(true);
    } catch (err: any) {
      console.warn("Camera stream unavailable:", err.message);
      setCameraError(
        err.name === "NotAllowedError" 
          ? "Camera permission denied. Use simulation or manual entry." 
          : "Camera not available. Fallback to simulation mode."
      );
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleProcessScan = async (code: string) => {
    setIsScanning(true);
    const parsed = parseGS1Barcode(code);
    const targetBatchId = parsed?.batch || code.trim();

    // Handle offline store-and-forward queueing if offline
    if (!navigator.onLine) {
      try {
        const queuedItem = await offlineQueue.enqueue({
          batchId: targetBatchId,
          rawCode: code,
          gtin: parsed?.gtin,
          serial: parsed?.serial,
          expiry: parsed?.expiry,
          coordinates: "Offline Geo Stamp"
        });
        setQueuedNotice(`Scan saved offline (ID #${queuedItem.id}). Will automatically sync when connection returns.`);
        setTimeout(() => {
          setIsScanning(false);
          onScanComplete(targetBatchId, parsed);
        }, 1200);
        return;
      } catch (e) {
        console.error("Offline queue error:", e);
      }
    }

    // Normal online processing
    setTimeout(() => {
      setIsScanning(false);
      onScanComplete(targetBatchId, parsed);
    }, 1200);
  };

  const handleSimulatedScan = (scenario?: string) => {
    const scenarios = [
      "VERIFIED-001",
      "VERIFIED-002",
      "WARNING-001",
      "RECALLED-001"
    ];
    const chosen = scenario || scenarios[Math.floor(Math.random() * scenarios.length)];
    handleProcessScan(chosen);
  };

  return (
    <>
      <PrivacyDisclosureModal
        isOpen={showPrivacyModal}
        onAccept={handlePrivacyAccept}
        onCancel={() => {
          setShowPrivacyModal(false);
          onClose();
        }}
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", duration: 0.3 }}
          className="relative w-full max-w-md my-8"
        >
          {/* Close Button */}
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="Close Scanner"
            className="absolute -top-12 right-0 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors duration-200 z-10"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Scanner Card */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-zinc-900 to-zinc-800 border border-white/10 shadow-2xl">
            {/* Header with Camera status */}
            <div className="p-4 bg-zinc-900/80 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scan className="w-5 h-5 text-indigo-400" />
                <span className="text-sm font-semibold text-white">{t("scanner.title")}</span>
              </div>
              <div className="flex items-center gap-2">
                {isOffline && (
                  <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <WifiOff className="w-3 h-3" />
                    {t("scanner.offlineNotice")}
                  </span>
                )}
                {cameraActive ? (
                  <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                    <Camera className="w-3 h-3" /> Live
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-300">
                    <CameraOff className="w-3 h-3" /> Sim
                  </span>
                )}
              </div>
            </div>

            {/* Video Viewport / Simulation Area */}
            <div className="relative aspect-square overflow-hidden bg-zinc-950 flex items-center justify-center">
              {/* Real Video Element */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`absolute inset-0 w-full h-full object-cover ${cameraActive ? "opacity-100" : "opacity-0 pointer-events-none"}`}
              />

              {/* Simulation / Fallback background if camera inactive */}
              {!cameraActive && (
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/40 via-zinc-900 to-purple-950/40">
                  <div className="absolute inset-0 opacity-20">
                    <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
                      {Array.from({ length: 64 }).map((_, i) => (
                        <div key={i} className="border border-white/10"></div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Target Aim Box */}
              <div className="relative w-60 h-60 z-10 flex items-center justify-center">
                <motion.div
                  animate={
                    isScanning
                      ? { scale: [1, 1.04, 1], opacity: [1, 0.85, 1] }
                      : {}
                  }
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  className="relative w-full h-full"
                >
                  <svg
                    className="absolute inset-0 w-full h-full"
                    viewBox="0 0 256 256"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M 20 60 L 20 20 L 60 20"
                      stroke={isScanning ? "#10B981" : "#818CF8"}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 196 20 L 236 20 L 236 60"
                      stroke={isScanning ? "#10B981" : "#818CF8"}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 20 196 L 20 236 L 60 236"
                      stroke={isScanning ? "#10B981" : "#818CF8"}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 196 236 L 236 236 L 236 196"
                      stroke={isScanning ? "#10B981" : "#818CF8"}
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Scanning Laser */}
                  <AnimatePresence>
                    {isScanning && (
                      <motion.div
                        initial={{ top: "5%" }}
                        animate={{ top: "95%" }}
                        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-lg shadow-emerald-400/80"
                      />
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>

              {/* Sub-label */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-center z-20">
                <p className="text-white text-xs tracking-wide">
                  {isScanning
                    ? t("scanner.verifying")
                    : t("scanner.instruction")}
                </p>
              </div>
            </div>

            {/* Notification / Alert messages */}
            {cameraError && (
              <div className="p-3 bg-amber-500/10 border-t border-b border-amber-500/20 text-xs text-amber-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
                <span>{cameraError}</span>
              </div>
            )}

            {queuedNotice && (
              <div className="p-3 bg-emerald-500/10 border-t border-b border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
                <span>{queuedNotice}</span>
              </div>
            )}

            {/* Quick Actions / Manual input */}
            <div className="p-5 space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Batch ID or GS1 barcode..."
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && manualCode.trim()) {
                      handleProcessScan(manualCode);
                    }
                  }}
                  className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-zinc-500 text-xs focus:outline-none focus:border-indigo-500"
                />
                <button
                  disabled={!manualCode.trim() || isScanning}
                  onClick={() => handleProcessScan(manualCode)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium transition-colors"
                >
                  Verify
                </button>
              </div>

              {/* Simulation Quick-Pick Buttons */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-zinc-400 uppercase tracking-wider font-medium flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" /> Test Verification Scenarios:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleSimulatedScan("VERIFIED-001")}
                    disabled={isScanning}
                    className="p-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs text-left transition-colors flex items-center justify-between"
                  >
                    <span>Authentic Batch</span>
                    <span className="text-[10px] opacity-75">#VER-001</span>
                  </button>
                  <button
                    onClick={() => handleSimulatedScan("WARNING-001")}
                    disabled={isScanning}
                    className="p-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs text-left transition-colors flex items-center justify-between"
                  >
                    <span>High Scan Rate</span>
                    <span className="text-[10px] opacity-75">#WARN-001</span>
                  </button>
                  <button
                    onClick={() => handleSimulatedScan("RECALLED-001")}
                    disabled={isScanning}
                    className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 text-xs text-left transition-colors flex items-center justify-between"
                  >
                    <span>Recalled Batch</span>
                    <span className="text-[10px] opacity-75">#REC-001</span>
                  </button>
                  <button
                    onClick={() => handleSimulatedScan("01070462613985721727041510BTC99921SN44901")}
                    disabled={isScanning}
                    className="p-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs text-left transition-colors flex items-center justify-between"
                  >
                    <span>GS1 DataMatrix</span>
                    <span className="text-[10px] opacity-75">AI(01/17)</span>
                  </button>
                </div>
              </div>

              {/* Patient Privacy Reassurance */}
              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-400">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Zero-Knowledge Scan
                </span>
                <button 
                  onClick={() => setShowPrivacyModal(true)}
                  className="text-indigo-400 hover:underline"
                >
                  {t("scanner.privacyNotice")}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}
