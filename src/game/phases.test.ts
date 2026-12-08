import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  YOU,
  canHit,
  cardPoints,
  cpuTurn,
  dealPhases,
  discardCard,
  drawDiscard,
  drawPile,
  findPhase,
  isRun,
  isSet,
  layPhase,
  makeDeck,
  resolveSkip,
  sortHand,
  splitPhase,
  type Hue,
  type PhaseCard,
  type PhaseTable,
  type Rank,
} from "./phases";

function c(id: number, color: Hue | null, rank: Rank): PhaseCard {
  return { id, color, rank };
}

function hand(...cards: PhaseCard[]) {
  return cards;
}

describe("deck", () => {
  it("is 108 cards: 96 numbered, 4 skip, 8 wild", () => {
    const d = makeDeck();
    assert.equal(d.length, 108);
    assert.equal(d.filter((x) => x.rank === "wild").length, 8);
    assert.equal(d.filter((x) => x.rank === "skip").length, 4);
    assert.equal(d.filter((x) => typeof x.rank === "number").length, 96);
    for (const hue of ["red", "yellow", "green", "blue"] as const) {
      assert.equal(d.filter((x) => x.rank === "skip" && x.color === hue).length, 1);
      assert.equal(d.filter((x) => x.rank === "wild" && x.color === hue).length, 2);
    }
  });
});

describe("sortHand", () => {
  it("groups by rank across colors", () => {
    const cards = [
      c(1, "red", 7),
      c(2, "blue", 3),
      c(3, "yellow", 7),
      c(4, "green", "skip"),
      c(5, "red", "wild"),
    ];
    const byRank = sortHand(cards, "rank").map((x) => x.id);
    assert.deepEqual(byRank, [2, 1, 3, 4, 5]);
  });
});

describe("sets and runs", () => {
  it("accepts a set with wilds", () => {
    assert.equal(isSet([c(1, "red", 7), c(2, "blue", 7), c(3, null, "wild")]), true);
  });
  it("rejects mixed ranks", () => {
    assert.equal(isSet([c(1, "red", 7), c(2, "blue", 8), c(3, "green", 7)]), false);
  });
  it("accepts a same-color run with a wild gap", () => {
    assert.equal(isRun([c(1, "red", 3), c(2, "red", 5), c(3, "red", 6), c(4, null, "wild")]), true);
  });
  it("rejects wrapping 12 to 1", () => {
    assert.equal(isRun([c(1, "red", 11), c(2, "red", 12), c(3, "red", 1), c(4, "red", 2)]), false);
  });
  it("rejects skip in a phase", () => {
    assert.equal(isSet([c(1, "red", 4), c(2, "blue", 4), c(3, "red", "skip")]), false);
  });
});

describe("phase 1", () => {
  it("finds two sets of 3", () => {
    const h = hand(
      c(1, "red", 4),
      c(2, "blue", 4),
      c(3, "green", 4),
      c(4, "red", 9),
      c(5, "yellow", 9),
      c(6, null, "wild"),
      c(7, "blue", 1),
    );
    const found = findPhase(h, 1);
    assert.ok(found);
    assert.equal(found!.length, 2);
  });
  it("lays from a selected split", () => {
    const cards = [c(1, "red", 2), c(2, "blue", 2), c(3, "green", 2), c(4, "red", 5), c(5, "blue", 5), c(6, "green", 5)];
    const split = splitPhase(cards, [
      { kind: "set", n: 3 },
      { kind: "set", n: 3 },
    ]);
    assert.ok(split);
  });
});

