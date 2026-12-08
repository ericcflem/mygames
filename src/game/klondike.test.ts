import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  canAutoFinish,
  canPlaceOnFoundation,
  canPlaceOnTableau,
  dealKlondike,
  drawStock,
  findAutoMove,
  findHint,
  peekAutoFinish,
  autoFinishStep,
  moveTableauToTableau,
  moveWasteToFoundation,
  moveWasteToTableau,
  rankLabel,
  runFrom,
  type Card,
  type KlondikeState,
} from "./klondike";

function card(suit: Card["suit"], rank: Card["rank"], faceUp = true, id = rank): Card {
  return { id, suit, rank, faceUp };
}

function empty(): KlondikeState {
  return {
    stock: [],
    waste: [],
    foundations: [[], [], [], []],
    tableau: [[], [], [], [], [], [], []],
    draw: 1,
    recycle: "unlimited",
    recycles: 0,
    score: 0,
    moves: 0,
    won: false,
  };
}

describe("dealKlondike", () => {
  it("deals 28 tableau cards and 24 in stock", () => {
    const s = dealKlondike({ draw: 3, recycle: "once", rand: () => 0.5 });
    const tab = s.tableau.reduce((n, p) => n + p.length, 0);
    assert.equal(tab, 28);
    assert.equal(s.stock.length, 24);
    assert.equal(s.tableau[0]!.length, 1);
    assert.equal(s.tableau[6]!.length, 7);
    assert.equal(s.tableau[0]![0]!.faceUp, true);
    assert.equal(s.tableau[6]![5]!.faceUp, false);
    assert.equal(s.tableau[6]![6]!.faceUp, true);
  });
});

describe("placement", () => {
  it("builds tableau down in alternating colors", () => {
    assert.equal(canPlaceOnTableau(card("hearts", 12), card("spades", 13)), true);
    assert.equal(canPlaceOnTableau(card("diamonds", 12), card("hearts", 13)), false);
    assert.equal(canPlaceOnTableau(card("clubs", 11), card("spades", 13)), false);
    assert.equal(canPlaceOnTableau(card("spades", 13), null), true);
    assert.equal(canPlaceOnTableau(card("hearts", 12), null), false);
  });

  it("builds foundations up in suit from ace", () => {
    assert.equal(canPlaceOnFoundation(card("hearts", 1), null), true);
    assert.equal(canPlaceOnFoundation(card("hearts", 2), null), false);
    assert.equal(canPlaceOnFoundation(card("hearts", 2), card("hearts", 1)), true);
    assert.equal(canPlaceOnFoundation(card("spades", 2), card("hearts", 1)), false);
  });
});

describe("moves", () => {
  it("moves waste onto a tableau king", () => {
    const s = empty();
    s.waste = [card("spades", 13)];
    const next = moveWasteToTableau(s, 0);
    assert.ok(next);
    assert.equal(next.tableau[0]![0]!.rank, 13);
    assert.equal(next.waste.length, 0);
    assert.equal(next.score, 5);
  });

  it("moves an ace from waste to a foundation", () => {
    const s = empty();
    s.waste = [card("hearts", 1)];
    const next = moveWasteToFoundation(s, 1);
    assert.ok(next);
    assert.equal(next.foundations[1]![0]!.rank, 1);
    assert.equal(next.score, 10);
  });

  it("moves a packed run and flips the uncovered card", () => {
    const s = empty();
    s.tableau[0] = [card("clubs", 8, false), card("hearts", 12), card("spades", 11)];
    s.tableau[1] = [card("clubs", 13)];
    const next = moveTableauToTableau(s, 0, 1, 1);
    assert.ok(next);
    assert.equal(next.tableau[1]!.length, 3);
    assert.equal(next.tableau[0]!.length, 1);
    assert.equal(next.tableau[0]![0]!.faceUp, true);
    assert.equal(next.score, 5);
  });

  it("rejects a broken run", () => {
    const s = empty();
    s.tableau[0] = [card("hearts", 12), card("hearts", 11)];
    assert.equal(runFrom(s.tableau[0]!, 0), null);
  });
});

describe("stock", () => {
  it("draws three cards onto the waste", () => {
    const s = empty();
    s.draw = 3;
    s.stock = [card("spades", 1, false, 1), card("spades", 2, false, 2), card("spades", 3, false, 3)];
    const next = drawStock(s);
    assert.ok(next);
    assert.equal(next.stock.length, 0);
    assert.equal(next.waste.length, 3);
    assert.equal(next.waste[2]!.rank, 1);
    assert.equal(next.waste[2]!.faceUp, true);
  });

  it("recycles waste with a penalty when unlimited", () => {
    const s = empty();
    s.recycle = "unlimited";
    s.waste = [card("spades", 1), card("spades", 2)];
    s.score = 40;
    const next = drawStock(s);
    assert.ok(next);
    assert.equal(next.waste.length, 0);
    assert.equal(next.stock.length, 2);
    assert.equal(next.stock[0]!.faceUp, false);
    assert.equal(next.recycles, 1);
    assert.equal(next.score, 20);
  });

  it("does not recycle when the house rule is once through", () => {
    const s = empty();
    s.recycle = "once";
    s.waste = [card("spades", 1)];
    assert.equal(drawStock(s), null);
  });
});

