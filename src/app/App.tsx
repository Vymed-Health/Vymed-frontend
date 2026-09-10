import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Toaster, toast } from "sonner";
import { 
  Globe, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  CheckCircle2, 
  Clock 
} from "lucide-react";
import { LandingPage } from "./components/LandingPage";
import { Scanner } from "./components/Scanner";
import { VerificationResult } from "./components/VerificationResult";
import { ManufacturerDashboard } from "./components/ManufacturerDashboard";
import { ThemeToggle } from "./components/ThemeToggle";
import { LanguageProvider, useLanguage, Language } from "./lib/i18n";
import { offlineQueue, QueuedScan } from "./lib/offlineQueue";

type View = "landing" | "scanner" | "verification" | "dashboard";

function AppContent() {
  const [currentView, setCurrentView] = useState<View>("landing");
  const [scannedBatchId, setScannedBatchId] = useState<string>("");
  const { language, setLanguage, t } = useLanguage();
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [pendingScans, setPendingScans] = useState<QueuedScan[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("Network connection restored! Ready to sync offline logs.");
      handleSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.warning("Network connection lost. Offline store-and-forward active.");
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Initial check of offline queue
    const unsubscribe = offlineQueue.subscribe((items) => {
      setPendingScans(items);
    });

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      unsubscribe();
    };
  }, []);

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const syncedCount = await offlineQueue.syncQueue();
      if (syncedCount > 0) {
        toast.success(`Successfully synced ${syncedCount} queued scans to Stellar ledger!`);
      }
    } catch (e: any) {
      toast.error("Offline sync error: " + (e.message || "Failed to contact ledger"));
    } finally {
      setIsSyncing(false);
    }
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view as View);
  };

  const handleScanComplete = (batchId: string) => {
    setScannedBatchId(batchId);
    setCurrentView("verification");
  };

  const handleCloseScanner = () => {
    setCurrentView("landing");
  };

  const handleCloseVerification = () => {
    setCurrentView("landing");
  };

  return (
    <div className="size-full min-h-screen overflow-auto relative">
      {/* Top Floating Utility Bar (i18n & Offline Queue Indicator) */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        {/* Offline Queue Badge */}
        {pendingScans.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs font-medium backdrop-blur-md shadow-sm"
          >
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>{pendingScans.length} {t("offline.badge")}</span>
            <button
              onClick={handleSync}
              disabled={isSyncing || !isOnline}
              className="ml-1 px-2 py-0.5 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-[11px] disabled:opacity-40 flex items-center gap-1 transition-colors"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin" : ""}`} />
              {t("offline.syncNow")}
            </button>
          </motion.div>
        )}

        {/* Offline Mode Indicator */}
        {!isOnline && pendingScans.length === 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium backdrop-blur-md">
            <WifiOff className="w-3.5 h-3.5" />
            <span>Offline</span>
          </div>
        )}

        {/* Language Selector Dropdown */}
        <div className="relative inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/70 dark:bg-zinc-800/70 border border-black/5 dark:border-white/10 backdrop-blur-md text-xs font-medium text-[#18181B] dark:text-[#F4F4F5] shadow-sm">
          <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            aria-label="Select Language"
            className="bg-transparent border-none focus:outline-none text-xs cursor-pointer pr-1"
          >
            <option value="en" className="bg-white dark:bg-zinc-800 text-black dark:text-white">English (EN)</option>
            <option value="fr" className="bg-white dark:bg-zinc-800 text-black dark:text-white">Français (FR)</option>
            <option value="sw" className="bg-white dark:bg-zinc-800 text-black dark:text-white">Kiswahili (SW)</option>
          </select>
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />
      </div>

      {/* Main Views */}
      {currentView === "landing" && <LandingPage onNavigate={handleNavigate} />}
      {currentView === "dashboard" && <ManufacturerDashboard onNavigate={handleNavigate} />}

      {/* Overlays */}
      <AnimatePresence>
        {currentView === "scanner" && (
          <Scanner onScanComplete={handleScanComplete} onClose={handleCloseScanner} />
        )}
        {currentView === "verification" && (
          <VerificationResult batchId={scannedBatchId} onClose={handleCloseVerification} />
        )}
      </AnimatePresence>

      {/* Toast Notifications */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(0, 0, 0, 0.1)",
            borderRadius: "12px",
            padding: "12px 16px",
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}