import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isWin, scoreGuess } from "./code";

describe("codely", () => {
  it("counts exact pegs in place", () => {
    const m = scoreGuess([0, 1, 2, 3], [0, 1, 2, 3]);
    assert.deepEqual(m, { exact: 4, near: 0 });
    assert.equal(isWin(m), true);
  });

  it("counts right colors in the wrong slots", () => {
    const m = scoreGuess([1, 0, 3, 2], [0, 1, 2, 3]);
    assert.deepEqual(m, { exact: 0, near: 4 });
  });

  it("does not double-count a color", () => {
    const m = scoreGuess([0, 0, 0, 1], [0, 2, 2, 2]);
    assert.deepEqual(m, { exact: 1, near: 0 });
  });

  it("mixes exact and near", () => {
    const m = scoreGuess([0, 1, 1, 4], [0, 2, 1, 1]);
    assert.deepEqual(m, { exact: 2, near: 1 });
  });
});
