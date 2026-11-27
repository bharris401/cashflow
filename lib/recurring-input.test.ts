import assert from "node:assert/strict";
import { it } from "node:test";
import { recurringInputSchema } from "./recurring-input";
import { buildForecast } from "./forecast";

const input = { name: "Rent", type: "expense", amount: 100, amountType: "set", startDate: "2026-11-01", recurrence: "monthly", dueDay: 1 };

it("validates schedule changes and preserves overridden occurrences", () => {
  const updated = recurringInputSchema.parse({ ...input, amount: 150, dueDay: 5 });
  const entries = buildForecast([
    { ...updated, id: "rent", skippedDates: ["2026-11-05"] },
    { id: "actual-rent", name: "Adjusted rent", type: "expense", amount: 120, startDate: "2026-11-05", recurrence: "one-time" },
  ], "2026-11-01", "2027-01-31");
  assert.deepEqual(entries.map(({ date, amount }) => ({ date, amount })), [
    { date: "2026-11-05", amount: 120 }, { date: "2026-12-05", amount: 150 }, { date: "2027-01-05", amount: 150 },
  ]);
  for (const change of [{ amount: -1 }, { dueDay: 32 }, { startDate: "2026-02-30" }, { name: " " }, { recurrence: "daily" }]) {
    assert.equal(recurringInputSchema.safeParse({ ...input, ...change }).success, false);
  }
});
