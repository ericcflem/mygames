import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mulberry32 } from "./board";
import {
  MATCH_GOAL,
  callUno,
  catchUno,
  challengeDrawFour,
  chooseColor,
  cpuPick,
  cpuTurn,
  dealColors,
  drawCard,
  isLegal,
  keepDrawn,
  legalCards,
  makeDeck,
  playCard,
  takeDrawFour,
  wild4Honest,
  YOU,
  type ColorCard,
  type ColorTable,
  type Hue,
  type Rank,
} from "./fourcolors";

function card(id: number, color: Hue | null, rank: Rank): ColorCard {
  return { id, color, rank };
}

function table(over: Partial<ColorTable> & { hands: ColorCard[][] }): ColorTable {
  const n = over.hands.length as 2 | 3 | 4;
  return {
    players: n,
    draw: [],
    discard: [card(99, "red", 5)],
    color: "red",
    toAct: YOU,
    dir: 1,
    drawnId: null,
    choosing: false,
    winner: null,
    scores: over.hands.map(() => 0),
    matchScores: over.hands.map(() => 0),
    matchWinner: null,
    calledUno: over.hands.map(() => false),
    challenge: null,
    note: "",
    ...over,
  };
}

describe("deck", () => {
  it("has 108 cards with the usual mix", () => {
    const deck = makeDeck();
    assert.equal(deck.length, 108);
    assert.equal(deck.filter((c) => c.rank === "wild").length, 4);
    assert.equal(deck.filter((c) => c.rank === "wild4").length, 4);
    assert.equal(deck.filter((c) => c.color === "red" && c.rank === 0).length, 1);
    assert.equal(deck.filter((c) => c.color === "red" && c.rank === 7).length, 2);
    assert.equal(deck.filter((c) => c.color === "blue" && c.rank === "skip").length, 2);
    assert.equal(new Set(deck.map((c) => c.id)).size, 108);
  });
});

describe("deal", () => {
  it("deals seven each and a numbered start for a seeded shoe", () => {
    const t = dealColors(2, mulberry32(7));
    assert.equal(t.hands.length, 2);
    assert.equal(t.hands[0]!.length, 7);
    assert.equal(t.hands[1]!.length, 7);
    assert.equal(t.discard.length, 1);
    assert.equal(t.draw.length, 108 - 15);
    assert.ok(t.discard[0]!.rank !== "wild4");
    assert.equal(t.matchScores.length, 2);
  });
});

describe("legal plays", () => {
  it("matches color or rank and always allows a wild", () => {
    const t = table({
      hands: [[card(1, "red", 2), card(2, "blue", 5), card(3, "green", 9), card(4, null, "wild")]],
    });
    const legal = legalCards(t.hands[0]!, t).map((c) => c.id);
    assert.deepEqual(legal, [1, 2, 4]);
  });

  it("lets a wild draw four be played as a bluff", () => {
    const withRed = table({
      hands: [[card(1, "red", 2), card(2, null, "wild4")]],
    });
    assert.equal(isLegal(withRed.hands[0]![1]!, withRed, withRed.hands[0]!), true);
    assert.equal(wild4Honest(withRed.hands[0]!, "red", 2), false);
    const noRed = table({
      hands: [[card(1, "blue", 2), card(2, null, "wild4")]],
    });
    assert.equal(wild4Honest(noRed.hands[0]!, "red", 2), true);
  });
});

