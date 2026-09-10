import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Factory, 
  Truck, 
  Building2, 
  MapPin, 
  CheckCircle2, 
  ShieldCheck, 
  Thermometer, 
  Clock, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileCheck
} from "lucide-react";

export interface SupplyChainCheckpoint {
  id: string;
  stage: "manufactured" | "customs" | "in_transit" | "warehouse" | "pharmacy" | "dispensed";
  title: string;
  custodianAlias: string;
  location: string;
  coordinates?: string;
  timestamp: string;
  txHash?: string;
  temperature?: string;
  signatureVerified: boolean;
  notes?: string;
  dualAuthConfirmed?: boolean;
}

interface ProvenanceTimelineProps {
  checkpoints?: SupplyChainCheckpoint[];
  batchId?: string;
}

const defaultCheckpoints: SupplyChainCheckpoint[] = [
  {
    id: "cp-1",
    stage: "manufactured",
    title: "Batch Manufactured & Sealed",
    custodianAlias: "PharmaCorp International (Lic: MF-8902)",
    location: "Geneva Production Facility, Switzerland",
    coordinates: "46.2044° N, 6.1432° E",
    timestamp: "2026-04-15 08:30 UTC",
    txHash: "7b4c9e8f12a34567890abcdef1234567890abcdef1234567890abcdef1234567",
    temperature: "3.2°C (Optimal: 2-8°C)",
    signatureVerified: true,
    notes: "Batch QA passed. GS1 DataMatrix and GTIN registered to Soroban BatchRegistry.",
    dualAuthConfirmed: true
  },
  {
    id: "cp-2",
    stage: "customs",
    title: "Export Customs & Airport Transfer",
    custodianAlias: "SwissPort Pharma Logistics",
    location: "Geneva Cointrin International Airport (GVA)",
    coordinates: "46.2381° N, 6.1090° E",
    timestamp: "2026-04-17 14:20 UTC",
    txHash: "a1c3d5e7f90246813579bdf0246813579bdf0246813579bdf0246813579bdf0",
    temperature: "3.8°C (Optimal: 2-8°C)",
    signatureVerified: true,
    notes: "Cross-border export clearance verified. Air freight manifest matched.",
    dualAuthConfirmed: true
  },
  {
    id: "cp-3",
    stage: "warehouse",
    title: "Regional Distribution Hub",
    custodianAlias: "Verified East Africa Distributor Hub",
    location: "Nairobi Logistics Center, Kenya",
    coordinates: "1.2921° S, 36.8219° E",
    timestamp: "2026-04-20 09:15 UTC",
    txHash: "4567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef123",
    temperature: "4.1°C (Optimal: 2-8°C)",
    signatureVerified: true,
    notes: "Cold storage cross-docking confirmed. Two-phase handover completed.",
    dualAuthConfirmed: true
  },
  {
    id: "cp-4",
    stage: "pharmacy",
    title: "Dispensing Pharmacy Receipt",
    custodianAlias: "Aga Khan Central Pharmacy",
    location: "3rd Parklands Avenue, Nairobi, Kenya",
    coordinates: "1.2618° S, 36.8228° E",
    timestamp: "2026-04-22 11:45 UTC",
    txHash: "890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567",
    temperature: "4.5°C (Optimal: 2-8°C)",
    signatureVerified: true,
    notes: "Final destination retail custody accepted. Batch ready for patient dispensing.",
    dualAuthConfirmed: true
  }
];

