import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  bidSettled,
  botBid,
  botDiscard,
  botPlay,
  botTrump,
  cardPoints,
  deal,
  legalPlays,
  makeDeck,
  nextBidder,
  pilePoints,
  power,
  scoreRound,
  trickWinner,
  canClaimRest,
  type RavenCard,
} from "./raven";

const suit = (suit: "purple" | "green" | "red" | "yellow", rank: 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14, id: number = rank): RavenCard => ({
  id,
  kind: "suit",
  suit,
  rank,
});
const bird: RavenCard = { id: 99, kind: "bird" };

describe("raven", () => {
  it("has 41 cards and 120 points", () => {
    const deck = makeDeck();
    assert.equal(deck.length, 41);
    assert.equal(pilePoints(deck), 120);
    assert.equal(cardPoints(bird), 20);
  });

  it("deals 9 each and a 5-card nest", () => {
    const { hands, nest } = deal(() => 0.31);
    assert.equal(hands.length, 4);
    assert.ok(hands.every((h) => h.length === 9));
    assert.equal(nest.length, 5);
  });

  it("requires following suit but allows the bird", () => {
    const hand = [suit("green", 6), suit("red", 14), bird];
    const lead = suit("green", 10);
    const legal = legalPlays(hand, lead, "red");
    assert.equal(legal.length, 2);
    assert.ok(legal.some((c) => c.kind === "bird"));
    assert.ok(legal.some((c) => c.kind === "suit" && c.suit === "green"));
  });

  it("forces the bird when trump is led and no other trump remains", () => {
    const hand = [suit("green", 6), bird];
    const lead = suit("red", 9);
    const legal = legalPlays(hand, lead, "red");
    assert.equal(legal.length, 1);
    assert.equal(legal[0]!.kind, "bird");
  });

  it("lets the bird beat the 14 of trump", () => {
    const plays = [
      { seat: 0 as const, card: suit("red", 14) },
      { seat: 1 as const, card: bird },
    ];
    assert.equal(trickWinner(plays, "red"), 1);
    assert.ok(power(bird, "red", "red") > power(suit("red", 14), "red", "red"));
  });

  it("sets the bidding team negative when they miss", () => {
    const miss = scoreRound({
      bid: 100,
      bidder: 0,
      captured: [[suit("green", 5)], [suit("red", 14), suit("purple", 10), bird]],
    });
    assert.equal(miss.made, false);
    assert.equal(miss.us, -100);
    assert.ok(miss.them > 0);
  });

  it("never returns a seat that has already passed", () => {
    const passed = [true, false, false, false];
    assert.equal(nextBidder(passed, 0), 1);
    assert.equal(nextBidder(passed, 3), 1);
    assert.equal(bidSettled(passed, 1, 80), false);
    assert.equal(bidSettled([true, false, true, true], 1, 80), true);
    assert.equal(nextBidder([true, false, true, true], 3), 1);
  });

  it("raises by five instead of jumping the bid", () => {
    const hand = [bird, suit("green", 14), suit("green", 13), suit("green", 12), suit("green", 10), suit("red", 14)];
    assert.equal(botBid(hand, 90, true), 95);
    assert.equal(botBid(hand, 70, false), 75);
  });

  it("feeds a 5 onto partner's raven instead of a 13 of trump", () => {
    const hand = [suit("green", 13), suit("green", 5), suit("red", 8)];
    const trick = [
      { seat: 0 as const, card: bird },
      { seat: 1 as const, card: suit("green", 8) },
    ];
    const play = botPlay(hand, bird, trick, "green", 2, true);
    assert.equal(play.kind, "suit");
    if (play.kind === "suit") assert.equal(play.rank, 5);
  });

  it("holds the raven when partner is already winning the trick", () => {
    const hand = [bird, suit("yellow", 5), suit("yellow", 10), suit("green", 14)];
    const trick = [
      { seat: 3 as const, card: suit("yellow", 8) },
      { seat: 0 as const, card: suit("green", 9) },
      { seat: 1 as const, card: suit("yellow", 11) },
    ];
    const play = botPlay(hand, trick[0]!.card, trick, "green", 2, true);
    assert.notEqual(play.kind, "bird");
  });

  it("names the long suit as trump and keeps the raven when discarding", () => {
    const hand = [
      bird,
      suit("green", 14),
      suit("green", 13),
      suit("green", 12),
      suit("green", 11),
      suit("green", 9),
      suit("green", 8),
      suit("red", 5),
      suit("yellow", 6),
      suit("yellow", 10),
      suit("purple", 7),
      suit("purple", 14),
      suit("red", 8),
      suit("red", 9),
    ];
    assert.equal(botTrump(hand), "green");
    const thrown = botDiscard(hand, "green");
    assert.equal(thrown.length, 5);
    assert.ok(thrown.every((c) => c.kind !== "bird"));
    assert.ok(thrown.every((c) => c.kind !== "suit" || c.suit !== "green"));
  });

  it("offers a claim when you have the remaining trump and they cannot beat any play", () => {
    const hands: RavenCard[][] = [
      [suit("green", 14, 1), suit("green", 13, 2)],
      [suit("yellow", 5, 3), suit("yellow", 6, 4)],
      [suit("green", 12, 5), suit("green", 11, 6)],
      [suit("yellow", 7, 7), suit("yellow", 8, 8)],
    ];
    assert.equal(
      canClaimRest({ hands, trick: [], trump: "green", toAct: 0, bidder: 0 }),
      true,
    );
  });

  it("does not claim when they can beat a low trump", () => {
    const hands: RavenCard[][] = [
      [suit("green", 5, 1), suit("green", 6, 2)],
      [suit("green", 14, 3), suit("yellow", 5, 4)],
      [suit("yellow", 6, 5), suit("yellow", 7, 6)],
      [suit("yellow", 8, 7), suit("yellow", 9, 8)],
    ];
    assert.equal(
      canClaimRest({ hands, trick: [], trump: "green", toAct: 0, bidder: 0 }),
      false,
    );
  });
});
