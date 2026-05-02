import { useState, useCallback } from 'react';
import { flushSyncQueue } from '@/services/syncManager';

export function useSync() {
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sync = useCallback(async () => {
    try {
      setSyncing(true);
      setError(null);
      await flushSyncQueue();
      setLastSyncedAt(new Date());
    } catch {
      setError('Sync failed. Will retry automatically.');
    } finally {
      setSyncing(false);
    }
  }, []);

  return { syncing, lastSyncedAt, error, sync };
}
