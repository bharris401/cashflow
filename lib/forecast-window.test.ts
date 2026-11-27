import assert from "node:assert/strict";
import { it } from "node:test";
import { buildForecast, type ForecastItem } from "./forecast";
import { forecastBalanceAnchor, windowOpeningBalance } from "./forecast-window";
import { buildForecastDays } from "./forecast-days";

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

it("adding an entry changes only its date and later balances, even before the current month", () => {
  const before: ForecastItem[] = [
    { id: "pay", name: "Pay", type: "income", amount: 500, recurrence: "one-time", startDate: "2026-11-05" },
  ];
  const added: ForecastItem = { id: "bill", name: "Bill", type: "expense", amount: 80, recurrence: "one-time", startDate: "2026-10-30" };
  const project = (items: ForecastItem[], start: string, end: string) => {
    const anchor = forecastBalanceAnchor(items, "2026-11-01");
    const opening = windowOpeningBalance(items, anchor, start, 1000);
    return buildForecastDays(buildForecast(items, start, end, opening), start, end, opening);
  };
  const original = project(before, "2026-10-27", "2026-11-10");
  const updated = project([...before, added], "2026-10-27", "2026-11-10");
  for (let i = 0; i < original.length; i++) {
    assert.equal(updated[i].balance, original[i].balance - (original[i].date >= added.startDate ? 80 : 0), original[i].date);
  }
  // Scrolling past the new entry retains its effect on the opening balance.
  assert.equal(project([...before, added], "2026-11-07", "2026-11-10")[0].balance, 1420);
});

it("adding future income leaves prior days unchanged and increases following days", () => {
  const added: ForecastItem = { id: "pay", name: "Pay", type: "income", amount: 200, recurrence: "one-time", startDate: "2026-12-02" };
  const anchor = forecastBalanceAnchor([added], "2026-11-01");
  const opening = windowOpeningBalance([added], anchor, "2026-11-27", 1000);
  const days = buildForecastDays(buildForecast([added], "2026-11-27", "2026-12-05", opening), "2026-11-27", "2026-12-05", opening);
  for (const day of days) assert.equal(day.balance, day.date < added.startDate ? 1000 : 1200);
});
