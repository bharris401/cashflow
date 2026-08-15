import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildForecast, type ForecastItem } from "./forecast";

describe("buildForecast", () => {
  it("keeps a running balance and marks actual vs estimated values", () => {
    const items: ForecastItem[] = [
      {
        id: "rent",
        name: "Rent",
        type: "expense",
        amount: 1502.49,
        startDate: "2026-08-01",
        recurrence: "monthly",
        dueDay: 1,
        status: "estimated",
      },
      {
        id: "duke",
        name: "Duke",
        type: "expense",
        amount: 210,
        startDate: "2026-08-16",
        recurrence: "monthly",
        dueDay: 16,
        status: "actual",
      },
      {
        id: "paycheck",
        name: "Paycheck",
        type: "income",
        amount: 4200,
        startDate: "2026-08-15",
        recurrence: "monthly",
        dueDay: 15,
        status: "actual",
      },
    ];

    const forecast = buildForecast(items, "2026-08-01", "2026-09-30");
    const rentEntry = forecast.find((entry) => entry.name === "Rent");
    const paycheckEntry = forecast.find((entry) => entry.name === "Paycheck");

    assert.ok(rentEntry, "Rent entry should be generated");
    assert.ok(paycheckEntry, "Paycheck entry should be generated");
    assert.equal(rentEntry.status, "estimated");
    assert.equal(paycheckEntry.amount, 4200);
    assert.ok(Math.abs(paycheckEntry.balance - 2697.51) < 0.01);
  });

  it("uses starting balance and monthly due day when projecting entries", () => {
    const items: ForecastItem[] = [
      {
        id: "rent",
        name: "Rent",
        type: "expense",
        amount: 1500,
        startDate: "2026-08-15",
        recurrence: "monthly",
        dueDay: 1,
        amountType: "set",
      },
      {
        id: "paycheck",
        name: "Paycheck",
        type: "income",
        amount: 3000,
        startDate: "2026-08-15",
        recurrence: "monthly",
        dueDay: 15,
        amountType: "set",
      },
    ];

    const forecast = buildForecast(items, "2026-08-01", "2026-09-30", 250);

    assert.deepEqual(
      forecast.map((entry) => [entry.name, entry.date, entry.balance]),
      [
        ["Paycheck", "2026-08-15", 3250],
        ["Rent", "2026-09-01", 1750],
        ["Paycheck", "2026-09-15", 4750],
      ],
    );
  });

  it("projects biweekly items from the start date anchor", () => {
    const items: ForecastItem[] = [
      {
        id: "paycheck",
        name: "Paycheck",
        type: "income",
        amount: 2000,
        startDate: "2026-08-07",
        recurrence: "biweekly",
        amountType: "set",
      },
    ];

    const forecast = buildForecast(items, "2026-08-01", "2026-09-15");

    assert.deepEqual(
      forecast.map((entry) => entry.date),
      ["2026-08-07", "2026-08-21", "2026-09-04"],
    );
  });
});
