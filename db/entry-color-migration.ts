import type { Database } from "sql.js/dist/sql-asm.js";

export function migrateEntryColors(sqlite: Database) {
  for (const table of ["transactions", "recurring_items"]) {
    const columns = sqlite.exec(`PRAGMA table_info(${table})`)[0]?.values ?? [];
    if (!columns.some((column) => column[1] === "background_color")) {
      sqlite.exec(`ALTER TABLE ${table} ADD COLUMN background_color TEXT NOT NULL DEFAULT 'none'`);
    }
  }
}
