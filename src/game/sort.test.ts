import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CAP, canPour, dealSort, isComplete, isWon, pour, topRun } from "./sort";

describe("sort", () => {
  it("reads a top run", () => {
    assert.deepEqual(topRun([1, 1, 2, 2]), { color: 2, n: 2 });
    assert.deepEqual(topRun([]), { color: 0, n: 0 });
  });

  it("pours a matching run until the tube is full", () => {
    const next = pour([[1, 1, 1], [2, 1], []], 0, 1)!;
    assert.equal(next.moved, 2);
    assert.deepEqual(next.tubes[0], [1]);
    assert.deepEqual(next.tubes[1], [2, 1, 1, 1]);
  });

  it("rejects a clash or a full dest", () => {
    assert.equal(canPour([1], [2], CAP), false);
    assert.equal(canPour([1], [1, 1, 1, 1], CAP), false);
    assert.equal(pour([[1], [2]], 0, 1), null);
  });

  it("wins when every tube is empty or a single color", () => {
    assert.equal(isWon([[1, 1, 1, 1], [2, 2, 2, 2], []]), true);
    assert.equal(isWon([[1, 1, 1], [2, 2, 2, 2], [1]]), false);
    assert.equal(isComplete([3, 3, 3, 3]), true);
  });

  it("deals a scrambled solvable-style board", () => {
    for (const diff of ["easy", "medium", "hard"] as const) {
      const p = dealSort(diff, () => 0.37);
      assert.equal(p.tubes.length, p.colors + 2);
      const counts = new Map<number, number>();
      for (const t of p.tubes) {
        assert.ok(t.length <= CAP);
        for (const c of t) counts.set(c, (counts.get(c) ?? 0) + 1);
      }
      for (let c = 1; c <= p.colors; c++) assert.equal(counts.get(c), CAP);
      assert.equal(isWon(p.tubes), false);
    }
  });

  it("a dealt board has a legal pour", () => {
    const p = dealSort("easy", () => 0.2);
    let found = false;
    for (let s = 0; s < p.tubes.length && !found; s++) {
      for (let d = 0; d < p.tubes.length && !found; d++) {
        if (pour(p.tubes, s, d)) found = true;
      }
    }
    assert.equal(found, true);
  });
});
