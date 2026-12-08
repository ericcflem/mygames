import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mulberry32 } from "./board";
import {
  BRIDGES_ORDER,
  applyHint,
  canLink,
  countAt,
  dealBridges,
  isWon,
  toggleBridge,
  type BridgesPuzzle,
} from "./bridges";

function linePuzzle(): BridgesPuzzle {
  return {
    rows: 3,
    cols: 5,
    islands: [
      { id: 0, r: 1, c: 0, need: 2 },
      { id: 1, r: 1, c: 2, need: 3 },
      { id: 2, r: 1, c: 4, need: 1 },
    ],
    solution: [
      { a: 0, b: 1, n: 2 },
      { a: 1, b: 2, n: 1 },
    ],
  };
}

function crossPuzzle(): BridgesPuzzle {
  return {
    rows: 3,
    cols: 3,
    islands: [
      { id: 0, r: 0, c: 1, need: 1 },
      { id: 1, r: 2, c: 1, need: 1 },
      { id: 2, r: 1, c: 0, need: 1 },
      { id: 3, r: 1, c: 2, need: 1 },
    ],
    solution: [
      { a: 0, b: 1, n: 1 },
      { a: 2, b: 3, n: 1 },
    ],
  };
}

describe("bridges rules", () => {
  it("cycles a bridge 0-1-2-0", () => {
    const p = linePuzzle();
    const one = toggleBridge(p, [], 0, 1);
    assert.ok(one);
    assert.equal(one!.length, 1);
    assert.equal(one![0]!.n, 1);
    const two = toggleBridge(p, one!, 0, 1);
    assert.equal(two![0]!.n, 2);
    const none = toggleBridge(p, two!, 0, 1);
    assert.equal(none!.length, 0);
  });

  it("rejects a crossing bridge", () => {
    const p = crossPuzzle();
    const vert = toggleBridge(p, [], 0, 1);
    assert.ok(vert);
    assert.equal(canLink(p, vert!, 2, 3), false);
    assert.equal(toggleBridge(p, vert!, 2, 3), null);
  });

  it("wins when numbers match and islands connect", () => {
    const p = linePuzzle();
    let edges = toggleBridge(p, [], 0, 1)!;
    edges = toggleBridge(p, edges, 0, 1)!;
    edges = toggleBridge(p, edges, 1, 2)!;
    assert.equal(isWon(p, edges), true);
    assert.equal(countAt(1, edges), 3);
  });

  it("hint fills a missing solution bridge", () => {
    const p = linePuzzle();
    const next = applyHint(p, []);
    assert.ok(next);
    assert.equal(next!.length, 1);
    const again = applyHint(p, next!);
    assert.ok(again);
    assert.equal(isWon(p, applyHint(p, again!)!), true);
  });

  it("hint removes a wrong bridge first", () => {
    const p = linePuzzle();
    const wrong = toggleBridge(p, [], 0, 2);
    assert.equal(wrong, null);
    const extra: BridgesPuzzle = {
      rows: 3,
      cols: 3,
      islands: [
        { id: 0, r: 0, c: 0, need: 1 },
        { id: 1, r: 0, c: 2, need: 1 },
        { id: 2, r: 2, c: 0, need: 1 },
      ],
      solution: [{ a: 0, b: 1, n: 1 }],
    };
    const hasWrong = toggleBridge(extra, [], 0, 2)!;
    const fixed = applyHint(extra, hasWrong);
    assert.ok(fixed);
    assert.equal(fixed!.length, 0);
  });
});

describe("bridges generator", () => {
  for (const diff of BRIDGES_ORDER) {
    it(`deals a valid ${diff} table`, () => {
      const puzzle = dealBridges(diff, mulberry32(20260828 + diff.length * 17));
      assert.ok(puzzle.islands.length >= 6, `${diff} too few islands`);
      assert.equal(isWon(puzzle, puzzle.solution), true);
      const keys = new Set(puzzle.islands.map((i) => `${i.r},${i.c}`));
      assert.equal(keys.size, puzzle.islands.length, `${diff} stacked islands`);
      const rowsUsed = new Set(puzzle.islands.map((i) => i.r));
      const colsUsed = new Set(puzzle.islands.map((i) => i.c));
      assert.ok(rowsUsed.has(0) && rowsUsed.has(puzzle.rows - 1), `${diff} empty border row`);
      assert.ok(colsUsed.has(0) && colsUsed.has(puzzle.cols - 1), `${diff} empty border col`);
      for (const isl of puzzle.islands) {
        assert.ok(isl.need >= 1 && isl.need <= 8);
        assert.equal(countAt(isl.id, puzzle.solution), isl.need);
      }
    });
  }

  it("deals distinct tables across seeds", () => {
    const a = dealBridges("easy", mulberry32(1));
    const b = dealBridges("easy", mulberry32(99));
    const sig = (p: BridgesPuzzle) => p.islands.map((i) => `${i.r}:${i.c}:${i.need}`).join(",");
    assert.notEqual(sig(a), sig(b));
  });
});
