import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  chordAt,
  emptyBoard,
  flagCount,
  isCleared,
  openAt,
  placeMines,
  toggleFlag,
} from "./mines";

describe("mines", () => {
  it("places the asked number of mines and keeps the first click safe", () => {
    const base = emptyBoard(9, 9);
    const board = placeMines(base, 10, 4, 4, () => 0.2);
    const mines = board.flat().filter((c) => c.mine).length;
    assert.equal(mines, 10);
    assert.equal(board[4]![4]!.mine, false);
  });

  it("floods open zeros", () => {
    const base = emptyBoard(5, 5);
    const withMines = placeMines(base, 1, 0, 0, () => 0);
    const { board, hit } = openAt(withMines, 0, 0);
    assert.equal(hit, false);
    assert.ok(board.flat().filter((c) => c.open).length >= 1);
    assert.ok(board.every((row) => row.every((c) => !c.open || !c.mine)));
  });

  it("does not open a flagged cell", () => {
    let board = emptyBoard(3, 3);
    board = placeMines(board, 1, 0, 0, () => 0.9);
    board = toggleFlag(board, 1, 1);
    const res = openAt(board, 1, 1);
    assert.equal(res.board[1]![1]!.open, false);
    assert.equal(flagCount(res.board), 1);
  });

  it("chords when flags match the number", () => {
    const board = emptyBoard(3, 3);
    board[0]![0]!.mine = true;
    board[0]![0]!.flag = true;
    board[1]![1]!.adj = 1;
    board[1]![1]!.open = true;
    const res = chordAt(board, 1, 1);
    assert.equal(res.hit, false);
    assert.ok(res.board.flat().filter((c) => c.open).length >= 2);
  });

  it("wins when every safe cell is open", () => {
    const board = emptyBoard(2, 2);
    board[0]![0]!.mine = true;
    board[0]![1]!.open = true;
    board[1]![0]!.open = true;
    board[1]![1]!.open = true;
    assert.equal(isCleared(board), true);
  });
});
