import assert from "node:assert/strict";
import { it } from "node:test";
import { buildForecast, type ForecastItem } from "./forecast";
import { windowOpeningBalance } from "./forecast-window";

const items: ForecastItem[] = [
  { id: "rent", name: "Rent", type: "expense", amount: 100, recurrence: "monthly", startDate: "2026-10-01", dueDay: 1 },
  { id: "pay", name: "Pay", type: "income", amount: 500, recurrence: "monthly", startDate: "2026-10-15", dueDay: 15 },
];

it("keeps balances consistent when the window moves forward and backward across months", () => {
  assert.equal(windowOpeningBalance(items, "2026-11-01", "2026-11-01", 1000), 1000);
  assert.equal(windowOpeningBalance(items, "2026-11-01", "2026-11-02", 1000), 900);
  assert.equal(windowOpeningBalance(items, "2026-11-01", "2026-10-01", 1000), 600);
  assert.equal(windowOpeningBalance(items, "2026-11-01", "2026-12-01", 1000), 1400);
  const opening = windowOpeningBalance(items, "2026-11-01", "2026-11-15", 1000);
  const shifted = buildForecast(items, "2026-11-15", "2026-12-14", opening);
  const original = buildForecast(items, "2026-11-01", "2026-11-30", 1000);
  assert.equal(shifted[0].balance, original.find((entry) => entry.date === "2026-11-15")?.balance);
});
