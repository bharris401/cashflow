import assert from "node:assert/strict";
import { it } from "node:test";
import initSqlJs from "sql.js/dist/sql-asm.js";
import { migrateEntryColors } from "./entry-color-migration";

it("upgrades existing entries without losing data and preserves chosen colors on repeated startup", async () => {
  const SQL = await initSqlJs();
  const sqlite = new SQL.Database();
  sqlite.exec("CREATE TABLE transactions (id TEXT); CREATE TABLE recurring_items (id TEXT); INSERT INTO transactions VALUES ('rent'); INSERT INTO recurring_items VALUES ('pay');");
  migrateEntryColors(sqlite);
  assert.deepEqual(sqlite.exec("SELECT * FROM transactions")[0].values, [["rent", "none"]]);
  assert.deepEqual(sqlite.exec("SELECT * FROM recurring_items")[0].values, [["pay", "none"]]);
  sqlite.exec("UPDATE transactions SET background_color = 'blue'");
  migrateEntryColors(sqlite);
  assert.equal(sqlite.exec("SELECT background_color FROM transactions")[0].values[0][0], "blue");
});
