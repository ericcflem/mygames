import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { TRIVIA_BANK } from "./trivia-bank";
import { TRIVIA_CATS, TRIVIA_ROUND, asTriviaMode, catPct, dealRound, tallyAnswer, toQuestion } from "./trivia";

describe("trivia", () => {
  it("has a 50-question sample with 4 unique choices", () => {
    assert.ok(TRIVIA_BANK.length >= 50);
    for (const item of TRIVIA_BANK) {
      const set = new Set([item.a, ...item.w]);
      assert.equal(set.size, 4);
    }
  });

  it("deals a round of ten with the correct answer among the choices", () => {
    const round = dealRound(TRIVIA_ROUND, () => 0.3);
    assert.equal(round.length, TRIVIA_ROUND);
    for (const q of round) {
      assert.equal(q.choices[q.answer], TRIVIA_BANK.find((i) => i.id === q.id)?.a);
    }
  });

  it("deals a category round from only that category", () => {
    const round = dealRound(TRIVIA_ROUND, () => 0.2, "science");
    assert.equal(round.length, TRIVIA_ROUND);
    for (const q of round) {
      assert.equal(q.cat, "science");
    }
  });

  it("deals mixed rounds evenly across categories", () => {
    const ten = dealRound(TRIVIA_ROUND);
    assert.equal(new Set(ten.map((q) => q.cat)).size, TRIVIA_CATS.length);

    const twenty = dealRound(20);
    const counts = new Map<string, number>();
    for (const q of twenty) counts.set(q.cat, (counts.get(q.cat) ?? 0) + 1);
    assert.equal(counts.size, TRIVIA_CATS.length);
    for (const n of counts.values()) assert.equal(n, 2);
  });

  it("shuffles choice order", () => {
    const item = TRIVIA_BANK[0]!;
    const a = toQuestion(item, () => 0.1);
    const b = toQuestion(item, () => 0.9);
    assert.equal(a.choices[a.answer], item.a);
    assert.equal(b.choices[b.answer], item.a);
  });

  it("tallies answers per category", () => {
    const a = tallyAnswer({}, "science", true);
    const b = tallyAnswer(a, "science", false);
    const c = tallyAnswer(b, "history", true);
    assert.deepEqual(a.science, { asked: 1, correct: 1 });
    assert.deepEqual(b.science, { asked: 2, correct: 1 });
    assert.deepEqual(c.history, { asked: 1, correct: 1 });
    assert.equal(catPct(b.science), 50);
    assert.equal(catPct(undefined), null);
  });

  it("ignores a click event so Play again keeps the current mode", () => {
    const click = { type: "click", preventDefault() {} };
    assert.equal(asTriviaMode("run", "ten"), "run");
    assert.equal(asTriviaMode("ten", "run"), "ten");
    assert.equal(asTriviaMode("open", "ten"), "open");
    assert.equal(asTriviaMode(click, "run"), "run");
    assert.equal(asTriviaMode(click, "ten"), "ten");
    assert.equal(asTriviaMode(click, "open"), "open");
    assert.equal(asTriviaMode(undefined, "run"), "run");
    assert.equal(asTriviaMode(undefined, "open"), "open");
  });
});
