import assert from "node:assert/strict";
import { it } from "node:test";
import { buildForecast } from "./forecast";
import { buildForecastDays } from "./forecast-days";

it("includes leap days and carries the final daily balance across empty days and months", () => {
  const entries = buildForecast([
    { id: "pay", name: "Pay", type: "income", amount: 100, startDate: "2028-02-29", recurrence: "one-time" },
    { id: "bill", name: "Bill", type: "expense", amount: 20, startDate: "2028-02-29", recurrence: "one-time" },
  ], "2028-02-01", "2028-03-31", 50);
  const days = buildForecastDays(entries, "2028-02-01", "2028-03-31", 50);
  assert.equal(days.length, 60);
  assert.equal(days[0].balance, 50);
  assert.equal(days[27].balance, 50);
  assert.equal(days[28].date, "2028-02-29");
  assert.equal(days[28].entries.length, 2);
  assert.equal(days[28].balance, 130);
  assert.equal(days[29].balance, 130);
  assert.equal(days.at(-1)?.balance, 130);
});
