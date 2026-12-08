import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyAutoClear,
  countSolutions,
  cycleCell,
  deduce,
  emptyMarks,
  generatePuzzle,
  isWon,
  markXs,
  mulberry32,
  neighbors8,
} from "./crowns.ts";

describe("crowns", () => {
  it("places non-touching crowns, one per row/col/region, uniquely", () => {
    const p = generatePuzzle("easy", mulberry32(42));
    assert.equal(p.n, 6);
    assert.equal(p.solution.length, 6);
    const used = new Set(p.solution);
    assert.equal(used.size, 6);
    for (let r = 1; r < 6; r++) {
      assert.ok(Math.abs(p.solution[r]! - p.solution[r - 1]!) >= 2);
    }
    const spots = p.solution.map((c, r) => r * 6 + c);
    const regs = new Set(spots.map((i) => p.regions[i]));
    assert.equal(regs.size, 6);
    assert.equal(countSolutions(p.regions, 6, 2), 1);
  });

  it("easy boards are fully human-deducible", () => {
    const p = generatePuzzle("easy", mulberry32(7));
    const d = deduce(6, p.regions, emptyMarks(6));
    assert.equal(d.complete, true);
    assert.equal(d.invalid, false);
    const marks = d.marks;
    assert.equal(isWon(6, p.regions, marks), true);
  });

  it("auto-clear marks the row, column, region, and neighbors", () => {
    const n = 4;
    const regions = [
      0, 0, 1, 1,
      0, 2, 2, 1,
      3, 2, 2, 1,
      3, 3, 3, 1,
    ];
    const at = 1 * 4 + 1; // region 2
    let marks = emptyMarks(n);
    marks[at] = 2;
    marks = applyAutoClear(n, regions, marks, at);
    assert.equal(marks[at], 2);
    for (let c = 0; c < n; c++) if (c !== 1) assert.equal(marks[1 * n + c], 1);
    for (let r = 0; r < n; r++) if (r !== 1) assert.equal(marks[r * n + 1], 1);
    for (const [rr, cc] of neighbors8(n, 1, 1)) assert.equal(marks[rr * n + cc], 1);
  });

  it("a tap toggles empty and X, and does not plant a crown", () => {
    const n = 3;
    const regions = [0, 1, 2, 0, 1, 2, 0, 1, 2];
    let marks = emptyMarks(n);
    marks = cycleCell(n, regions, marks, 0, false);
    assert.equal(marks[0], 1);
    marks = cycleCell(n, regions, marks, 0, false);
    assert.equal(marks[0], 0);
    marks[0] = 2;
    marks = cycleCell(n, regions, marks, 0, true);
    assert.equal(marks[0], 0);
  });

  it("markXs fills only empty cells", () => {
    const marks = [0, 1, 2, 0] as const;
    const next = markXs([...marks], [0, 1, 2, 3, 99]);
    assert.deepEqual(next, [1, 1, 2, 1]);
  });

  it("generates a medium unique board", () => {
    const p = generatePuzzle("medium", mulberry32(99));
    assert.equal(p.n, 8);
    assert.equal(countSolutions(p.regions, 8, 2), 1);
  });
});
