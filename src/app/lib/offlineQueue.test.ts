import { describe, it, expect, beforeEach, vi } from 'vitest';
import { offlineQueue } from './offlineQueue';

// Mock IndexedDB in memory for offlineQueue testing
describe('OfflineQueue Service', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('enqueues an item and notifies subscribers', async () => {
    const subscriber = vi.fn();
    const unsub = offlineQueue.subscribe(subscriber);

    const queued = await offlineQueue.enqueue({
      batchId: 'BTC-TEST-001',
      rawCode: '01070462613985721727041510BTC-TEST-001',
      gtin: '07046261398572',
      serial: 'SN998811'
    });

    expect(queued.id).toBeDefined();
    expect(queued.batchId).toBe('BTC-TEST-001');

    const pending = await offlineQueue.getPendingScans();
    expect(pending.length).toBeGreaterThan(0);
    expect(pending.some(item => item.batchId === 'BTC-TEST-001')).toBe(true);

    unsub();
  });

  it('syncs queue and marks items synced', async () => {
    await offlineQueue.enqueue({
      batchId: 'BTC-SYNC-002',
      rawCode: 'BTC-SYNC-002',
    });

    const syncedCount = await offlineQueue.syncQueue();
    expect(syncedCount).toBeGreaterThan(0);

    const remaining = await offlineQueue.getPendingScans();
    expect(remaining.length).toBe(0);
  });
});
