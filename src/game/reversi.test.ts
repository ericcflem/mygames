import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BLACK, WHITE, count, cpuMove, flipsAt, legalMoves, play, startBoard } from "./reversi";

describe("reversi", () => {
  it("starts with the four center discs", () => {
    const b = startBoard();
    assert.equal(count(b, BLACK), 2);
    assert.equal(count(b, WHITE), 2);
    assert.deepEqual(legalMoves(b, BLACK).sort((a, c) => a - c), [19, 26, 37, 44]);
  });

  it("flips the sandwiched disc on the opening move", () => {
    const b = startBoard();
    assert.deepEqual(flipsAt(b, 19, BLACK), [27]);
    const next = play(b, 19, BLACK);
    assert.ok(next);
    assert.equal(next.board[19], BLACK);
    assert.equal(next.board[27], BLACK);
    assert.equal(count(next.board, BLACK), 4);
  });

  it("cpu always plays a legal square", () => {
    const b = startBoard();
    const m = cpuMove(b, BLACK, "medium", () => 0.3);
    assert.ok(m != null);
    assert.ok(legalMoves(b, BLACK).includes(m!));
  });
});
