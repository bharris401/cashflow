import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";

import { drizzle } from "drizzle-orm/sql-js";
import type { Database as SqlJsDatabase } from "sql.js/dist/sql-asm.js";

import * as schema from "./schema";
import { migrateEntryColors } from "./entry-color-migration";
import { migrateOpeningBalances } from "./opening-balance-migration";

const DEFAULT_DATABASE_PATH = "cashflow.db";

const databaseUrl = resolveDatabasePath(process.env.DATABASE_URL ?? DEFAULT_DATABASE_PATH);

let cachedDb: { sqlite: SqlJsDatabase; db: ReturnType<typeof drizzle> } | null = null;

function resolveDatabasePath(value: string) {
  if (value === ":memory:") {
    return value;
  }

  const pathValue = value.startsWith("file:") ? value.slice("file:".length) : value;

  if (isAbsolute(pathValue)) {
    return pathValue;
  }

  return resolve(/* turbopackIgnore: true */ process.cwd(), pathValue || DEFAULT_DATABASE_PATH);
}

function ensureDatabaseDirectory() {
  const dir = dirname(databaseUrl);
  if (dir && !existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

export async function persistDatabase(sqlite: SqlJsDatabase) {
  if (!databaseUrl || databaseUrl === ":memory:") {
    return;
  }

  ensureDatabaseDirectory();
  const bytes = sqlite.export();
  writeFileSync(databaseUrl, Buffer.from(bytes));
}

export async function getDb() {
  if (cachedDb) {
    return cachedDb;
  }

  const { default: initSqlJs } = await import("sql.js/dist/sql-asm.js");
  const SQL = await initSqlJs();

  ensureDatabaseDirectory();
  const fileExists = existsSync(/* turbopackIgnore: true */ databaseUrl);
  const sqlite = new SQL.Database(
    fileExists ? readFileSync(/* turbopackIgnore: true */ databaseUrl) : undefined,
  );
  const db = drizzle(sqlite, { schema });

  cachedDb = { sqlite, db };
  return cachedDb;
}

export async function initializeDatabase() {
  const { sqlite } = await getDb();

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      current_balance REAL NOT NULL DEFAULT 0,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT '2026-01-01'
    );

    CREATE TABLE IF NOT EXISTS recurring_items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      amount_type TEXT NOT NULL DEFAULT 'set',
      recurrence TEXT NOT NULL,
      due_day INTEGER,
      start_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'estimated',
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT '2026-01-01'
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL,
      name TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT '2026-01-01'
    );

    CREATE TABLE IF NOT EXISTS recurring_item_skips (
      id TEXT PRIMARY KEY,
      recurring_item_id TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT '2026-01-01'
    );

    CREATE TABLE IF NOT EXISTS forecast_snapshots (
      id TEXT PRIMARY KEY,
      snapshot_date TEXT NOT NULL,
      closing_balance REAL NOT NULL,
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT '2026-01-01'
    );
  `);

  migrateEntryColors(sqlite);
  migrateOpeningBalances(sqlite);
  await persistDatabase(sqlite);
}
