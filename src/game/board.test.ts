import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { countTypes, emptyBoard, generateBoard, mulberry32 } from "./board";
import { hasAnyMove, occupiedCount } from "./path";
import { BOARD_SIZES, COLS, COPIES, ROWS, TYPE_COUNT } from "./types";

describe("generateBoard", () => {
  it("deals a 10×12 table with 30 kinds × 4 copies and a legal opening move", () => {
    const board = generateBoard();
    assert.equal(board.length, ROWS + 2);
    assert.equal(board[0]!.length, COLS + 2);
    assert.equal(occupiedCount(board), ROWS * COLS);
    const counts = countTypes(board);
    assert.equal(counts.size, TYPE_COUNT);
    for (const n of counts.values()) assert.equal(n, COPIES);
    assert.equal(hasAnyMove(board), true);
    for (const c of board[0]!) assert.equal(c, null);
  });

  it("deals a 4×4 first table with 8 pairs", () => {
    const spec = BOARD_SIZES.intro;
    const board = generateBoard(spec);
    assert.equal(occupiedCount(board), 16);
    assert.equal(board.length, spec.rows + 2);
    assert.equal(board[0]!.length, spec.cols + 2);
    const counts = countTypes(board);
    assert.equal(counts.size, spec.types);
    for (const n of counts.values()) assert.equal(n, spec.copies);
    assert.equal(hasAnyMove(board), true);
  });

  it("deals a 7×8 table with 28 pairs", () => {
    const spec = BOARD_SIZES.short;
    const board = generateBoard(spec);
    assert.equal(occupiedCount(board), 56);
    const counts = countTypes(board);
    assert.equal(counts.size, spec.types);
    for (const n of counts.values()) assert.equal(n, spec.copies);
    assert.equal(hasAnyMove(board), true);
  });

  it("is deterministic for a given seed", () => {
    const a = generateBoard(BOARD_SIZES.full, mulberry32(42));
    const b = generateBoard(BOARD_SIZES.full, mulberry32(42));
    assert.deepEqual(a, b);
  });

  it("keeps a padding ring of empty cells", () => {
    const b = emptyBoard(2, 2);
    assert.equal(b[0]![0], null);
    assert.equal(b[3]![3], null);
    assert.equal(occupiedCount(b), 0);
  });
});
