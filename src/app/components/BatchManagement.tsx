import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Package, 
  Calendar, 
  Factory, 
  Boxes, 
  AlertCircle, 
  CheckCircle, 
  Upload, 
  FileSpreadsheet, 
  Download, 
  ShieldCheck, 
  Sparkles, 
  Loader2, 
  Check, 
  AlertTriangle,
  Layers,
  FileCheck
} from "lucide-react";
import { registerBatch, reportRecall } from "../lib/api";
import { useLanguage } from "../lib/i18n";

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
  stellarTxHash?: string;
}

interface CsvRow {
  batchNumber: string;
  productName: string;
  gtin: string;
  quantity: number;
  cartons: number;
  bottlesPerCarton: number;
  expiryDate: string;
  valid: boolean;
  errors: string[];
}

export function BatchManagement() {
  const { t } = useLanguage();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [mode, setMode] = useState<"manual" | "csv">("manual");
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    productName: "",
    batchNumber: "",
    gtin: "",
    quantity: 5000,
    cartons: 100,
    bottlesPerCarton: 50,
    expiryDate: "2027-12-31",
  });

  // CSV State
  const [csvRows, setCsvRows] = useState<CsvRow[]>([]);
  const [csvFileName, setCsvFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [batches, setBatches] = useState<Batch[]>([
    {
      id: "1",
      batchNumber: "BTC-2026-04-28-A",
      productName: "Amoxicillin 500mg Capsules",
      quantity: 5000,
      manufactureDate: "2026-04-28",
      expiryDate: "2027-04-28",
      status: "active",
      parentChild: { cartons: 100, bottlesPerCarton: 50 },
      stellarTxHash: "7b4c9e8f12a34567890abcdef1234567890abcdef1234567890abcdef1234567"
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
      stellarTxHash: "4567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef123"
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
      stellarTxHash: "890abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567"
    },
  ]);

  const handleManualSubmit = async () => {
    setIsSubmitting(true);
    setSubmitSuccess(null);
    try {
      const res = await registerBatch({
        batchId: formData.batchNumber,
        productName: formData.productName,
        manufacturer: "PharmaCorp International (Lic: MF-8902)",
        expiryDate: formData.expiryDate,
        quantity: formData.quantity,
        gtin: formData.gtin || "07046261398572",
        compositeSubBatches: Array.from({ length: 4 }).map((_, i) => `${formData.batchNumber}-SB${i + 1}`)
      });

      const newBatch: Batch = {
        id: String(Date.now()),
        batchNumber: formData.batchNumber,
        productName: formData.productName,
        quantity: formData.quantity,
        manufactureDate: new Date().toISOString().split("T")[0],
        expiryDate: formData.expiryDate,
        status: "active",
        parentChild: {
          cartons: formData.cartons,
          bottlesPerCarton: formData.bottlesPerCarton
        },
        stellarTxHash: res.txHash
      };

      setBatches([newBatch, ...batches]);
      setSubmitSuccess(`Batch ${formData.batchNumber} registered on Stellar! Tx: ${res.txHash.slice(0, 12)}...`);
      setTimeout(() => {
        setShowCreateForm(false);
        setWizardStep(1);
        setSubmitSuccess(null);
      }, 2000);
    } catch (e: any) {
      alert("Registration error: " + e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCsvFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
      if (lines.length <= 1) return;

      const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
      const parsedRows: CsvRow[] = [];

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map(c => c.trim());
        const row: any = {};
        headers.forEach((h, idx) => {
          row[h] = cols[idx] || "";
        });

        const batchNum = row.batch_number || row.batchnumber || `BTC-${Date.now()}-${i}`;
        const prodName = row.product_name || row.productname || "Pharmaceutical Item";
        const gtin = row.gtin || "07046261398572";
        const quantity = parseInt(row.quantity, 10) || 1000;
        const cartons = parseInt(row.cartons, 10) || 20;
        const bottlesPerCarton = parseInt(row.bottles_per_carton || row.bottlespercarton, 10) || 50;
        const expiry = row.expiry_date || row.expirydate || "2027-12-31";

        const errors: string[] = [];
        if (!batchNum) errors.push("Missing batch number");
        if (!prodName) errors.push("Missing product name");
        if (new Date(expiry) <= new Date()) errors.push("Expiry date must be in future");
        if (quantity <= 0) errors.push("Quantity must be positive");

        parsedRows.push({
          batchNumber: batchNum,
          productName: prodName,
          gtin,
          quantity,
          cartons,
          bottlesPerCarton,
          expiryDate: expiry,
          valid: errors.length === 0,
          errors
        });
      }

      setCsvRows(parsedRows);
    };
    reader.readAsText(file);
  };

  const handleCsvBatchMint = async () => {
    const validRows = csvRows.filter(r => r.valid);
    if (validRows.length === 0) return;

    setIsSubmitting(true);
    try {
      const newBatches: Batch[] = [];
      for (const row of validRows) {
        const res = await registerBatch({
          batchId: row.batchNumber,
          productName: row.productName,
          manufacturer: "PharmaCorp International (Lic: MF-8902)",
          expiryDate: row.expiryDate,
          quantity: row.quantity,
          gtin: row.gtin,
        });

        newBatches.push({
          id: String(Date.now() + Math.random()),
          batchNumber: row.batchNumber,
          productName: row.productName,
          quantity: row.quantity,
          manufactureDate: new Date().toISOString().split("T")[0],
          expiryDate: row.expiryDate,
          status: "active",
          parentChild: {
            cartons: row.cartons,
            bottlesPerCarton: row.bottlesPerCarton
          },
          stellarTxHash: res.txHash
        });
      }

      setBatches([...newBatches, ...batches]);
      setSubmitSuccess(`Successfully registered ${newBatches.length} batches to Stellar ledger!`);
      setTimeout(() => {
        setShowCreateForm(false);
        setCsvRows([]);
        setCsvFileName(null);
        setSubmitSuccess(null);
      }, 2000);
    } catch (e: any) {
      alert("CSV bulk mint error: " + e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadCsvTemplate = () => {
    const header = "batch_number,product_name,gtin,quantity,cartons,bottles_per_carton,expiry_date\n";
    const sample = "BTC-2026-06-01-E,Ciprofloxacin 500mg,07046261398572,5000,100,50,2027-11-30\nBTC-2026-06-02-F,Metformin 850mg,07046261398589,10000,200,50,2028-02-28";
    const blob = new Blob([header + sample], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vymed_batch_import_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRecall = async (batchNumber: string) => {
    if (!confirm(`Are you sure you want to recall batch ${batchNumber}? This will lock custody on-chain.`)) {
      return;
    }
    try {
      await reportRecall(batchNumber, "Manufacturer Quality Audit Recall");
      setBatches(batches.map(b => b.batchNumber === batchNumber ? { ...b, status: "recalled" } : b));
    } catch (e: any) {
      alert("Recall error: " + e.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#18181B] dark:text-[#F4F4F5] mb-1">
            {t("batch.title")}
          </h2>
          <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">
            {t("batch.subtitle")}
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-200 flex items-center justify-center gap-2 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          {t("batch.createBatch")}
        </button>
      </div>

      {/* Creation Wizard Form */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 rounded-3xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl border border-black/10 dark:border-white/10 shadow-xl space-y-6">
              {/* Mode Toggle */}
              <div className="flex items-center justify-between border-b border-black/5 dark:border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMode("manual")}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${mode === "manual" ? "bg-indigo-600 text-white shadow" : "bg-black/5 dark:bg-white/5 text-[#71717A] dark:text-[#A1A1AA]"}`}
                  >
                    Step-by-Step Wizard
                  </button>
                  <button
                    onClick={() => setMode("csv")}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${mode === "csv" ? "bg-indigo-600 text-white shadow" : "bg-black/5 dark:bg-white/5 text-[#71717A] dark:text-[#A1A1AA]"}`}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    CSV Bulk Upload
                  </button>
                </div>

                <button
                  onClick={() => setShowCreateForm(false)}
                  className="text-xs text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]"
                >
                  Cancel
                </button>
              </div>

              {submitSuccess && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              {/* Mode 1: Manual Wizard */}
              {mode === "manual" && (
                <div className="space-y-6">
                  {/* Stepper bar */}
                  <div className="flex items-center justify-between max-w-md mx-auto">
                    {[
                      { step: 1, label: "Medication Details" },
                      { step: 2, label: "Packaging Hierarchy" },
                      { step: 3, label: "Ledger Confirmation" }
                    ].map((s) => (
                      <div key={s.step} className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${wizardStep >= s.step ? "bg-indigo-600 text-white" : "bg-black/10 dark:bg-white/10 text-[#71717A]"}`}>
                          {s.step}
                        </div>
                        <span className="text-xs font-medium hidden sm:inline text-[#71717A] dark:text-[#A1A1AA]">{s.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Step 1 */}
                  {wizardStep === 1 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] mb-1 font-semibold">
                          Product Name
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., Amoxicillin 500mg Capsules"
                          value={formData.productName}
                          onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] mb-1 font-semibold">
                          Batch Number
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., BTC-2026-05-15-X"
                          value={formData.batchNumber}
                          onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] mb-1 font-semibold">
                          GS1 GTIN (Global Trade Item Number)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g., 07046261398572"
                          value={formData.gtin}
                          onChange={(e) => setFormData({ ...formData, gtin: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] mb-1 font-semibold">
                          Expiration Date
                        </label>
                        <input
                          type="date"
                          value={formData.expiryDate}
                          onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  )}

                  {/* Step 2 */}
                  {wizardStep === 2 && (
                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 flex items-center gap-3">
                        <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                        <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                          Configure nested master carton composite batch tracking. Soroban commitments bind sub-batches cryptographically to the parent master carton.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] mb-1 font-semibold">
                            Total Quantity (Units)
                          </label>
                          <input
                            type="number"
                            value={formData.quantity}
                            onChange={(e) => {
                              const q = parseInt(e.target.value, 10) || 0;
                              setFormData({ ...formData, quantity: q, cartons: Math.ceil(q / (formData.bottlesPerCarton || 1)) });
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] mb-1 font-semibold">
                            Master Cartons (Parent)
                          </label>
                          <input
                            type="number"
                            value={formData.cartons}
                            onChange={(e) => setFormData({ ...formData, cartons: parseInt(e.target.value, 10) || 0 })}
                            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA] mb-1 font-semibold">
                            Units per Carton (Sub-batch)
                          </label>
                          <input
                            type="number"
                            value={formData.bottlesPerCarton}
                            onChange={(e) => setFormData({ ...formData, bottlesPerCarton: parseInt(e.target.value, 10) || 0 })}
                            className="w-full px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-sm text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 3 */}
                  {wizardStep === 3 && (
                    <div className="p-5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-3">
                      <h4 className="text-xs uppercase tracking-wider font-semibold text-[#18181B] dark:text-[#F4F4F5] flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        Verification & On-Chain Ledger Commitment
                      </h4>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-[#71717A] dark:text-[#A1A1AA]">Product: </span>
                          <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">{formData.productName || "Not set"}</span>
                        </div>
                        <div>
                          <span className="text-[#71717A] dark:text-[#A1A1AA]">Batch: </span>
                          <span className="font-mono text-[#18181B] dark:text-[#F4F4F5]">{formData.batchNumber || "Not set"}</span>
                        </div>
                        <div>
                          <span className="text-[#71717A] dark:text-[#A1A1AA]">Quantity: </span>
                          <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">{formData.quantity.toLocaleString()} units</span>
                        </div>
                        <div>
                          <span className="text-[#71717A] dark:text-[#A1A1AA]">Expiry: </span>
                          <span className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">{formData.expiryDate}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Wizard Navigation */}
                  <div className="flex justify-between items-center pt-4 border-t border-black/5 dark:border-white/10">
                    <button
                      disabled={wizardStep === 1}
                      onClick={() => setWizardStep((prev) => (prev > 1 ? (prev - 1 as any) : 1))}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-black/5 dark:bg-white/5 disabled:opacity-30 text-[#18181B] dark:text-[#F4F4F5]"
                    >
                      Back
                    </button>
                    {wizardStep < 3 ? (
                      <button
                        onClick={() => setWizardStep((prev) => (prev < 3 ? (prev + 1 as any) : 3))}
                        disabled={!formData.productName || !formData.batchNumber}
                        className="px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white disabled:opacity-40 hover:bg-indigo-500 transition-colors"
                      >
                        Next Step
                      </button>
                    ) : (
                      <button
                        disabled={isSubmitting}
                        onClick={handleManualSubmit}
                        className="px-6 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-2 transition-colors"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Signing on Stellar...
                          </>
                        ) : (
                          <>
                            <FileCheck className="w-3.5 h-3.5" />
                            Sign & Mint Batch on Soroban
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Mode 2: CSV Bulk Upload */}
              {mode === "csv" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                      Upload a CSV file containing bulk medication batch records.
                    </p>
                    <button
                      onClick={handleDownloadCsvTemplate}
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Template CSV
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleCsvFileUpload}
                    className="hidden"
                  />

                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-8 border-2 border-dashed border-black/10 dark:border-white/10 hover:border-indigo-500/50 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors text-center"
                  >
                    <Upload className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mb-2" />
                    <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      {csvFileName || "Click to browse or drop CSV batch file"}
                    </p>
                    <p className="text-xs text-[#71717A] dark:text-[#A1A1AA] mt-1">
                      Supports columns: batch_number, product_name, gtin, quantity, cartons, expiry_date
                    </p>
                  </div>

                  {csvRows.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                          Parsed {csvRows.length} batches ({csvRows.filter(r => r.valid).length} valid, {csvRows.filter(r => !r.valid).length} invalid)
                        </span>
                        <button
                          disabled={isSubmitting || csvRows.filter(r => r.valid).length === 0}
                          onClick={handleCsvBatchMint}
                          className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-500 disabled:opacity-40 transition-colors flex items-center gap-1.5"
                        >
                          {isSubmitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          Mint All Valid Batches
                        </button>
                      </div>

                      <div className="max-h-56 overflow-y-auto rounded-xl border border-black/10 dark:border-white/10">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-black/5 dark:bg-white/5 text-[#71717A] dark:text-[#A1A1AA]">
                            <tr>
                              <th className="p-2">Batch #</th>
                              <th className="p-2">Product</th>
                              <th className="p-2">Quantity</th>
                              <th className="p-2">Expiry</th>
                              <th className="p-2">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-black/5 dark:divide-white/5">
                            {csvRows.map((r, idx) => (
                              <tr key={idx} className={r.valid ? "" : "bg-red-500/5"}>
                                <td className="p-2 font-mono">{r.batchNumber}</td>
                                <td className="p-2">{r.productName}</td>
                                <td className="p-2">{r.quantity}</td>
                                <td className="p-2">{r.expiryDate}</td>
                                <td className="p-2">
                                  {r.valid ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                                      <Check className="w-3 h-3" /> Valid
                                    </span>
                                  ) : (
                                    <span className="text-red-500 font-medium flex items-center gap-1" title={r.errors.join(", ")}>
                                      <AlertTriangle className="w-3 h-3" /> {r.errors[0]}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Batch List */}
      <div className="space-y-4">
        {batches.map((batch) => (
          <BatchCard 
            key={batch.id} 
            batch={batch} 
            onRecall={() => handleRecall(batch.batchNumber)} 
          />
        ))}
      </div>
    </div>
  );
}

interface BatchCardProps {
  batch: Batch;
  onRecall: () => void;
}

function BatchCard({ batch, onRecall }: BatchCardProps) {
  const [expanded, setExpanded] = useState(false);

  const statusConfig = {
    active: {
      icon: CheckCircle,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-500/10 border-emerald-500/20",
      label: "Active",
    },
    recalled: {
      icon: AlertCircle,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-500/10 border-red-500/20",
      label: "Recalled",
    },
    expired: {
      icon: AlertCircle,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-500/10 border-amber-500/20",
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
              <h3 className="text-[#18181B] dark:text-[#F4F4F5] font-semibold mb-1">{batch.productName}</h3>
              <p className="text-sm font-mono text-[#71717A] dark:text-[#A1A1AA]">{batch.batchNumber}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <DetailItem icon={<Boxes className="w-4 h-4" />} label="Quantity" value={batch.quantity.toLocaleString()} />
            <DetailItem icon={<Factory className="w-4 h-4" />} label="Cartons" value={batch.parentChild.cartons.toString()} />
            <DetailItem icon={<Calendar className="w-4 h-4" />} label="Expires" value={batch.expiryDate} />
            <div className="flex items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.color}`}>
                <Icon className="w-3.5 h-3.5" />
                {config.label}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="ml-4 px-4 py-2 rounded-lg bg-black/5 dark:bg-zinc-800/50 border border-black/5 dark:border-white/10 hover:bg-black/10 dark:hover:bg-zinc-800/70 transition-colors duration-200 text-sm"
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
            className="mt-6 pt-6 border-t border-black/10 dark:border-white/10 space-y-4"
          >
            <h4 className="text-xs text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider font-semibold">
              Nested Master Carton Composite Hierarchy
            </h4>
            <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
              <div className="flex items-center gap-4">
                <div className="flex-1 text-center">
                  <p className="text-xl font-bold text-[#18181B] dark:text-[#F4F4F5] mb-0.5">
                    {batch.parentChild.cartons}
                  </p>
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Cartons (Parent Hash)</p>
                </div>
                <div className="text-[#71717A] dark:text-[#A1A1AA]">×</div>
                <div className="flex-1 text-center">
                  <p className="text-xl font-bold text-[#18181B] dark:text-[#F4F4F5] mb-0.5">
                    {batch.parentChild.bottlesPerCarton}
                  </p>
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Units per Carton</p>
                </div>
                <div className="text-[#71717A] dark:text-[#A1A1AA]">=</div>
                <div className="flex-1 text-center">
                  <p className="text-xl font-bold text-[#18181B] dark:text-[#F4F4F5] mb-0.5">
                    {batch.quantity.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">Committed Sub-Units</p>
                </div>
              </div>
            </div>

            {batch.stellarTxHash && (
              <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                <span>Ledger Hash: </span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{batch.stellarTxHash}</span>
              </div>
            )}

            {batch.status === "active" && (
              <div className="pt-2">
                <button 
                  onClick={onRecall}
                  className="px-4 py-2 rounded-xl bg-red-600/10 hover:bg-red-600/20 text-red-600 dark:text-red-400 border border-red-600/30 text-xs font-semibold transition-colors duration-200 flex items-center gap-1.5"
                >
                  <AlertCircle className="w-3.5 h-3.5" />
                  Initiate Recall on Ledger
                </button>
              </div>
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
        <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider">{label}</p>
        <p className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">{value}</p>
      </div>
    </div>
  );
}
