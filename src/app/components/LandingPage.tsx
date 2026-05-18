import { motion } from "motion/react";
import { Shield, Scan, CheckCircle, AlertTriangle } from "lucide-react";
import vymedLogo from "../../imports/vymed_logo.png";

interface LandingPageProps {
  onNavigate: (view: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAFAFA] via-[#F4F4F5] to-[#E4E4E7] dark:from-[#09090B] dark:via-[#18181B] dark:to-[#27272A] flex flex-col">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="p-6 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <img src={vymedLogo} alt="Vymed" className="h-10 w-auto" />
        </div>
        <button
          onClick={() => onNavigate("dashboard")}
          className="px-4 py-2 rounded-lg bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md border border-black/5 dark:border-white/10 hover:bg-white/70 dark:hover:bg-zinc-900/70 transition-all duration-200"
        >
          Partner Login
        </button>
      </motion.header>

      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="max-w-3xl mx-auto space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 dark:bg-indigo-400/10 border border-indigo-500/20 dark:border-indigo-400/20">
            <Shield className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm tracking-wide uppercase text-indigo-600 dark:text-indigo-400">
              Powered by Stellar Blockchain
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            <span className="block">Eliminate</span>
            <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              Counterfeit Medicine
            </span>
          </h1>

          <p className="text-xl text-[#71717A] dark:text-[#A1A1AA] max-w-2xl mx-auto leading-relaxed tracking-wide">
            Verify your medication in seconds. A transparent, tamper-proof provenance layer
            protecting patients across emerging markets.
          </p>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate("scanner")}
            className="mt-8 px-8 py-4 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-200 flex items-center gap-3 mx-auto"
          >
            <Scan className="w-5 h-5" />
            <span>Verify Medication</span>
          </motion.button>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mt-20"
        >
          <FeatureCard
            icon={<CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />}
            title="Proof of Origin"
            description="Direct cryptographic verification from manufacturer to pharmacy"
          />
          <FeatureCard
            icon={<Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />}
            title="Privacy-First"
            description="Masked identity protocol protects supply chain while ensuring transparency"
          />
          <FeatureCard
            icon={<AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400" />}
            title="Instant Recalls"
            description="Batch-specific alerts pushed directly to patient smartphones"
          />
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="p-6 text-center text-sm text-[#71717A] dark:text-[#A1A1AA]">
        <p>Open-source project dedicated to global health integrity</p>
      </footer>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-black/5 dark:border-white/10 shadow-sm hover:shadow-md transition-all duration-200"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="mb-2 text-[#18181B] dark:text-[#F4F4F5]">{title}</h3>
      <p className="text-sm text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}
