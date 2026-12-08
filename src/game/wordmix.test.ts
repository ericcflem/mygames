import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  answerColCount,
  canSpell,
  dealMix,
  isMixWord,
  packAnswerColumns,
  sizeAtProgress,
  sortAnswerWords,
  subwords,
} from "./wordmix";

describe("wordmix", () => {
  it("spells subwords from a bank of letters", () => {
    assert.equal(canSpell("cat", "cat"), true);
    assert.equal(canSpell("act", "cat"), true);
    assert.ok(isMixWord("cats"));
    assert.ok(subwords("cat").includes("act"));
  });

  it("deals a puzzle of the requested size with sorted unique words", () => {
    for (const size of [3, 4, 5, 6, 7] as const) {
      const p = dealMix(size, () => 0.37);
      assert.equal(p.letters.length, size);
      assert.equal(p.pangram.length, size);
      assert.ok(p.words.includes(p.pangram));
      assert.ok(p.words.length >= 2);
      assert.deepEqual(p.words, sortAnswerWords(p.words));
      assert.equal(new Set(p.words).size, p.words.length);
      for (const w of p.words) {
        assert.ok(isMixWord(w));
        assert.ok(canSpell(w, p.pangram));
      }
    }
  });

  it("packs twelve words into three even columns", () => {
    const words = ["ache", "each", "hate", "heat", "earth", "hater", "heart", "rathe", "ha", "at", "tea", "tare"];
    const cols = packAnswerColumns(words, 3);
    assert.equal(cols.length, 3);
    assert.deepEqual(cols.map((c) => c.length), [4, 4, 4]);
    assert.deepEqual(cols.flat(), sortAnswerWords(words));
  });

  it("follows the letter ladder", () => {
    assert.equal(sizeAtProgress(0), 3);
    assert.equal(sizeAtProgress(2), 3);
    assert.equal(sizeAtProgress(3), 4);
    assert.equal(sizeAtProgress(5), 4);
    assert.equal(sizeAtProgress(6), 5);
    assert.equal(sizeAtProgress(9), 5);
    assert.equal(sizeAtProgress(10), 6);
    assert.equal(sizeAtProgress(14), 6);
    assert.equal(sizeAtProgress(15), 7);
    assert.equal(sizeAtProgress(40), 7);
  });

  it("picks two columns on a narrow board", () => {
    assert.equal(answerColCount(12, 2), 2);
    assert.equal(answerColCount(12, 3), 3);
    assert.equal(answerColCount(4, 3), 1);
  });
});
