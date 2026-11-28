import assert from "node:assert/strict";
import { it } from "node:test";
import { entryColorSchema } from "./entry-colors";
import { buildForecast } from "./forecast";
import { recurringInputSchema } from "./recurring-input";

it("validates saved colors and carries schedule colors into each forecast occurrence", () => {
  const input = { name: "Rent", type: "expense", amount: 100, amountType: "set", startDate: "2026-11-01", recurrence: "monthly" };
  const item = recurringInputSchema.parse({ ...input, backgroundColor: "purple" });
  const entries = buildForecast([{ ...item, id: "rent" }], "2026-11-01", "2027-01-31");
  assert.equal(entries.length, 3);
  assert.ok(entries.every((entry) => entry.backgroundColor === "purple"));
  assert.equal(recurringInputSchema.parse(input).backgroundColor, "none");
  assert.equal(entryColorSchema.safeParse("#ffffff").success, false);
  assert.equal(recurringInputSchema.safeParse({ ...input, backgroundColor: "unknown" }).success, false);
});
