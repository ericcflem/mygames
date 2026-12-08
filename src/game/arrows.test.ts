import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DIFFS, DIFF_SPEC, STEP, canSlide, flyable, generate, headsFace, remaining, slideHit, tapPiece, unusedCells, type Board } from "./arrows";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function lastSegMatchesDir(board: Board) {
  for (const p of board.pieces) {
    assert.ok(p.cells.length >= 2, "arrow has a stem");
    const head = p.cells[p.cells.length - 1]!;
    const behind = p.cells[p.cells.length - 2]!;
    assert.equal(behind.r, head.r - STEP[p.dir].dr);
    assert.equal(behind.c, head.c - STEP[p.dir].dc);
  }
}

describe("arrows", () => {
  for (const diff of DIFFS) {
    it(`generates a full, solvable ${diff} board of long arrows`, () => {
      const spec = DIFF_SPEC[diff];
      for (let seed = 1; seed <= 5; seed++) {
        const board = generate(diff, rng(seed * 7919));
        lastSegMatchesDir(board);
        assert.equal(unusedCells(board), 0, "every cell is covered");
        const n = remaining(board);
        assert.ok(Math.abs(n - spec.n) <= spec.n * 0.2, `arrow count ${n}, want about ${spec.n}`);
        const short = board.pieces.filter((p) => p.cells.length <= 3).length;
        assert.ok(short <= 2, `too many short arrows: ${short}`);
        for (let i = 0; i < board.pieces.length; i++) {
          for (let j = i + 1; j < board.pieces.length; j++) {
            assert.equal(headsFace(board.pieces[i]!, board.pieces[j]!, board.rows, board.cols), false);
          }
        }
        assert.equal(new Set(board.pieces.map((p) => p.id)).size, n, "ids are unique");
        let b = board;
        let guard = 0;
        while (remaining(b) && guard++ < 400) {
          const opts = flyable(b);
          assert.ok(opts.length, "got stuck with paths left");
          const next = tapPiece(b, opts[0]!);
          assert.equal(next.kind, "fly");
          b = next.board;
        }
        assert.equal(remaining(b), 0);
      }
    });
  }

  it("bumps when another path blocks the slide", () => {
    const board = {
      rows: 1,
      cols: 4,
      pieces: [
        { id: 1, cells: [{ r: 0, c: 0 }], dir: "e" as const },
        { id: 2, cells: [{ r: 0, c: 2 }], dir: "w" as const },
      ],
    };
    assert.equal(canSlide(board, 1), false);
    assert.equal(tapPiece(board, 1).kind, "bump");
  });

  it("does not slide into its own body", () => {
    const board = {
      rows: 4,
      cols: 5,
      pieces: [
        {
          id: 1,
          cells: [
            { r: 3, c: 0 },
            { r: 2, c: 0 },
            { r: 1, c: 0 },
            { r: 1, c: 1 },
            { r: 1, c: 2 },
            { r: 2, c: 2 },
            { r: 2, c: 3 },
          ],
          dir: "w" as const,
        },
      ],
    };
    assert.equal(canSlide(board, 1), false);
    assert.equal(tapPiece(board, 1).kind, "bump");
  });

  it("does not slide when the head aims at its own tail", () => {
    const board: Board = {
      rows: 3,
      cols: 3,
      pieces: [
        {
          id: 1,
          cells: [
            { r: 2, c: 0 },
            { r: 1, c: 0 },
            { r: 0, c: 0 },
            { r: 0, c: 1 },
            { r: 0, c: 2 },
            { r: 1, c: 2 },
            { r: 2, c: 2 },
            { r: 2, c: 1 },
          ],
          dir: "w",
        },
      ],
    };
    assert.equal(canSlide(board, 1), false);
    assert.equal(tapPiece(board, 1).kind, "bump");
  });

  it("reports how far a blocked arrow can run before the hit", () => {
    const board: Board = {
      rows: 1,
      cols: 6,
      pieces: [
        { id: 1, cells: [{ r: 0, c: 0 }, { r: 0, c: 1 }], dir: "e" },
        { id: 2, cells: [{ r: 0, c: 4 }, { r: 0, c: 5 }], dir: "w" },
      ],
    };
    const hit = slideHit(board, 1);
    assert.equal(hit.kind, "block");
    if (hit.kind === "block") {
      assert.equal(hit.blockerId, 2);
      assert.equal(hit.steps, 2);
    }
  });
});