describe("actions", () => {
  it("skips the next seat", () => {
    const t = table({
      players: 3,
      hands: [
        [card(1, "red", "skip"), card(8, "red", 1)],
        [card(2, "blue", 3)],
        [card(3, "green", 4)],
      ],
    });
    const next = playCard(t, 1)!;
    assert.equal(next.toAct, 2);
    assert.equal(next.hands[0]!.length, 1);
  });

  it("treats reverse as skip with two players", () => {
    const t = table({
      hands: [
        [card(1, "red", "reverse"), card(8, "red", 1)],
        [card(2, "blue", 3), card(3, "blue", 4)],
      ],
    });
    const next = playCard(t, 1)!;
    assert.equal(next.toAct, 0);
    assert.equal(next.dir, -1);
  });

  it("lets the computer play again after a two-player reverse", () => {
    const t = table({
      toAct: 1,
      hands: [
        [card(8, "red", 1), card(9, "red", 2)],
        [card(1, "red", "reverse"), card(2, "blue", 3)],
      ],
    });
    const next = playCard(t, 1)!;
    assert.equal(next.toAct, 1);
    assert.equal(next.dir, -1);
  });

  it("makes the next player draw two and skip them", () => {
    const t = table({
      hands: [
        [card(1, "red", "draw2"), card(8, "red", 1)],
        [card(2, "blue", 3)],
      ],
      draw: [card(10, "green", 4), card(11, "green", 6)],
    });
    const next = playCard(t, 1)!;
    assert.equal(next.hands[1]!.length, 3);
    assert.equal(next.toAct, 0);
  });

  it("asks for a color on a wild, then applies it", () => {
    const t = table({
      hands: [
        [card(1, null, "wild"), card(8, "blue", 1)],
        [card(2, "blue", 3)],
      ],
    });
    const pending = playCard(t, 1)!;
    assert.equal(pending.choosing, true);
    assert.equal(pending.toAct, 0);
    const done = chooseColor(pending, "green")!;
    assert.equal(done.choosing, false);
    assert.equal(done.color, "green");
    assert.equal(done.toAct, 1);
  });

  it("lets you play after naming the color on an opening wild", () => {
    const t = table({
      choosing: true,
      discard: [card(99, null, "wild")],
      hands: [
        [card(1, "red", 2), card(2, "blue", 3), card(3, "green", 4), card(4, "yellow", 5), card(5, "red", 6), card(6, "blue", 7), card(7, "green", 8)],
        [card(11, "red", 2), card(12, "blue", 3), card(13, "green", 4), card(14, "yellow", 5), card(15, "red", 6), card(16, "blue", 7), card(17, "green", 8)],
      ],
    });
    const done = chooseColor(t, "blue")!;
    assert.equal(done.color, "blue");
    assert.equal(done.toAct, 0);
    assert.equal(done.choosing, false);
  });
});

describe("draw", () => {
  it("lets you draw even when a play exists", () => {
    const t = table({
      hands: [[card(1, "red", 1)], [card(2, "blue", 3)]],
      draw: [card(10, "green", 9)],
    });
    const next = drawCard(t);
    assert.ok(next);
    assert.equal(next!.hands[0]!.some((c) => c.id === 10), true);
  });

  it("lets the drawn card be played or kept", () => {
    const t = table({
      hands: [[card(1, "blue", 9)], [card(2, "green", 3)]],
      draw: [card(10, "red", 2)],
    });
    const drawn = drawCard(t)!;
    assert.equal(drawn.drawnId, 10);
    assert.equal(drawn.hands[0]!.length, 2);
    const kept = keepDrawn(drawn)!;
    assert.equal(kept.toAct, 1);
    assert.equal(kept.drawnId, null);
  });
});

describe("uno call", () => {
  it("lets a catch force two extra cards", () => {
    const t = table({
      hands: [[card(1, "red", 7)], [card(2, "blue", 3), card(3, "green", 4)]],
      calledUno: [false, false],
    });
    const caught = catchUno(t, 1, YOU)!;
    assert.equal(caught.hands[0]!.length, 1);
    const withDraw = table({
      hands: [[card(1, "red", 7)], [card(2, "blue", 3)]],
      draw: [card(10, "green", 1), card(11, "green", 2)],
    });
    const next = catchUno(withDraw, 1, YOU)!;
    assert.equal(next.hands[0]!.length, 3);
  });

  it("blocks a catch after Uno is called", () => {
    const t = table({
      hands: [[card(1, "red", 7), card(8, "red", 2)], [card(2, "blue", 3)]],
    });
    const called = callUno(t, YOU)!;
    const toOne = playCard(called, 1)!;
    assert.equal(toOne.hands[0]!.length, 1);
    assert.equal(toOne.calledUno[0], true);
    assert.equal(catchUno(toOne, 1, YOU), null);
  });
});

