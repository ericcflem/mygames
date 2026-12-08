import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mulberry32 } from "./board";
import {
  canDraw,
  cpuPick,
  dealDominoes,
  ends,
  endsSum,
  fivesScore,
  legalMoves,
  makeDeck,
  playBone,
  passTurn,
  pipsOf,
} from "./dominoes";

describe("deck", () => {
  it("double-6 has 28, double-9 has 55", () => {
    assert.equal(makeDeck(6).length, 28);
    assert.equal(makeDeck(9).length, 55);
  });
});

describe("deal and play", () => {
  it("opens with a lead tile and a legal follow-up exists or must draw/pass", () => {
    const t = dealDominoes({
      set: 6,
      players: 2,
      rules: "draw",
      scoring: "pips",
      goal: 100,
      rand: mulberry32(4),
    });
    assert.ok(t.chain.length === 1);
    assert.equal(t.hands[0]!.length + t.hands[1]!.length + t.boneyard.length + t.chain.length, 28);
    const e = ends(t.chain)!;
    assert.ok(e.left >= 0 && e.right >= 0);
    const moves = legalMoves(t, t.toAct);
    if (!moves.length) assert.equal(canDraw(t, t.toAct) || t.boneyard.length <= 2, true);
  });

  it("playing a matching tile grows the matching end", () => {
    const t = dealDominoes({
      set: 6,
      players: 2,
      rules: "block",
      scoring: "pips",
      goal: 100,
      rand: mulberry32(21),
    });
    const seat = t.toAct;
    const moves = legalMoves(t, seat);
    assert.ok(moves.length, "seed 21 should have a play");
    const m = moves[0]!;
    const before = ends(t.chain)!;
    const next = playBone(t, seat, m.id, m.end);
    assert.ok(next);
    const after = ends(next!.chain)!;
    if (m.end === "L") assert.equal(after.right, before.right);
    else assert.equal(after.left, before.left);
    assert.equal(next!.toAct, ((seat + 1) % 2) as 0 | 1);
  });

  it("pips scoring adds remaining dots; the player who went out adds zero", () => {
    let t = dealDominoes({
      set: 6,
      players: 2,
      rules: "block",
      scoring: "pips",
      goal: 100,
      rand: mulberry32(8),
    });
    for (let i = 0; i < 80 && !t.roundOver; i++) {
      const act = cpuPick(t, t.toAct);
      if (act.kind === "play") t = playBone(t, t.toAct, act.id, act.end)!;
      else t = passTurn(t, t.toAct)!;
    }
    assert.equal(t.roundOver, true);
    if (t.winner != null) assert.equal(t.hands[t.winner]!.length, 0);
    const youPips = t.hands[0]!.reduce((s, b) => s + pipsOf(b), 0);
    const cpuPips = t.hands[1]!.reduce((s, b) => s + pipsOf(b), 0);
    assert.equal(t.matchScores[0], youPips);
    assert.equal(t.matchScores[1], cpuPips);
  });
});

describe("fives", () => {
  it("scores a multiple of five on the open ends", () => {
    assert.equal(fivesScore([{ id: 1, a: 5, b: 5, left: 5, right: 5 }]), 10);
    assert.equal(endsSum([{ id: 1, a: 6, b: 3, left: 6, right: 3 }]), 9);
    assert.equal(fivesScore([{ id: 1, a: 6, b: 3, left: 6, right: 3 }]), 0);
  });
});
