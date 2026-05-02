import * as SQLite from 'expo-sqlite';

// Single native database handle shared across the entire app.
// openDatabaseSync is called exactly once — eliminates the Android
// NullPointerException caused by concurrent handle creation at startup.
let _db: SQLite.SQLiteDatabase | null = null;

export function initDb(): SQLite.SQLiteDatabase {
  if (!_db) {
    _db = SQLite.openDatabaseSync('smartday.db');
  }
  return _db;
}

export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) {
    // Fallback: shouldn't happen after _layout.tsx calls initDb(),
    // but safe to initialise here rather than crash.
    _db = SQLite.openDatabaseSync('smartday.db');
  }
  return _db;
}
