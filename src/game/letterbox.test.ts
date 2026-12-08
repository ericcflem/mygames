import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BOX_GOAL,
  canStep,
  dealBox,
  hasChain,
  isBoxSpelling,
  isBoxWord,
  playableWords,
  sideOf,
} from "./letterbox";

describe("letterbox", () => {
  it("rejects two letters from the same side", () => {
    const p = { sides: ["abc", "def", "ghi", "jkl"] as [string, string, string, string] };
    assert.equal(sideOf(p, "a"), 0);
    assert.equal(canStep(p, "a", "b"), false);
    assert.equal(canStep(p, "a", "d"), true);
    assert.equal(isBoxSpelling(p, "adg"), true);
    assert.equal(isBoxSpelling(p, "ab"), false);
  });

  it("deals a board with a six-word chain", () => {
    const p = dealBox(() => 0.41);
    assert.equal(p.sides.join("").length, 12);
    assert.equal(new Set(p.sides.join("")).size, 12);
    const words = playableWords(p);
    assert.ok(words.length >= 20);
    assert.ok(hasChain(words, BOX_GOAL));
    assert.ok(isBoxWord(p, words[0]!));
  });
});
