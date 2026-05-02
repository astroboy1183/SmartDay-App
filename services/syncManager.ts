import { getDb } from '@/db/database';
import { supabase } from './supabaseService';

interface SyncQueueItem {
  id: string;
  table_name: string;
  record_id: string;
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  payload: string;
  retry_count: number;
}

const MAX_RETRIES = 3;

export async function enqueueChange(
  tableName: string,
  recordId: string,
  operation: SyncQueueItem['operation'],
  payload: object,
): Promise<void> {
  const database = getDb();
  const id = `${Date.now()}-${Math.random()}`;
  await database.runAsync(
    `INSERT INTO sync_queue (id, table_name, record_id, operation, payload) VALUES (?, ?, ?, ?, ?)`,
    [id, tableName, recordId, operation, JSON.stringify(payload)],
  );
}

export async function flushSyncQueue(): Promise<void> {
  const database = getDb();
  const items = await database.getAllAsync<SyncQueueItem>(
    `SELECT * FROM sync_queue WHERE retry_count < ? ORDER BY created_at ASC`,
    [MAX_RETRIES],
  );

  for (const item of items) {
    try {
      await pushToSupabase(item);
      await database.runAsync(`DELETE FROM sync_queue WHERE id = ?`, [item.id]);
    } catch {
      await database.runAsync(
        `UPDATE sync_queue SET retry_count = retry_count + 1 WHERE id = ?`,
        [item.id],
      );
    }
  }
}

async function pushToSupabase(item: SyncQueueItem): Promise<void> {
  const payload = JSON.parse(item.payload);

  if (item.operation === 'DELETE') {
    const { error } = await supabase.from(item.table_name).delete().eq('id', item.record_id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from(item.table_name).upsert(payload);
    if (error) throw new Error(error.message);
  }
}
