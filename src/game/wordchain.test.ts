import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CHAIN_PUZZLES } from "./wordchain-data";
import { CHAIN_LEN, isMatch, lockedStart, pickChain } from "./wordchain";

describe("wordchain", () => {
  it("loads unique seven-word chains", () => {
    assert.ok(CHAIN_PUZZLES.length >= 120);
    const ids = new Set(CHAIN_PUZZLES.map((p) => p.id));
    assert.equal(ids.size, CHAIN_PUZZLES.length);
    for (const p of CHAIN_PUZZLES) {
      assert.equal(p.words.length, CHAIN_LEN);
      assert.equal(new Set(p.words).size, CHAIN_LEN);
      for (let i = 0; i < p.words.length; i++) {
        const w = p.words[i]!;
        assert.match(w, /^[a-z]{3,10}$/);
        if (i > 0) {
          assert.equal(lockedStart(w), p.words[i]![0]);
        }
      }
    }
  });

  it("matches guesses without caring about case", () => {
    assert.equal(isMatch("Wheel", "wheel"), true);
    assert.equal(isMatch("wheel!", "wheel"), true);
    assert.equal(isMatch("house", "horse"), false);
  });

  it("picks unsolved chains first", () => {
    const solved = CHAIN_PUZZLES.slice(0, -1).map((p) => p.id);
    const p = pickChain(solved, () => 0);
    assert.equal(p.id, CHAIN_PUZZLES[CHAIN_PUZZLES.length - 1]!.id);
  });

  it("starts with the wagon chain", () => {
    assert.deepEqual(CHAIN_PUZZLES[0]!.words, [
      "wagon",
      "wheel",
      "house",
      "party",
      "animal",
      "cracker",
      "barrel",
    ]);
  });
});
