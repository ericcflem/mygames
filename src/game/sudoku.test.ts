import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { completeGrid, conflicts, generate, uniquePuzzle } from "./sudoku";

describe("completeGrid", () => {
  it("is a valid filled sudoku", () => {
    const g = completeGrid(() => 0.37);
    assert.equal(g.length, 81);
    assert.ok(g.every((n) => n >= 1 && n <= 9));
    assert.ok(!conflicts(g).some(Boolean));
  });
});

describe("generate", () => {
  it("makes a unique beginner puzzle", () => {
    const { puzzle, solution } = generate("beginner", () => 0.42);
    assert.equal(uniquePuzzle(puzzle), true);
    assert.ok(!conflicts(solution).some(Boolean));
    const clues = puzzle.filter((n) => n !== 0).length;
    assert.ok(clues >= 40);
    for (let i = 0; i < 81; i++) {
      if (puzzle[i]) assert.equal(puzzle[i], solution[i]);
    }
  });
});
