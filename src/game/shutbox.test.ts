import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  combinations,
  dieCount,
  hasMove,
  highShut,
  newOpen,
  remainingSum,
  selectionOk,
  shutTiles,
} from "./shutbox";

describe("shutbox", () => {
  it("starts with 1-9 open and sums to 45", () => {
    const open = newOpen();
    assert.equal(remainingSum(open), 45);
    assert.equal(dieCount(open, 9), 2);
  });

  it("starts a 12-lid box summing to 78 and always uses two dice", () => {
    const open = newOpen(12);
    assert.equal(remainingSum(open), 78);
    assert.equal(dieCount(open, 12), 2);
    const afterHigh = shutTiles(open, [7, 8, 9, 10, 11, 12])!;
    assert.equal(dieCount(afterHigh, 12), 2);
  });

  it("finds combinations for a roll of 8", () => {
    const combos = combinations(newOpen(), 8).map((c) => c.join("+")).sort();
    assert.ok(combos.includes("8"));
    assert.ok(combos.includes("1+7"));
    assert.ok(combos.includes("3+5"));
    assert.ok(combos.includes("1+2+5"));
  });

  it("uses one die after 7, 8, and 9 are shut on a 9-lid box", () => {
    let open = newOpen(9);
    open = shutTiles(open, [7, 8, 9])!;
    assert.equal(highShut(open), true);
    assert.equal(dieCount(open, 9), 1);
  });

  it("can shut a 12 with the 12 lid", () => {
    const open = newOpen(12);
    assert.equal(selectionOk(open, [12], 12), true);
    assert.equal(hasMove(open, 12), true);
    assert.ok(combinations(open, 12).some((c) => c.join("+") === "12"));
  });

  it("rejects a selection that is not the roll", () => {
    const open = newOpen();
    assert.equal(selectionOk(open, [1, 2], 8), false);
    assert.equal(selectionOk(open, [3, 5], 8), true);
    assert.equal(hasMove(open, 12), true);
  });
});