describe("hits", () => {
  it("adds a matching rank to a set", () => {
    const meld = {
      kind: "set" as const,
      cards: [c(1, "red", 8), c(2, "blue", 8), c(3, "green", 8)],
      rank: 8,
      hue: null,
      low: null,
      high: null,
    };
    assert.equal(canHit(meld, c(9, "yellow", 8)), true);
    assert.equal(canHit(meld, c(10, "yellow", 7)), false);
    assert.equal(canHit(meld, c(11, null, "wild")), true);
  });
  it("adds to either end of a run", () => {
    const meld = {
      kind: "run" as const,
      cards: [c(1, "red", 4), c(2, "red", 5), c(3, "red", 6), c(4, "red", 7)],
      rank: null,
      hue: "red" as Hue,
      low: 4,
      high: 7,
    };
    assert.equal(canHit(meld, c(5, "red", 3)), true);
    assert.equal(canHit(meld, c(6, "red", 8)), true);
    assert.equal(canHit(meld, c(7, "red", 2)), false);
    assert.equal(canHit(meld, c(8, "blue", 8)), false);
  });
});

describe("table", () => {
  it("deals 10 each and a discard", () => {
    const t = dealPhases(2, () => 0.4);
    assert.equal(t.hands[0]!.length, 10);
    assert.equal(t.hands[1]!.length, 10);
    assert.equal(t.discard.length, 1);
    assert.equal(t.draw.length, 108 - 21);
  });
  it("cannot take a skip from the discard", () => {
    const t = dealPhases(2, () => 0.3);
    t.discard = [c(99, "red", "skip")];
    t.stage = "draw";
    t.toAct = YOU;
    assert.equal(drawDiscard(t), null);
  });
  it("taking the last discard leaves an empty pile", () => {
    const t = dealPhases(2, () => 0.2);
    t.stage = "draw";
    t.toAct = YOU;
    t.discard = [c(50, "red", 8)];
    const next = drawDiscard(t)!;
    assert.equal(next.discard.length, 0);
    assert.equal(next.hands[YOU]!.some((x) => x.id === 50), true);
    assert.equal(next.stage, "play");
  });
  it("skip in two players grants another turn", () => {
    const t = dealPhases(2, () => 0.2);
    t.stage = "play";
    t.toAct = YOU;
    t.hands[YOU] = [c(1, "red", "skip"), c(2, "blue", 3)];
    const next = discardCard(t, 1)!;
    assert.equal(next.toAct, 1);
    assert.equal(next.skipped[1], true);
    const after = resolveSkip(next)!;
    assert.equal(after.toAct, YOU);
    assert.equal(after.skipped[1], false);
  });
  it("going out scores leftover cards", () => {
    const t = dealPhases(2, () => 0.2);
    t.stage = "play";
    t.toAct = YOU;
    t.phase = [1, 1];
    t.hands[YOU] = [
      c(1, "red", 4),
      c(2, "blue", 4),
      c(3, "green", 4),
      c(4, "red", 9),
      c(5, "blue", 9),
      c(6, "green", 9),
    ];
    t.hands[1] = [c(7, null, "wild"), c(8, "red", 12)];
    t.laid[YOU] = [];
    const laid = layPhase(t, [1, 2, 3, 4, 5, 6])!;
    assert.equal(laid.winner, YOU);
    assert.equal(laid.scores[1], 25 + 10);
    assert.equal(laid.phase[YOU], 2);
    assert.equal(laid.phase[1], 1);
  });
});

describe("cpu", () => {
  it("draws then eventually discards", () => {
    let t: PhaseTable = dealPhases(2, () => 0.51);
    t.toAct = 1;
    t.stage = "draw";
    t.skipped[1] = false;
    t = cpuTurn(t);
    assert.equal(t.stage, "play");
    let guard = 0;
    while (t.toAct === 1 && t.winner == null && guard++ < 20) t = cpuTurn(t);
    assert.ok(t.toAct === YOU || t.winner != null);
  });
});

describe("points", () => {
  it("matches the usual leftover values", () => {
    assert.equal(cardPoints(c(1, "red", 5)), 5);
    assert.equal(cardPoints(c(2, "red", 10)), 10);
    assert.equal(cardPoints(c(3, "red", "skip")), 15);
    assert.equal(cardPoints(c(4, null, "wild")), 25);
  });
});
