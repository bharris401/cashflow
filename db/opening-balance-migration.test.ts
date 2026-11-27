import assert from "node:assert/strict";
import { it } from "node:test";
import initSqlJs from "sql.js/dist/sql-asm.js";
import { migrateOpeningBalances } from "./opening-balance-migration";

it("preserves positive and negative legacy balances as editable entries exactly once", async () => {
  const SQL = await initSqlJs();
  const sqlite = new SQL.Database();
  sqlite.exec(`
    CREATE TABLE accounts (id TEXT PRIMARY KEY, current_balance REAL, created_at TEXT);
    CREATE TABLE recurring_items (start_date TEXT);
    CREATE TABLE transactions (id TEXT PRIMARY KEY, account_id TEXT, name TEXT, amount REAL, date TEXT, type TEXT, notes TEXT, created_at TEXT);
    INSERT INTO accounts VALUES ('positive', 2836.78, '2026-11-27'), ('negative', -100, '2026-11-27');
    INSERT INTO recurring_items VALUES ('2026-10-01');
    INSERT INTO transactions VALUES ('bill', 'positive', 'Bill', 50, '2026-10-03', 'expense', '', '2026-11-27');
  `);
  migrateOpeningBalances(sqlite);
  assert.deepEqual(sqlite.exec("SELECT amount, date, type FROM transactions WHERE name = 'Opening balance' ORDER BY account_id")[0].values, [
    [100, "2026-10-01", "expense"], [2836.78, "2026-10-01", "income"],
  ]);
  assert.equal(sqlite.exec("SELECT SUM(current_balance) FROM accounts")[0].values[0][0], 0);
  migrateOpeningBalances(sqlite);
  assert.equal(sqlite.exec("SELECT COUNT(*) FROM transactions")[0].values[0][0], 3);
  sqlite.exec("DELETE FROM transactions WHERE name = 'Opening balance'");
  migrateOpeningBalances(sqlite);
  assert.equal(sqlite.exec("SELECT COUNT(*) FROM transactions")[0].values[0][0], 1);
});
