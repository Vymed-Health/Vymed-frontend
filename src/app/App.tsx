import { useState } from "react";
import { AnimatePresence } from "motion/react";
import { Toaster } from "sonner";
import { LandingPage } from "./components/LandingPage";
import { Scanner } from "./components/Scanner";
import { VerificationResult } from "./components/VerificationResult";
import { ManufacturerDashboard } from "./components/ManufacturerDashboard";
import { ThemeToggle } from "./components/ThemeToggle";

type View = "landing" | "scanner" | "verification" | "dashboard";

export default function App() {
  const [currentView, setCurrentView] = useState<View>("landing");
  const [scannedBatchId, setScannedBatchId] = useState<string>("");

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
    <div className="size-full min-h-screen overflow-auto">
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

      {/* Theme Toggle */}
      <ThemeToggle />

      {/* Toast Notifications */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "rgba(255, 255, 255, 0.9)",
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