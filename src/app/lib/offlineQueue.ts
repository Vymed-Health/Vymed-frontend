/**
 * Offline Store-and-Forward Queue (VH-F03)
 *
 * Persists medication verification scans into IndexedDB (with in-memory / localStorage fallback)
 * when offline in remote low-connectivity regions.
 * Automatically forwards and syncs them once internet connectivity is restored.
 */

import { verifyMedication } from "./api";

export interface QueuedScan {
  id: string;
  batchId: string;
  rawCode?: string;
  gtin?: string;
  serial?: string;
  expiry?: string;
  coordinates?: string;
  timestamp: number;
  status: "pending" | "synced" | "failed";
  payload?: any;
}

const DB_NAME = "vymed_offline_db";
const STORE_NAME = "scan_queue";
const DB_VERSION = 1;

class OfflineQueueManager {
  private db: IDBDatabase | null = null;
  private listeners: Array<(items: QueuedScan[]) => void> = [];
  private memoryStore: Map<string, QueuedScan> = new Map();
  private isIndexedDBAvailable: boolean = false;

  constructor() {
    this.isIndexedDBAvailable = typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
    if (this.isIndexedDBAvailable) {
      this.initDb().catch((e) => {
        console.warn("IndexedDB unavailable, falling back to memory store:", e);
        this.isIndexedDBAvailable = false;
      });
    }

    if (typeof window !== "undefined") {
      window.addEventListener("online", () => {
        this.syncQueue();
      });
    }
  }

  private async initDb(): Promise<IDBDatabase | null> {
    if (!this.isIndexedDBAvailable) return null;
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: "id" });
          }
        };

        request.onsuccess = (event) => {
          this.db = (event.target as IDBOpenDBRequest).result;
          this.notifyListeners();
          resolve(this.db);
        };

        request.onerror = (event) => {
          this.isIndexedDBAvailable = false;
          resolve(null);
        };
      } catch {
        this.isIndexedDBAvailable = false;
        resolve(null);
      }
    });
  }

  public subscribe(callback: (items: QueuedScan[]) => void): () => void {
    this.listeners.push(callback);
    this.getPendingScans().then(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  private async notifyListeners() {
    const items = await this.getPendingScans();
    this.listeners.forEach((listener) => {
      try {
        listener(items);
      } catch (e) {
        console.error("Listener error:", e);
      }
    });
  }

  public async enqueue(item: Partial<QueuedScan> & { batchId: string }): Promise<QueuedScan> {
    const queuedScan: QueuedScan = {
      id: item.id || "scan_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7),
      batchId: item.batchId,
      rawCode: item.rawCode,
      gtin: item.gtin,
      serial: item.serial,
      expiry: item.expiry,
      coordinates: item.coordinates,
      timestamp: item.timestamp || Date.now(),
      status: "pending",
      payload: item.payload,
    };

    if (!this.isIndexedDBAvailable) {
      this.memoryStore.set(queuedScan.id, queuedScan);
      await this.notifyListeners();
      return queuedScan;
    }

    try {
      const db = await this.initDb();
      if (!db) {
        this.memoryStore.set(queuedScan.id, queuedScan);
        await this.notifyListeners();
        return queuedScan;
      }

      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.add(queuedScan);

        req.onsuccess = () => {
          this.notifyListeners();
          resolve(queuedScan);
        };
        req.onerror = () => {
          this.memoryStore.set(queuedScan.id, queuedScan);
          this.notifyListeners();
          resolve(queuedScan);
        };
      });
    } catch {
      this.memoryStore.set(queuedScan.id, queuedScan);
      await this.notifyListeners();
      return queuedScan;
    }
  }

  public async getPendingScans(): Promise<QueuedScan[]> {
    if (!this.isIndexedDBAvailable) {
      return Array.from(this.memoryStore.values()).filter((s) => s.status === "pending");
    }

    try {
      const db = await this.initDb();
      if (!db) {
        return Array.from(this.memoryStore.values()).filter((s) => s.status === "pending");
      }

      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();

        req.onsuccess = () => {
          const all: QueuedScan[] = req.result || [];
          const pending = all.filter((s) => s.status === "pending");
          resolve(pending);
        };
        req.onerror = () => {
          resolve(Array.from(this.memoryStore.values()).filter((s) => s.status === "pending"));
        };
      });
    } catch {
      return Array.from(this.memoryStore.values()).filter((s) => s.status === "pending");
    }
  }

  public async getPendingCount(): Promise<number> {
    const pending = await this.getPendingScans();
    return pending.length;
  }

  public async syncQueue(): Promise<number> {
    const pending = await this.getPendingScans();
    if (pending.length === 0) return 0;

    let syncedCount = 0;

    for (const scan of pending) {
      try {
        await verifyMedication(scan.batchId);
        scan.status = "synced";
        syncedCount++;

        if (!this.isIndexedDBAvailable) {
          this.memoryStore.set(scan.id, scan);
        } else {
          const db = await this.initDb();
          if (db) {
            const tx = db.transaction(STORE_NAME, "readwrite");
            tx.objectStore(STORE_NAME).put(scan);
          } else {
            this.memoryStore.set(scan.id, scan);
          }
        }
      } catch (err) {
        console.warn(`Failed to sync item ${scan.id}:`, err);
      }
    }

    await this.notifyListeners();
    return syncedCount;
  }

  public async clearAll(): Promise<void> {
    this.memoryStore.clear();
    if (this.isIndexedDBAvailable) {
      try {
        const db = await this.initDb();
        if (db) {
          const tx = db.transaction(STORE_NAME, "readwrite");
          tx.objectStore(STORE_NAME).clear();
        }
      } catch (e) {
        console.warn("Clear error:", e);
      }
    }
    await this.notifyListeners();
  }
}

export const offlineQueue = new OfflineQueueManager();
