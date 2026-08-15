import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildDefaultSeedData } from "./default-seed";

describe("buildDefaultSeedData", () => {
  it("includes recent monthly cashflow and a few transactions for the last two months", () => {
    const data = buildDefaultSeedData();

    assert.ok(data.recurringItems.length >= 3, "expected recurring sample entries");
    assert.ok(data.transactions.length >= 4, "expected recent transaction samples");

    const firstDate = data.transactions[0]?.date;
    const lastDate = data.transactions.at(-1)?.date;

    assert.ok(firstDate, "expected a sample transaction date");
    assert.ok(lastDate, "expected a sample transaction date");
    assert.ok(firstDate <= lastDate, "dates should be in order");
  });
});