describe("auto-move", () => {
  it("sends an ace from the tableau to a foundation, not onto a two", () => {
    const s = empty();
    s.tableau[0] = [card("spades", 1)];
    s.tableau[1] = [card("hearts", 2)];
    const next = findAutoMove(s, { where: "tableau", col: 0, index: 0 });
    assert.ok(next);
    assert.equal(next.tableau[0]!.length, 0);
    assert.equal(next.tableau[1]!.length, 1);
    assert.equal(next.foundations.some((p) => p[0]?.suit === "spades" && p[0]?.rank === 1), true);
  });

  it("sends a drawn ace to a foundation, not onto a two", () => {
    const s = empty();
    s.waste = [card("spades", 1)];
    s.tableau[0] = [card("hearts", 2)];
    const next = findAutoMove(s, { where: "waste" });
    assert.ok(next);
    assert.equal(next.waste.length, 0);
    assert.equal(next.tableau[0]!.length, 1);
    assert.equal(next.foundations.some((p) => p[0]?.rank === 1), true);
  });

  it("prefers the foundation when a card can go either place", () => {
    const s = empty();
    s.waste = [card("hearts", 8)];
    s.tableau[0] = [card("spades", 9)];
    s.foundations[0] = [card("hearts", 1), card("hearts", 2), card("hearts", 3), card("hearts", 4), card("hearts", 5), card("hearts", 6), card("hearts", 7)];
    const next = findAutoMove(s, { where: "waste" });
    assert.ok(next);
    assert.equal(next.waste.length, 0);
    assert.equal(next.tableau[0]!.at(-1)?.rank, 9);
    assert.equal(next.foundations[0]!.at(-1)?.rank, 8);
  });

  it("still places a three onto either red four when the foundation is closed", () => {
    const s = empty();
    s.tableau[0] = [card("clubs", 3)];
    s.tableau[1] = [card("hearts", 4)];
    s.tableau[2] = [card("diamonds", 4)];
    const next = findAutoMove(s, { where: "tableau", col: 0, index: 0 });
    assert.ok(next);
    assert.equal(next.tableau[0]!.length, 0);
    const onHearts = next.tableau[1]!.some((c) => c.rank === 3);
    const onDiamonds = next.tableau[2]!.some((c) => c.rank === 3);
    assert.equal(onHearts || onDiamonds, true);
  });

  it("does nothing when there is nowhere to go", () => {
    const s = empty();
    s.tableau[0] = [card("clubs", 7)];
    assert.equal(findAutoMove(s, { where: "tableau", col: 0, index: 0 }), null);
  });

  it("does not hop a three already on a four onto the other four", () => {
    const s = empty();
    s.tableau[0] = [card("hearts", 4), card("clubs", 3)];
    s.tableau[1] = [card("diamonds", 4)];
    assert.equal(findAutoMove(s, { where: "tableau", col: 0, index: 1 }), null);
  });

  it("does not auto-move a foundation card, so it can still be pulled down", () => {
    const s = empty();
    s.foundations[0] = [card("hearts", 1), card("hearts", 2)];
    s.tableau[0] = [card("spades", 3)];
    assert.equal(findAutoMove(s, { where: "foundation", i: 0 }), null);
  });
});

describe("auto-finish", () => {
  it("can finish when every tableau card is face up, even with stock left", () => {
    const s = empty();
    s.stock = [card("spades", 2)];
    s.waste = [card("hearts", 1)];
    s.tableau[0] = [card("clubs", 1)];
    assert.equal(canAutoFinish(s), true);
    const peek = peekAutoFinish(s);
    assert.ok(peek);
    assert.equal(peek.from.where, "tableau");
    let cur = autoFinishStep(s)!;
    cur = autoFinishStep(cur)!;
    assert.ok(cur.foundations.some((p) => p[0]?.suit === "hearts"));
  });

  it("turns the stock when the next foundation card is buried there", () => {
    const s = empty();
    s.stock = [card("hearts", 1)];
    s.waste = [card("clubs", 9)];
    s.tableau[0] = [];
    assert.equal(peekAutoFinish(s), null);
    const next = autoFinishStep(s);
    assert.ok(next);
    assert.equal(next.waste.at(-1)?.rank, 1);
  });
});

describe("hint", () => {
  it("points at a foundation move", () => {
    const s = empty();
    s.tableau[0] = [card("hearts", 1)];
    const hint = findHint(s);
    assert.ok(hint);
    assert.equal(hint.from.where, "tableau");
    assert.equal(hint.to.where, "foundation");
  });
});

describe("rankLabel", () => {
  it("uses face letters", () => {
    assert.equal(rankLabel(1), "A");
    assert.equal(rankLabel(13), "K");
    assert.equal(rankLabel(10), "10");
  });
});
