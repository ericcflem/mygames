import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Rank, Suit } from "./klondike";
import {
  START_BANK,
  addChip,
  canDouble,
  canHit,
  canSplit,
  canStand,
  dealRound,
  dealerHit,
  dealerShouldHit,
  doubleDown,
  freshTable,
  handValue,
  hit,
  isBlackjack,
  isBust,
  nextRound,
  setBet,
  split,
  stand,
  type BjCard,
  type BjTable,
} from "./blackjack";

function C(suit: Suit, rank: Rank, id = 1, faceUp = true): BjCard {
  return { id, suit, rank, faceUp };
}

function dealWith(ranks: Rank[], extra: Partial<BjTable> = {}): BjTable {
  const t = freshTable();
  const stackedCards: BjCard[] = [];
  let id = 1;
  for (const rank of ranks) stackedCards.push(C("spades", rank, id++));
  stackedCards.reverse();
  const pad: BjCard[] = [];
  for (let i = 0; i < 80; i++) pad.push(C("clubs", ((i % 13) + 1) as Rank, 1000 + i));
  t.shoe = [...pad, ...stackedCards];
  Object.assign(t, extra);
  return dealRound(t, () => 0.4);
}

describe("blackjack values", () => {
  it("counts faces as 10 and aces as 1 or 11", () => {
    assert.deepEqual(handValue([C("spades", 1), C("hearts", 10)]), { total: 21, soft: true });
    assert.deepEqual(handValue([C("spades", 1), C("hearts", 6)]), { total: 17, soft: true });
    assert.deepEqual(handValue([C("spades", 1), C("hearts", 6), C("clubs", 10)]), { total: 17, soft: false });
    assert.equal(isBlackjack([C("spades", 1), C("hearts", 13)]), true);
    assert.equal(isBlackjack([C("spades", 1), C("hearts", 10), C("clubs", 10)]), false);
    assert.equal(isBust([C("spades", 10), C("hearts", 10), C("clubs", 2)]), true);
  });

  it("stands the dealer on 17 including a soft 17", () => {
    assert.equal(dealerShouldHit([C("spades", 1), C("hearts", 6)]), false);
    assert.equal(dealerShouldHit([C("spades", 10), C("hearts", 6)]), true);
    assert.equal(dealerShouldHit([C("spades", 10), C("hearts", 7)]), false);
  });
});

describe("blackjack deal", () => {
  it("pays 3:2 on a player blackjack", () => {
    const t = dealWith([1, 9, 13, 5]);
    assert.equal(t.phase, "settle");
    assert.equal(t.results[0], "blackjack");
    assert.equal(t.bank, START_BANK + 15);
    assert.equal(isBlackjack(t.hands[0]!.cards), true);
  });

  it("pushes when both have blackjack", () => {
    const t = dealWith([1, 1, 13, 13]);
    assert.equal(t.phase, "settle");
    assert.equal(t.results[0], "push");
    assert.equal(t.bank, START_BANK);
  });

  it("takes the bet and peeks a dealer blackjack", () => {
    const t = dealWith([8, 1, 9, 13]);
    assert.equal(t.phase, "settle");
    assert.equal(t.results[0], "lose");
    assert.equal(t.bank, START_BANK - 10);
    assert.equal(t.holeUp, true);
  });

  it("lets the player act when nobody has blackjack", () => {
    const t = dealWith([8, 10, 9, 7]);
    assert.equal(t.phase, "player");
    assert.equal(canHit(t), true);
    assert.equal(canStand(t), true);
    assert.equal(canDouble(t), true);
    assert.equal(canSplit(t), false);
    assert.equal(t.bank, START_BANK - 10);
  });
});

describe("blackjack play", () => {
  it("busts a hit over 21 and skips extra dealer cards", () => {
    let t = dealWith([10, 10, 9, 7, 5]);
    t = hit(t, () => 0);
    assert.equal(t.hands[0]!.cards.length, 3);
    assert.equal(isBust(t.hands[0]!.cards), true);
    assert.equal(t.phase, "dealer");
    t = dealerHit(t, () => 0);
    assert.equal(t.phase, "settle");
    assert.equal(t.results[0], "bust");
    assert.equal(t.dealer.length, 2);
  });

  it("doubles: one extra card, double the bet, then done", () => {
    let t = dealWith([5, 10, 6, 7, 10]);
    assert.equal(canDouble(t), true);
    t = doubleDown(t, () => 0);
    assert.equal(t.hands[0]!.bet, 20);
    assert.equal(t.hands[0]!.cards.length, 3);
    assert.equal(t.phase, "dealer");
    t = dealerHit(t, () => 0);
    t = dealerHit(t, () => 0);
    assert.equal(t.phase, "settle");
    assert.equal(t.results[0], "win");
    assert.equal(t.bank, START_BANK + 20);
  });

  it("splits a pair once and deals one extra card to each", () => {
    let t = dealWith([8, 10, 8, 7, 3, 2]);
    assert.equal(canSplit(t), true);
    t = split(t, () => 0);
    assert.equal(t.hands.length, 2);
    assert.equal(t.hands[0]!.cards.map((c) => c.rank).join(","), "8,3");
    assert.equal(t.hands[1]!.cards.map((c) => c.rank).join(","), "8,2");
    assert.equal(t.bank, START_BANK - 20);
    assert.equal(canSplit(t), false);
    t = stand(t);
    t = stand(t);
    assert.equal(t.phase, "dealer");
  });

  it("gives split aces one card each and goes to the dealer", () => {
    let t = dealWith([1, 9, 1, 7, 9, 5]);
    t = split(t, () => 0);
    assert.equal(t.hands.length, 2);
    assert.ok(t.hands.every((h) => h.done && h.cards.length === 2));
    assert.equal(t.phase, "dealer");
    assert.equal(isBlackjack(t.hands[0]!.cards), false);
  });

  it("does not split 10 and jack", () => {
    const t = dealWith([10, 9, 11, 7]);
    assert.equal(canSplit(t), false);
  });

  it("hits a soft 17 dealer? no — stands", () => {
    let t = dealWith([10, 1, 7, 6]);
    t = stand(t);
    t = dealerHit(t, () => 0);
    assert.equal(t.phase, "settle");
    assert.equal(t.dealer.length, 2);
    assert.equal(t.results[0], "push");
  });

  it("dealer hits 16 and can bust", () => {
    let t = dealWith([10, 9, 9, 7, 10]);
    t = stand(t);
    t = dealerHit(t, () => 0);
    assert.equal(t.holeUp, true);
    t = dealerHit(t, () => 0);
    assert.equal(t.phase, "settle");
    assert.equal(t.results[0], "win");
    assert.equal(isBust(t.dealer), true);
  });

  it("clamps a chip add to the bank", () => {
    let t = freshTable(40);
    t = addChip(t, 100);
    assert.equal(t.bet, 40);
    t = setBet(t, 10);
    assert.equal(t.bet, 10);
  });

  it("starts the next round from settle", () => {
    let t = dealWith([1, 9, 13, 5]);
    assert.equal(t.phase, "settle");
    t = nextRound(t);
    assert.equal(t.phase, "bet");
    assert.equal(t.hands.length, 0);
    assert.equal(t.bet, 10);
  });
});
