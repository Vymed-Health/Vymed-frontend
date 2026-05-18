import { useState } from "react";
import { motion } from "motion/react";
import { Package, TrendingUp, AlertTriangle, Users, BarChart3, X, Plus } from "lucide-react";
import vymedLogo from "../../imports/vymed_logo.png";
import { BatchManagement } from "./BatchManagement";
import { AnalyticsDashboard } from "./AnalyticsDashboard";

interface ManufacturerDashboardProps {
  onNavigate: (view: string) => void;
}

type TabView = "overview" | "batches" | "analytics";

export function ManufacturerDashboard({ onNavigate }: ManufacturerDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabView>("overview");

  const stats = [
    { label: "Active Batches", value: "1,247", icon: Package, color: "indigo", change: "+12%" },
    { label: "Total Scans", value: "45.2K", icon: TrendingUp, color: "emerald", change: "+23%" },
    { label: "Active Recalls", value: "3", icon: AlertTriangle, color: "amber", change: "-2" },
    { label: "Verified Partners", value: "89", icon: Users, color: "violet", change: "+5" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAFAFA] via-[#F4F4F5] to-[#E4E4E7] dark:from-[#09090B] dark:via-[#18181B] dark:to-[#27272A]">
      {/* Header */}
      <header className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border-b border-black/5 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={vymedLogo} alt="Vymed" className="h-8 w-auto" />
            <div className="h-6 w-px bg-black/10 dark:bg-white/10"></div>
            <h1 className="text-[#18181B] dark:text-[#F4F4F5]">Manufacturer Portal</h1>
          </div>
          <button
            onClick={() => onNavigate("landing")}
            className="px-4 py-2 rounded-lg bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md border border-black/5 dark:border-white/10 hover:bg-white/70 dark:hover:bg-zinc-900/70 transition-all duration-200 flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            Exit
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="mb-8 flex gap-2 p-1 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl rounded-xl border border-black/5 dark:border-white/10 w-fit">
          <TabButton
            active={activeTab === "overview"}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </TabButton>
          <TabButton
            active={activeTab === "batches"}
            onClick={() => setActiveTab("batches")}
          >
            Batch Management
          </TabButton>
          <TabButton
            active={activeTab === "analytics"}
            onClick={() => setActiveTab("analytics")}
          >
            Analytics
          </TabButton>
        </div>

        {/* Content */}
        {activeTab === "overview" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <StatCard key={index} {...stat} />
              ))}
            </div>

            {/* Recent Activity */}
            <div className="bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl rounded-2xl border border-black/5 dark:border-white/10 p-6">
              <h2 className="mb-6 flex items-center gap-2 text-[#18181B] dark:text-[#F4F4F5]">
                <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Recent Verification Activity
              </h2>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <ActivityRow key={index} {...activity} />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "batches" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <BatchManagement />
          </motion.div>
        )}

        {activeTab === "analytics" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AnalyticsDashboard />
          </motion.div>
        )}
      </div>
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function TabButton({ active, onClick, children }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-6 py-2 rounded-lg transition-all duration-200 ${
        active
          ? "bg-indigo-600 dark:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25"
          : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]"
      }`}
    >
      {children}
    </button>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  change: string;
}

function StatCard({ label, value, icon: Icon, color, change }: StatCardProps) {
  const colorMap: Record<string, string> = {
    indigo: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    amber: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    violet: "text-violet-600 dark:text-violet-400 bg-violet-500/10",
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-black/5 dark:border-white/10 shadow-sm hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${colorMap[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <span className="text-sm text-emerald-600 dark:text-emerald-400">{change}</span>
      </div>
      <p className="text-3xl mb-1 text-[#18181B] dark:text-[#F4F4F5]">{value}</p>
      <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">{label}</p>
    </motion.div>
  );
}

const recentActivity = [
  {
    batchId: "BTC-2026-04-28-A",
    product: "Amoxicillin 500mg",
    scans: 342,
    status: "active",
    time: "2 hours ago",
  },
  {
    batchId: "BTC-2026-04-27-C",
    product: "Ibuprofen 400mg",
    scans: 521,
    status: "active",
    time: "5 hours ago",
  },
  {
    batchId: "BTC-2026-04-26-B",
    product: "Paracetamol 650mg",
    scans: 189,
    status: "active",
    time: "1 day ago",
  },
  {
    batchId: "BTC-2026-04-15-D",
    product: "Aspirin 100mg",
    scans: 67,
    status: "recalled",
    time: "3 days ago",
  },
];

interface ActivityRowProps {
  batchId: string;
  product: string;
  scans: number;
  status: string;
  time: string;
}

function ActivityRow({ batchId, product, scans, status, time }: ActivityRowProps) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-white/50 dark:bg-zinc-800/50 border border-black/5 dark:border-white/10">
      <div className="flex-1">
        <p className="text-[#18181B] dark:text-[#F4F4F5] mb-1">{product}</p>
        <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">{batchId}</p>
      </div>
      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-[#18181B] dark:text-[#F4F4F5]">{scans} scans</p>
          <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">{time}</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs ${
            status === "active"
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-red-500/10 text-red-600 dark:text-red-400"
          }`}
        >
          {status}
        </span>
      </div>
    </div>
  );
}
