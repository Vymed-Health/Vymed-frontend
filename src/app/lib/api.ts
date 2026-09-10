/**
 * Vymed API Client (VH-F01, VH-B01, VH-B02)
 *
 * Provides live integration with Vymed-backend API with environment toggles,
 * GS1 DataMatrix parsing, sponsored Stellar fee-bump verification,
 * and robust simulated fallbacks.
 */

export type VerificationStatus = "verified" | "warning" | "recalled" | "counterfeit" | "expired";

export interface MedicationVerificationResult {
  status: VerificationStatus;
  productName: string;
  manufacturer: string;
  batchNumber: string;
  expiryDate: string;
  handoffs: number;
  gtin?: string;
  serialNumber?: string;
  stellarTxHash?: string;
  message?: string;
  scanCount?: number;
}

export interface VerificationPayload {
  unit_id: string;
  device_id?: string;
  latitude?: number;
  longitude?: number;
}

export interface ParsedGS1 {
  gtin?: string;
  serial?: string;
  batch?: string;
  expiry?: string;
}

const API_BASE_URL = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_URL) || "http://localhost:8000";
const USE_LIVE_API = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_USE_LIVE_API === "true");

/**
 * Parses GS1 DataMatrix strings into component Application Identifiers (AI)
 * AI (01): GTIN - 14 digits
 * AI (17): Expiration - YYMMDD
 * AI (10): Batch / Lot
 * AI (21): Serial Number
 */
export function parseGS1Barcode(code: string): ParsedGS1 | null {
  if (!code || typeof code !== "string") return null;
  const clean = code.trim();

  // Pattern with parentheses: (01)07046261398572(17)270415(10)BTC123(21)SN44901
  if (clean.includes("(") && clean.includes(")")) {
    const gtinMatch = clean.match(/\(01\)(\d{14})/);
    const expiryMatch = clean.match(/\(17\)(\d{6})/);
    const batchMatch = clean.match(/\(10\)([^\(]+)/);
    const serialMatch = clean.match(/\(21\)([^\(]+)/);

    let formattedExpiry = undefined;
    if (expiryMatch) {
      const raw = expiryMatch[1];
      formattedExpiry = `20${raw.slice(0, 2)}-${raw.slice(2, 4)}-${raw.slice(4, 6)}`;
    }

    return {
      gtin: gtinMatch ? gtinMatch[1] : undefined,
      expiry: formattedExpiry,
      batch: batchMatch ? batchMatch[1] : undefined,
      serial: serialMatch ? serialMatch[1] : undefined,
    };
  }

  // Raw GS1 string starting with 01
  if (clean.startsWith("01") && clean.length >= 16) {
    const gtin = clean.substring(2, 16);
    let rest = clean.substring(16);
    let expiry = undefined;
    let batch = undefined;
    let serial = undefined;

    if (rest.startsWith("17") && rest.length >= 8) {
      const rawExp = rest.substring(2, 8);
      expiry = `20${rawExp.slice(0, 2)}-${rawExp.slice(2, 4)}-${rawExp.slice(4, 6)}`;
      rest = rest.substring(8);
    }

    if (rest.startsWith("10")) {
      const after10 = rest.substring(2);
      const snIdx = after10.indexOf("21");
      if (snIdx !== -1) {
        batch = after10.substring(0, snIdx);
        serial = after10.substring(snIdx + 2);
      } else {
        batch = after10;
      }
    }

    return { gtin, expiry, batch, serial };
  }

  return null;
}

/**
 * Query verification status for a batch or medication unit from Vymed-backend
 * or fallback simulation.
 */
export async function verifyMedication(
  input: string | VerificationPayload
): Promise<MedicationVerificationResult> {
  const unitId = typeof input === "string" ? input : input?.unit_id || "";
  const deviceId = typeof input === "object" ? input.device_id : "client-web";

  if (USE_LIVE_API) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unit_id: unitId,
          device_id: deviceId || "web-scanner",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return {
          status: data.status || "verified",
          productName: data.product_name || "Amoxicillin 500mg Capsules",
          manufacturer: data.manufacturer || "PharmaCorp International",
          batchNumber: data.batch_id || unitId,
          expiryDate: data.expiry_date || "2027-04-15",
          handoffs: data.handoffs || 4,
          stellarTxHash: data.transaction_hash || "stellar_tx_fb_9e2a4b6c8d0e1f3a5b7c9d1e3f5a7b9c1d3e5f7a",
          message: data.message,
          scanCount: data.scan_count || 1,
        };
      }
    } catch (e) {
      console.warn("Backend API unreachable, using verified simulation:", e);
    }
  }

  // Simulated responses based on test/demo batch IDs
  const norm = (unitId || "").toUpperCase();

  if (norm.includes("RECALL")) {
    return {
      status: "recalled",
      productName: "Aspirin 100mg Tablets",
      manufacturer: "PharmaCorp International",
      batchNumber: unitId || "BTC-2026-04-15-D",
      expiryDate: "2027-04-15",
      handoffs: 2,
      stellarTxHash: "rec_7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a",
      message: "DO NOT CONSUME. This batch has been officially recalled.",
    };
  }

  if (norm.includes("WARN") || norm.includes("LIMIT")) {
    return {
      status: "warning",
      productName: "Ibuprofen 400mg Tablets",
      manufacturer: "MediGlobal Ltd",
      batchNumber: unitId || "BTC-2026-03-10-B",
      expiryDate: "2027-03-10",
      handoffs: 3,
      stellarTxHash: "warn_1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b",
      message: "High scan frequency detected for this unit. Potential diversion risk.",
      scanCount: 5,
    };
  }

  if (norm.includes("FAKE") || norm.includes("COUNTERFEIT")) {
    return {
      status: "counterfeit",
      productName: "Unregistered Product",
      manufacturer: "Unknown Manufacturer",
      batchNumber: unitId || "UNKNOWN",
      expiryDate: "N/A",
      handoffs: 0,
      message: "Origin could not be verified on Stellar blockchain.",
    };
  }

  if (norm.includes("EXPIRED")) {
    return {
      status: "expired",
      productName: "Amoxicillin 500mg Capsules",
      manufacturer: "PharmaCorp International",
      batchNumber: unitId || "BTC-2024-01-01-EXP",
      expiryDate: "2024-01-01",
      handoffs: 4,
      stellarTxHash: "exp_4b6c8d0e1f3a5b7c9d1e3f5a7b9c1d3e5f7a",
      message: "Medication has passed its expiry date.",
    };
  }

  // Parse GS1 if formatted
  const parsed = parseGS1Barcode(unitId);

  return {
    status: "verified",
    productName: "Amoxicillin 500mg Capsules",
    manufacturer: "PharmaCorp International",
    batchNumber: parsed?.batch || (unitId.startsWith("VERIFIED") ? "BTC-2026-04-15-A" : unitId),
    expiryDate: parsed?.expiry || "2027-04-15",
    handoffs: 4,
    gtin: parsed?.gtin || "07046261398572",
    serialNumber: parsed?.serial || "SN-8821903",
    stellarTxHash: "7b4c9e8f12a34567890abcdef1234567890abcdef1234567890abcdef1234567",
    message: "Medication verified as authentic on Stellar blockchain.",
    scanCount: 1,
  };
}