describe("wild draw four challenge", () => {
  it("punishes a bluff", () => {
    const t = table({
      hands: [
        [card(1, null, "wild4"), card(8, "red", 1)],
        [card(2, "blue", 3)],
      ],
      draw: [card(10, "green", 1), card(11, "green", 2), card(12, "green", 3), card(13, "green", 4)],
    });
    const played = playCard(t, 1, () => 0, "blue")!;
    assert.ok(played.challenge);
    assert.equal(played.challenge!.priorColor, "red");
    const result = challengeDrawFour(played, () => 0)!;
    assert.equal(result.challenge, null);
    assert.equal(result.hands[0]!.length, 5);
    assert.equal(result.toAct, 1);
  });

  it("punishes a failed challenge with six cards", () => {
    const t = table({
      hands: [
        [card(1, null, "wild4"), card(8, "blue", 1)],
        [card(2, "blue", 3)],
      ],
      draw: [card(10, "green", 1), card(11, "green", 2), card(12, "green", 3), card(13, "green", 4), card(14, "green", 5), card(15, "green", 6)],
    });
    const played = playCard(t, 1, () => 0, "yellow")!;
    const result = challengeDrawFour(played, () => 0)!;
    assert.equal(result.hands[1]!.length, 7);
    assert.equal(result.toAct, 0);
  });

  it("lets the victim take four instead", () => {
    const t = table({
      hands: [
        [card(1, null, "wild4"), card(8, "blue", 1)],
        [card(2, "blue", 3)],
      ],
      draw: [card(10, "green", 1), card(11, "green", 2), card(12, "green", 3), card(13, "green", 4)],
    });
    const played = playCard(t, 1, () => 0, "yellow")!;
    const result = takeDrawFour(played, () => 0)!;
    assert.equal(result.hands[1]!.length, 5);
    assert.equal(result.toAct, 0);
    assert.equal(result.challenge, null);
  });
});

describe("win", () => {
  it("ends the round on the last card and scores the rest", () => {
    const t = table({
      hands: [[card(1, "red", 7)], [card(2, null, "wild"), card(3, "blue", "skip")]],
    });
    const next = playCard(t, 1)!;
    assert.equal(next.winner, 0);
    assert.equal(next.scores[1], 50 + 20);
    assert.equal(next.matchScores[0], 70);
    assert.equal(next.matchWinner, null);
  });

  it("ends the match at 500", () => {
    const t = table({
      hands: [[card(1, "red", 7)], [card(2, null, "wild")]],
      matchScores: [480, 10],
    });
    const next = playCard(t, 1)!;
    assert.equal(next.matchScores[0], 530);
    assert.equal(next.matchWinner, 0);
    assert.ok(next.matchScores[0] >= MATCH_GOAL);
  });
});

describe("cpu", () => {
  it("plays a matching color before a wild", () => {
    const t = table({
      toAct: 1,
      hands: [
        [card(9, "green", 1), card(8, "green", 2), card(7, "green", 3), card(6, "green", 4)],
        [card(1, "red", 3), card(2, null, "wild"), card(3, "blue", 9)],
      ],
    });
    const pick = cpuPick(t);
    assert.ok(!("draw" in pick));
    if (!("draw" in pick)) assert.equal(pick.cardId, 1);
  });

  it("draws when it has no play", () => {
    const t = table({
      toAct: 1,
      hands: [[card(9, "green", 1), card(8, "green", 2)], [card(1, "blue", 9)]],
      draw: [card(10, "green", 2)],
      calledUno: [true, false],
    });
    const next = cpuTurn(t);
    assert.equal(next.hands[1]!.some((c) => c.id === 10), true);
  });
});
