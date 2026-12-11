import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canPlayOn } from "./golf";
import {
  CLASSIC_COVERS,
  REVERSE_COVERS,
  SLOT_COUNT,
  dealPeaks,
  isFree,
  leftover,
  playSlot,
  playableSlots,
} from "./tripeaks";

describe("tripeaks", () => {
  it("deals 28 tableau cards; classic starts with a hole card", () => {
    const s = dealPeaks({ layout: "classic", wrap: true, rand: () => 0.2 });
    assert.equal(s.tableau.length, SLOT_COUNT);
    assert.equal(leftover(s), 28);
    assert.equal(s.waste.length, 1);
    assert.equal(s.stock.length, 23);
    const faceUp = s.tableau.filter((c) => c?.faceUp).length;
    assert.equal(faceUp, 10);
    for (let i = 18; i < 28; i++) assert.equal(s.tableau[i]!.faceUp, true);
    for (let i = 0; i < 18; i++) assert.equal(s.tableau[i]!.faceUp, false);
  });

  it("reverse deals one card to the waste and only the three peaks face up", () => {
    const s = dealPeaks({ layout: "reverse", wrap: true, rand: () => 0.3 });
    assert.equal(s.waste.length, 1);
    assert.equal(s.waste[0]!.faceUp, true);
    assert.equal(s.stock.length, 23);
    assert.equal(s.tableau[0]!.faceUp, true);
    assert.equal(s.tableau[1]!.faceUp, true);
    assert.equal(s.tableau[2]!.faceUp, true);
    for (let i = 3; i < 28; i++) assert.equal(s.tableau[i]!.faceUp, false);
    // only peaks one rank away from the starting card can be played
    for (const i of playableSlots(s)) assert.ok(i <= 2);
  });

  it("inverts covering so reverse peaks sit on the cards below", () => {
    assert.deepEqual(CLASSIC_COVERS[0], [3, 4]);
    assert.ok(REVERSE_COVERS[3]!.includes(0));
    assert.ok(REVERSE_COVERS[4]!.includes(0));
    assert.deepEqual(REVERSE_COVERS[0], []);
  });

  it("classic only plays an uncovered card one rank from the hole", () => {
    const s = dealPeaks({ layout: "classic", wrap: false, rand: () => 0.4 });
    s.waste = [{ id: 99, suit: "spades", rank: 7, faceUp: true }];
    s.tableau[18] = { id: 1, suit: "hearts", rank: 8, faceUp: true };
    assert.equal(isFree(s, 18), true);
    const next = playSlot(s, 18);
    assert.ok(next);
    assert.equal(next!.tableau[18], null);
    assert.equal(next!.waste.at(-1)?.rank, 8);
  });

  it("playing both covers of a peak flips it face up", () => {
    const s = dealPeaks({ layout: "classic", wrap: true, rand: () => 0.1 });
    s.waste = [{ id: 90, suit: "clubs", rank: 5, faceUp: true }];
    s.tableau[9] = null;
    s.tableau[10] = null;
    s.tableau[11] = null;
    s.tableau[3] = { id: 3, suit: "hearts", rank: 6, faceUp: true };
    s.tableau[4] = { id: 4, suit: "spades", rank: 4, faceUp: true };
    s.tableau[0] = { id: 0, suit: "diamonds", rank: 9, faceUp: false };
    const afterD = playSlot(s, 3)!;
    assert.equal(afterD.tableau[0]!.faceUp, false);
    afterD.waste = [{ id: 91, suit: "clubs", rank: 3, faceUp: true }];
    const afterE = playSlot(afterD, 4)!;
    assert.equal(afterE.tableau[0]!.faceUp, true);
  });

  it("does not wrap king to ace unless wrap is on", () => {
    const ace = { id: 1, suit: "hearts" as const, rank: 1 as const, faceUp: true };
    const king = { id: 2, suit: "spades" as const, rank: 13 as const, faceUp: true };
    assert.equal(canPlayOn(ace, king, false), false);
    assert.equal(canPlayOn(ace, king, true), true);
  });

  it("wins when the peaks are empty", () => {
    const s = dealPeaks({ layout: "classic", wrap: true, rand: () => 0.5 });
    s.tableau = Array.from({ length: 28 }, () => null);
    s.waste = [{ id: 1, suit: "hearts", rank: 5, faceUp: true }];
    s.tableau[18] = { id: 2, suit: "clubs", rank: 6, faceUp: true };
    const next = playSlot(s, 18)!;
    assert.equal(next.won, true);
    assert.equal(leftover(next), 0);
  });
});