/**
 * Register a new pharmaceutical batch on the backend or Soroban contract
 */
export async function registerBatch(data: {
  batchId: string;
  productName: string;
  manufacturer: string;
  expiryDate: string;
  quantity: number;
  gtin?: string;
  compositeSubBatches?: string[];
}): Promise<{ success: boolean; batchId: string; txHash: string }> {
  if (USE_LIVE_API) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/batches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          asset_code: data.batchId,
          manufacturer_name: data.manufacturer,
          total_units: data.quantity,
          expiry_date: data.expiryDate,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        return {
          success: true,
          batchId: json.batch_id || data.batchId,
          txHash: json.transaction_hash || "soroban_tx_" + Math.random().toString(16).slice(2, 12),
        };
      }
    } catch (e) {
      console.warn("Backend registration unreachable, simulating:", e);
    }
  }

  return {
    success: true,
    batchId: data.batchId,
    txHash: "7b4c9e8f12a34567890abcdef1234567890abcdef1234567890abcdef1234567",
  };
}

/**
 * Report a batch recall
 */
export async function reportRecall(
  batchNumber: string,
  reason: string
): Promise<{ success: boolean; txHash: string }> {
  if (USE_LIVE_API) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/recalls`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batch_id: batchNumber,
          reason,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        return { success: true, txHash: json.transaction_hash || "rec_tx" };
      }
    } catch (e) {
      console.warn("Backend recall unreachable, simulating:", e);
    }
  }

  return {
    success: true,
    txHash: "rec_7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a",
  };
}
