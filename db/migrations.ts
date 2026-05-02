import { getDb } from './database';
import {
  CREATE_TASKS_TABLE,
  CREATE_HABITS_TABLE,
  CREATE_HABIT_LOGS_TABLE,
  CREATE_SYNC_QUEUE_TABLE,
} from './schema';

const CURRENT_VERSION = 1;

export async function runMigrations(): Promise<void> {
  const db = getDb();
  await db.execAsync(`PRAGMA journal_mode = WAL;`);

  const result = await db.getFirstAsync<{ user_version: number }>(`PRAGMA user_version;`);
  const version = result?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(CREATE_TASKS_TABLE);
    await db.execAsync(CREATE_HABITS_TABLE);
    await db.execAsync(CREATE_HABIT_LOGS_TABLE);
    await db.execAsync(CREATE_SYNC_QUEUE_TABLE);
  }

  await db.execAsync(`PRAGMA user_version = ${CURRENT_VERSION};`);
}
