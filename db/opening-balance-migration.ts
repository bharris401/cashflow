import type { Database } from "sql.js/dist/sql-asm.js";

export function migrateOpeningBalances(sqlite: Database) {
  // Move the legacy offset into the ledger once, without changing total cashflow.
  sqlite.exec(`
    BEGIN TRANSACTION;
    INSERT INTO transactions (id, account_id, name, amount, date, type, notes, created_at)
    SELECT 'opening-balance-' || id, id, 'Opening balance', ABS(current_balance),
      COALESCE((SELECT MIN(date) FROM (
        SELECT start_date AS date FROM recurring_items
        UNION ALL SELECT date FROM transactions
      )), created_at),
      CASE WHEN current_balance >= 0 THEN 'income' ELSE 'expense' END,
      'Converted from saved starting balance', created_at
    FROM accounts WHERE current_balance != 0;
    UPDATE accounts SET current_balance = 0 WHERE current_balance != 0;
    COMMIT;
  `);
}
