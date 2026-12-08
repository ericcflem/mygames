import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { findMatch, findRoute, lineClear, playableCount } from "./path";
import { emptyBoard } from "./board";
import type { Cell } from "./types";

function boardFrom(rows: string[]): Cell[][] {
  const innerR = rows.length;
  const innerC = rows[0]!.length;
  const b = emptyBoard(innerR, innerC);
  for (let r = 0; r < innerR; r++) {
    for (let c = 0; c < innerC; c++) {
      const ch = rows[r]![c]!;
      b[r + 1][c + 1] = ch === "." ? null : ch.charCodeAt(0) - 64;
    }
  }
  return b;
}

describe("lineClear", () => {
  it("allows adjacent cells", () => {
    const b = boardFrom(["AA", ".."]);
    assert.equal(lineClear(b, { r: 1, c: 1 }, { r: 1, c: 2 }), true);
  });

  it("blocks when a tile sits between", () => {
    const b = boardFrom(["ABA"]);
    assert.equal(lineClear(b, { r: 1, c: 1 }, { r: 1, c: 3 }), false);
  });

  it("clears through empty cells", () => {
    const b = boardFrom(["A.A"]);
    assert.equal(lineClear(b, { r: 1, c: 1 }, { r: 1, c: 3 }), true);
  });
});

describe("findRoute", () => {
  it("connects with zero turns on a clear row", () => {
    const b = boardFrom(["A.A", "..."]);
    const path = findRoute(b, { r: 1, c: 1 }, { r: 1, c: 3 });
    assert.deepEqual(path, [
      { r: 1, c: 1 },
      { r: 1, c: 3 },
    ]);
  });

  it("connects with one turn (L)", () => {
    const b = boardFrom(["A..", "..A"]);
    const path = findMatch(b, { r: 1, c: 1 }, { r: 2, c: 3 });
    assert.ok(path);
    assert.equal(path!.length, 3);
  });

  it("connects with two turns around a block via padding", () => {
    const b = boardFrom(["A#A"]);
    const path = findMatch(b, { r: 1, c: 1 }, { r: 1, c: 3 });
    assert.ok(path, "should route around the board edge");
    assert.ok(path!.length >= 3);
    assert.ok(path!.length <= 4);
  });

  it("rejects different types", () => {
    const b = boardFrom(["AB"]);
    assert.equal(findMatch(b, { r: 1, c: 1 }, { r: 1, c: 2 }), null);
  });

  it("rejects a three-turn-only geometry inside a tight well", () => {
    const b = boardFrom(["A.B.", "####", "B..A"]);
    assert.equal(findMatch(b, { r: 1, c: 1 }, { r: 3, c: 4 }), null);
  });

  it("connects two tiles using a U through the top padding", () => {
    const b = boardFrom(["A#A", "###"]);
    const path = findMatch(b, { r: 1, c: 1 }, { r: 1, c: 3 });
    assert.ok(path);
    assert.equal(path![0]!.r, 1);
    assert.equal(path![path!.length - 1]!.r, 1);
  });
});

describe("playableCount", () => {
  it("counts each currently connectable pair", () => {
    const adjacent = boardFrom(["AA", "BB"]);
    assert.equal(playableCount(adjacent), 2);
    const blocked = boardFrom(["AB"]);
    assert.equal(playableCount(blocked), 0);
    const around = boardFrom(["A.A"]);
    assert.equal(playableCount(around), 1);
  });
});
