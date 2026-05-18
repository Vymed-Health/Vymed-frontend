import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Package, Calendar, Factory, Boxes, AlertCircle, CheckCircle } from "lucide-react";

interface Batch {
  id: string;
  batchNumber: string;
  productName: string;
  quantity: number;
  manufactureDate: string;
  expiryDate: string;
  status: "active" | "recalled" | "expired";
  parentChild: {
    cartons: number;
    bottlesPerCarton: number;
  };
}

export function BatchManagement() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [batches] = useState<Batch[]>([
    {
      id: "1",
      batchNumber: "BTC-2026-04-28-A",
      productName: "Amoxicillin 500mg Capsules",
      quantity: 5000,
      manufactureDate: "2026-04-28",
      expiryDate: "2027-04-28",
      status: "active",
      parentChild: { cartons: 100, bottlesPerCarton: 50 },
    },
    {
      id: "2",
      batchNumber: "BTC-2026-04-27-C",
      productName: "Ibuprofen 400mg Tablets",
      quantity: 7500,
      manufactureDate: "2026-04-27",
      expiryDate: "2027-04-27",
      status: "active",
      parentChild: { cartons: 150, bottlesPerCarton: 50 },
    },
    {
      id: "3",
      batchNumber: "BTC-2026-04-15-D",
      productName: "Aspirin 100mg Tablets",
      quantity: 2500,
      manufactureDate: "2026-04-15",
      expiryDate: "2027-04-15",
      status: "recalled",
      parentChild: { cartons: 50, bottlesPerCarton: 50 },
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-[#18181B] dark:text-[#F4F4F5] mb-2">Batch Management</h2>
          <p className="text-[#71717A] dark:text-[#A1A1AA]">
            Manage pharmaceutical batches and parent-child relationships
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-6 py-3 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-200 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Batch
        </button>
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-black/5 dark:border-white/10">
              <h3 className="mb-6 text-[#18181B] dark:text-[#F4F4F5]">Create New Batch</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormInput label="Product Name" placeholder="e.g., Amoxicillin 500mg" />
                <FormInput label="Batch Number" placeholder="e.g., BTC-2026-05-02-A" />
                <FormInput label="Total Quantity" placeholder="e.g., 5000" type="number" />
                <FormInput label="Expiry Date" type="date" />
                <FormInput label="Number of Cartons" placeholder="e.g., 100" type="number" />
                <FormInput label="Bottles per Carton" placeholder="e.g., 50" type="number" />
              </div>
              <div className="mt-6 flex gap-3">
                <button className="px-6 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors duration-200">
                  Mint on Stellar
                </button>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-6 py-2 rounded-lg bg-white/50 dark:bg-zinc-800/50 border border-black/5 dark:border-white/10 hover:bg-white/70 dark:hover:bg-zinc-800/70 transition-colors duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Batch List */}
      <div className="space-y-4">
        {batches.map((batch) => (
          <BatchCard key={batch.id} batch={batch} />
        ))}
      </div>
    </div>
  );
}

interface FormInputProps {
  label: string;
  placeholder?: string;
  type?: string;
}

function FormInput({ label, placeholder, type = "text" }: FormInputProps) {
  return (
    <div>
      <label className="block text-sm text-[#71717A] dark:text-[#A1A1AA] mb-2 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        className="w-full px-4 py-2 rounded-lg bg-white/50 dark:bg-zinc-800/50 border border-black/5 dark:border-white/10 focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none transition-colors duration-200"
      />
    </div>
  );
}

interface BatchCardProps {
  batch: Batch;
}

function BatchCard({ batch }: BatchCardProps) {
  const [expanded, setExpanded] = useState(false);

  const statusConfig = {
    active: {
      icon: CheckCircle,
      color: "emerald",
      label: "Active",
    },
    recalled: {
      icon: AlertCircle,
      color: "red",
      label: "Recalled",
    },
    expired: {
      icon: AlertCircle,
      color: "amber",
      label: "Expired",
    },
  };

  const config = statusConfig[batch.status];
  const Icon = config.icon;

  return (
    <motion.div
      layout
      className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-black/5 dark:border-white/10 hover:shadow-md transition-shadow duration-200"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-start gap-4 mb-4">
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Package className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-[#18181B] dark:text-[#F4F4F5] mb-1">{batch.productName}</h3>
              <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">{batch.batchNumber}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <DetailItem icon={<Boxes className="w-4 h-4" />} label="Quantity" value={batch.quantity.toLocaleString()} />
            <DetailItem icon={<Factory className="w-4 h-4" />} label="Cartons" value={batch.parentChild.cartons.toString()} />
            <DetailItem icon={<Calendar className="w-4 h-4" />} label="Expires" value={batch.expiryDate} />
            <div className="flex items-center gap-2">
              <Icon className={`w-4 h-4 text-${config.color}-600 dark:text-${config.color}-400`} />
              <span className={`text-sm text-${config.color}-600 dark:text-${config.color}-400`}>
                {config.label}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="ml-4 px-4 py-2 rounded-lg bg-white/50 dark:bg-zinc-800/50 border border-black/5 dark:border-white/10 hover:bg-white/70 dark:hover:bg-zinc-800/70 transition-colors duration-200 text-sm"
        >
          {expanded ? "Collapse" : "Details"}
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6 pt-6 border-t border-black/10 dark:border-white/10"
          >
            <h4 className="mb-4 text-sm text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider">
              Parent-Child Hierarchy
            </h4>
            <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
              <div className="flex items-center gap-4">
                <div className="flex-1 text-center">
                  <p className="text-2xl text-[#18181B] dark:text-[#F4F4F5] mb-1">
                    {batch.parentChild.cartons}
                  </p>
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Cartons (Parent)</p>
                </div>
                <div className="text-[#71717A] dark:text-[#A1A1AA]">→</div>
                <div className="flex-1 text-center">
                  <p className="text-2xl text-[#18181B] dark:text-[#F4F4F5] mb-1">
                    {batch.parentChild.bottlesPerCarton}
                  </p>
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Bottles per Carton</p>
                </div>
                <div className="text-[#71717A] dark:text-[#A1A1AA]">=</div>
                <div className="flex-1 text-center">
                  <p className="text-2xl text-[#18181B] dark:text-[#F4F4F5] mb-1">
                    {batch.quantity.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Total Units</p>
                </div>
              </div>
            </div>

            {batch.status === "active" && (
              <button className="mt-4 px-6 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors duration-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Initiate Recall
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

interface DetailItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DetailItem({ icon, label, value }: DetailItemProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="text-[#71717A] dark:text-[#A1A1AA]">{icon}</div>
      <div>
        <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">{label}</p>
        <p className="text-sm text-[#18181B] dark:text-[#F4F4F5]">{value}</p>
      </div>
    </div>
  );
}
