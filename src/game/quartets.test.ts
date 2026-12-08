import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { QUARTET_PUZZLES } from "./quartets-data";
import { matchGroup, oneAway, pickPuzzle } from "./quartets";

describe("quartets", () => {
  it("loads unique sixteen-word puzzles", () => {
    assert.ok(QUARTET_PUZZLES.length >= 190);
    const ids = new Set(QUARTET_PUZZLES.map((p) => p.id));
    assert.equal(ids.size, QUARTET_PUZZLES.length);
    for (const p of QUARTET_PUZZLES) {
      const words = p.groups.flatMap((g) => g.words);
      assert.equal(p.groups.length, 4);
      assert.equal(new Set(words).size, 16);
      assert.deepEqual(
        p.groups.map((g) => g.difficulty).slice().sort(),
        [1, 2, 3, 4],
      );
    }
  });

  it("matches a group and detects one-away", () => {
    const p = QUARTET_PUZZLES[0]!;
    const g = p.groups[0]!;
    assert.equal(matchGroup(p, g.words)?.category, g.category);
    assert.equal(oneAway(p, [...g.words.slice(0, 3), "ZZZZ"]), true);
    assert.equal(oneAway(p, g.words), false);
  });

  it("picks unsolved puzzles first", () => {
    const solved = QUARTET_PUZZLES.slice(0, -1).map((p) => p.id);
    const p = pickPuzzle(solved, () => 0);
    assert.equal(p.id, QUARTET_PUZZLES[QUARTET_PUZZLES.length - 1]!.id);
  });
});
