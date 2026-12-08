import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyWordFinish, defaultWord } from "./persist";
import { applyBackspace, betterMark, emptySlots, evaluateGuess, nextEmptySlot, slotsWord } from "./word";
import { WORDS, isWord, pickWord } from "./word-list";

describe("evaluateGuess", () => {
  it("marks greens, golds, and misses", () => {
    assert.deepEqual(evaluateGuess("crane", "crane"), [
      "correct",
      "correct",
      "correct",
      "correct",
      "correct",
    ]);
    assert.deepEqual(evaluateGuess("crate", "crane"), [
      "correct",
      "correct",
      "correct",
      "absent",
      "correct",
    ]);
    assert.deepEqual(evaluateGuess("trace", "crate"), [
      "present",
      "correct",
      "correct",
      "present",
      "correct",
    ]);
  });

  it("does not reuse a letter twice", () => {
    assert.deepEqual(evaluateGuess("aaaaa", "abate"), [
      "correct",
      "absent",
      "correct",
      "absent",
      "absent",
    ]);
  });
});

describe("word list", () => {
  it("is five-letter words only", () => {
    assert.ok(WORDS.length > 400);
    assert.ok(WORDS.every((w) => w.length === 5));
    assert.equal(isWord("crane"), true);
    assert.equal(isWord("flick"), true);
    assert.equal(isWord("rated"), true);
    assert.equal(isWord("rates"), true);
    assert.equal(isWord("zzzzz"), false);
    assert.equal(pickWord(() => 0), WORDS[0]);
  });
});

describe("slots", () => {
  it("joins a full row and rejects holes", () => {
    assert.equal(slotsWord(["c", "r", "a", "n", "e"]), "crane");
    assert.equal(slotsWord(["c", "", "a", "n", "e"]), null);
    assert.equal(slotsWord(emptySlots()), null);
  });

  it("advances to the next empty square, wrapping around", () => {
    assert.equal(nextEmptySlot(["c", "", "", "", ""], 0), 1);
    assert.equal(nextEmptySlot(["c", "r", "", "n", "e"], 0), 2);
    assert.equal(nextEmptySlot(["c", "r", "a", "n", ""], 3), 4);
    assert.equal(nextEmptySlot(["", "r", "a", "n", "e"], 4), 0);
    assert.equal(nextEmptySlot(["c", "r", "a", "n", "e"], 2), 2);
  });

  it("backspaces the selected square, then the one before it", () => {
    assert.deepEqual(applyBackspace(["c", "r", "a", "", ""], 2), { slots: ["c", "r", "", "", ""], cursor: 2 });
    assert.deepEqual(applyBackspace(["c", "r", "", "", ""], 2), { slots: ["c", "", "", "", ""], cursor: 1 });
    assert.deepEqual(applyBackspace(["", "", "", "", ""], 0), { slots: ["", "", "", "", ""], cursor: 0 });
  });
});

describe("betterMark", () => {
  it("keeps the strongest color", () => {
    assert.equal(betterMark("absent", "present"), "present");
    assert.equal(betterMark("present", "correct"), "correct");
    assert.equal(betterMark("correct", "present"), "correct");
  });
});

describe("applyWordFinish", () => {
  it("counts a three-guess win and grows the streak", () => {
    const a = applyWordFinish(defaultWord, true, 3);
    assert.equal(a.games, 1);
    assert.equal(a.wins, 1);
    assert.equal(a.byGuess[2], 1);
    assert.equal(a.streak, 1);
    const b = applyWordFinish(a, false, 6);
    assert.equal(b.games, 2);
    assert.equal(b.misses, 1);
    assert.equal(b.streak, 0);
    assert.equal(b.bestStreak, 1);
  });
});
