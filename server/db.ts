import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

export interface SqlStatement {
  get: (...params: unknown[]) => unknown;
  all: (...params: unknown[]) => unknown[];
  run: (...params: unknown[]) => {
    changes: number | bigint;
    lastInsertRowid: number | bigint;
  };
}

export interface AppDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqlStatement;
  close: () => void;
}

const require = createRequire(import.meta.url);

function openSqliteConnection(dbPath: string): AppDatabase {
  try {
    const nodeSqlite = require('node:sqlite') as {
      DatabaseSync: new (filename: string) => AppDatabase;
    };
    if (nodeSqlite && typeof nodeSqlite.DatabaseSync === 'function') {
      return new nodeSqlite.DatabaseSync(dbPath);
    }
  } catch {
    // Fallback to bun:sqlite when running under Bun runtimes without node:sqlite
  }

  const bunSqlite = require('bun:sqlite') as {
    Database: new (filename: string) => AppDatabase;
  };
  return new bunSqlite.Database(dbPath);
}

export function createDatabase(customPath?: string): AppDatabase {
  const dbPath =
    customPath || path.resolve(process.cwd(), 'data', 'sahabat_holiday.db');

  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = openSqliteConnection(dbPath);

  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

    CREATE TABLE IF NOT EXISTS auth_rate_limits (
      rate_key TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_start INTEGER NOT NULL,
      locked_until INTEGER NOT NULL DEFAULT 0,
      lockout_count INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS auth_attempt_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_type TEXT NOT NULL,
      identifier TEXT NOT NULL,
      ip_address TEXT NOT NULL,
      success INTEGER NOT NULL,
      status_reason TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_auth_attempt_logs_identifier
      ON auth_attempt_logs(identifier, created_at);

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT NOT NULL UNIQUE,
      user_id INTEGER NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      vehicle_id INTEGER NOT NULL,
      vehicle_name TEXT NOT NULL,
      price_mode TEXT NOT NULL,
      daily_rate INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      pickup_time TEXT NOT NULL,
      duration_days INTEGER NOT NULL,
      passenger_count INTEGER NOT NULL,
      trip_destination TEXT NOT NULL,
      pickup_region TEXT NOT NULL,
      pickup_address TEXT NOT NULL,
      pickup_lat REAL NOT NULL,
      pickup_lng REAL NOT NULL,
      pickup_photo_name TEXT NOT NULL DEFAULT '',
      dropoff_region TEXT NOT NULL,
      dropoff_address TEXT NOT NULL,
      dropoff_lat REAL NOT NULL,
      dropoff_lng REAL NOT NULL,
      dropoff_photo_name TEXT NOT NULL DEFAULT '',
      location_fee INTEGER NOT NULL,
      estimated_total INTEGER NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending_whatsapp',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id, created_at);
  `);

  return db;
}
