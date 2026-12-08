import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyScore,
  emptyCard,
  grandTotal,
  isDicezee,
  pickCat,
  scoreCat,
  scoreOptions,
  upperBonus,
  type Dice,
} from "./dicezee";

describe("scoreCat", () => {
  it("scores upper, kinds, house, runs, and dicezee", () => {
    const d: Dice = [2, 2, 2, 5, 5];
    assert.equal(scoreCat(d, "twos", false), 6);
    assert.equal(scoreCat(d, "fullHouse", false), 25);
    assert.equal(scoreCat(d, "threeKind", false), 16);
    assert.equal(scoreCat([1, 2, 3, 4, 6], "smallStraight", false), 30);
    assert.equal(scoreCat([2, 3, 4, 5, 6], "largeStraight", false), 40);
    assert.equal(scoreCat([4, 4, 4, 4, 4], "dicezee", false), 50);
    assert.equal(scoreCat([4, 4, 4, 4, 4], "fullHouse", true), 25);
  });
});

describe("card totals", () => {
  it("adds the 63 bonus", () => {
    const card = emptyCard();
    card.scores.ones = 5;
    card.scores.twos = 8;
    card.scores.threes = 12;
    card.scores.fours = 16;
    card.scores.fives = 20;
    card.scores.sixes = 6;
    assert.equal(upperBonus(card), 35);
    card.scores.dicezee = 50;
    assert.equal(grandTotal(card), 5 + 8 + 12 + 16 + 20 + 6 + 35 + 50);
  });
});

describe("joker", () => {
  it("forces the matching upper box when Dicezee is already 50", () => {
    const card = emptyCard();
    card.scores.dicezee = 50;
    const dice: Dice = [3, 3, 3, 3, 3];
    const opts = scoreOptions(dice, card);
    assert.deepEqual(opts.map((o) => o.cat), ["threes"]);
    const next = applyScore(card, dice, "threes");
    assert.equal(next.scores.threes, 15);
    assert.equal(next.bonuses, 100);
  });
});

describe("bot pick", () => {
  it("takes a Dicezee", () => {
    const card = emptyCard();
    assert.equal(pickCat([6, 6, 6, 6, 6], card), "dicezee");
  });
});

describe("isDicezee", () => {
  it("needs five of a kind", () => {
    assert.equal(isDicezee([1, 1, 1, 1, 1]), true);
    assert.equal(isDicezee([1, 1, 1, 1, 2]), false);
  });
});
