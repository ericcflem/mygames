import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canPlayOn, dealGolf, leftover, playCol } from "./golf";

describe("golf", () => {
  it("deals 7 columns of 5 and a hole card", () => {
    const s = dealGolf({ rand: () => 0.2 });
    assert.equal(s.tableau.length, 7);
    assert.ok(s.tableau.every((p) => p.length === 5 && p.every((c) => c.faceUp)));
    assert.equal(s.waste.length, 1);
    assert.equal(s.stock.length, 16);
    assert.equal(leftover(s), 35);
  });

  it("plays a card one rank away", () => {
    const s = dealGolf({ rand: () => 0.5 });
    s.waste = [{ id: 99, suit: "spades", rank: 7, faceUp: true }];
    s.tableau[0] = [{ id: 1, suit: "hearts", rank: 8, faceUp: true }];
    assert.equal(canPlayOn(s.tableau[0]![0]!, s.waste[0]!), true);
    const next = playCol(s, 0);
    assert.ok(next);
    assert.equal(next!.tableau[0]!.length, 0);
    assert.equal(next!.waste.at(-1)?.rank, 8);
  });

  it("does not wrap king to ace unless wrap is on", () => {
    const ace = { id: 1, suit: "hearts" as const, rank: 1 as const, faceUp: true };
    const king = { id: 2, suit: "spades" as const, rank: 13 as const, faceUp: true };
    assert.equal(canPlayOn(ace, king, false), false);
    assert.equal(canPlayOn(ace, king, true), true);
    assert.equal(canPlayOn(king, ace, true), true);
  });
});