export function ProvenanceTimeline({ checkpoints = defaultCheckpoints, batchId }: ProvenanceTimelineProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const getStageIcon = (stage: SupplyChainCheckpoint["stage"]) => {
    switch (stage) {
      case "manufactured":
        return <Factory className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case "customs":
      case "in_transit":
        return <Truck className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
      case "warehouse":
        return <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      case "pharmacy":
      case "dispensed":
        return <MapPin className="w-4 h-4 text-violet-600 dark:text-violet-400" />;
    }
  };

  const getStageBadgeColor = (stage: SupplyChainCheckpoint["stage"]) => {
    switch (stage) {
      case "manufactured":
        return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20";
      case "customs":
      case "in_transit":
        return "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20";
      case "warehouse":
        return "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20";
      case "pharmacy":
      case "dispensed":
        return "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20";
    }
  };

  return (
    <div className="w-full space-y-4" role="region" aria-label="Medication Supply Chain Provenance">
      <div className="flex items-center justify-between pb-2 border-b border-black/5 dark:border-white/10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h4 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5] uppercase tracking-wider">
            Verified Supply Chain Provenance
          </h4>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium border border-emerald-500/20">
          {checkpoints.length} On-Chain Handoffs
        </span>
      </div>

      {batchId && (
        <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
          Cryptographic custody trail for Batch <span className="font-mono text-indigo-600 dark:text-indigo-400">{batchId}</span>
        </p>
      )}

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-emerald-500 before:via-sky-500 before:to-violet-500">
        {checkpoints.map((cp) => {
          const isSelected = selectedId === cp.id;

          return (
            <div key={cp.id} className="relative group">
              {/* Dot icon on line */}
              <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-white dark:bg-zinc-900 border-2 border-indigo-500 shadow-sm flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
              </div>

              {/* Checkpoint Card */}
              <div 
                onClick={() => setSelectedId(isSelected ? null : cp.id)}
                className="cursor-pointer p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 hover:border-indigo-500/40 transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStageBadgeColor(cp.stage)}`}>
                        {getStageIcon(cp.stage)}
                        <span className="capitalize">{cp.stage.replace("_", " ")}</span>
                      </span>
                      {cp.signatureVerified && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Signature Verified
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {cp.title}
                    </p>
                    <p className="text-xs text-[#71717A] dark:text-[#A1A1AA] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {cp.timestamp}
                    </p>
                  </div>

                  <button 
                    aria-label={isSelected ? "Collapse checkpoint details" : "Expand checkpoint details"}
                    className="p-1 rounded-lg text-[#71717A] hover:text-[#18181B] dark:hover:text-[#F4F4F5]"
                  >
                    {isSelected ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                <div className="mt-2 text-xs text-[#71717A] dark:text-[#A1A1AA] flex items-center gap-1.5">
                  <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">{cp.custodianAlias}</span>
                  <span>•</span>
                  <span>{cp.location}</span>
                </div>

                {/* Expanded Details */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 pt-3 border-t border-black/5 dark:border-white/10 space-y-2 text-xs"
                    >
                      {cp.coordinates && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#71717A] dark:text-[#A1A1AA] flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> GPS Coordinates:
                          </span>
                          <span className="font-mono text-[#18181B] dark:text-[#F4F4F5]">{cp.coordinates}</span>
                        </div>
                      )}

                      {cp.temperature && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#71717A] dark:text-[#A1A1AA] flex items-center gap-1">
                            <Thermometer className="w-3.5 h-3.5 text-sky-500" /> Cold-Chain Integrity:
                          </span>
                          <span className="font-medium text-emerald-600 dark:text-emerald-400">{cp.temperature}</span>
                        </div>
                      )}

                      {cp.dualAuthConfirmed && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#71717A] dark:text-[#A1A1AA] flex items-center gap-1">
                            <FileCheck className="w-3.5 h-3.5 text-indigo-500" /> Dual-Auth Protocol:
                          </span>
                          <span className="font-medium text-indigo-600 dark:text-indigo-400">Departing & Receiving Co-Signed</span>
                        </div>
                      )}

                      {cp.notes && (
                        <p className="p-2 rounded bg-black/5 dark:bg-white/5 text-[#71717A] dark:text-[#A1A1AA] italic">
                          "{cp.notes}"
                        </p>
                      )}

                      {cp.txHash && (
                        <div className="pt-1 flex items-center justify-between text-[11px]">
                          <span className="text-[#71717A] dark:text-[#A1A1AA]">Stellar Ledger Hash:</span>
                          <a 
                            href={`https://stellar.expert/explorer/testnet/tx/${cp.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                          >
                            {cp.txHash.slice(0, 8)}...{cp.txHash.slice(-8)}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
