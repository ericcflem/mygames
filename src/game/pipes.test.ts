import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mulberry32 } from "./board";
import {
  E,
  N,
  S,
  W,
  applyHint,
  dealPipes,
  dealPipesSize,
  isWon,
  matchedEdges,
  popcount,
  rotateCW,
  rotateN,
  turnsTo,
} from "./pipes";

describe("rotation", () => {
  it("cycles every four turns", () => {
    const start = N | E;
    assert.equal(rotateCW(start), E | S);
    assert.equal(rotateN(start, 4), start);
    assert.equal(rotateN(start, 2), S | W);
  });
  it("counts turns to a target", () => {
    assert.equal(turnsTo(N, E), 1);
    assert.equal(turnsTo(N, N), 0);
    assert.equal(turnsTo(N | S, E | W), 1);
  });
});

describe("deal", () => {
  it("makes a solved spanning tree, then scrambles it", () => {
    const p = dealPipes("easy", mulberry32(11));
    assert.equal(p.tiles.length, 25);
    assert.equal(p.solution.length, 25);
    assert.equal(isWon(p.solution, 5, 5), true);
    assert.equal(matchedEdges(p.solution, 5, 5), 24);
    assert.equal(
      p.solution.every((m) => popcount(m) >= 1),
      true,
    );
    assert.equal(isWon(p.tiles, 5, 5), false);
  });
  it("restores a win by matching the solution", () => {
    const p = dealPipes("medium", mulberry32(99));
    assert.equal(isWon(p.solution, 7, 7), true);
    assert.equal(isWon(p.tiles, 7, 7), false);
  });
  it("does not always grow the same top-row comb", () => {
    const keys = new Set<string>();
    let comb = 0;
    for (let s = 1; s <= 24; s++) {
      const p = dealPipesSize(5, 5, mulberry32(s * 17));
      keys.add(p.solution.join(","));
      const row0 = p.solution.slice(0, 5);
      const topBar = row0.every((_, c) => c === 4 || ((row0[c]! & E) !== 0 && (row0[c + 1]! & W) !== 0));
      const down = row0.every((m) => (m & S) !== 0);
      if (topBar && down) comb += 1;
    }
    assert.ok(keys.size >= 20, `only ${keys.size} distinct trees`);
    assert.ok(comb <= 3, `comb showed up ${comb} times`);
  });
});

describe("play", () => {
  it("rotating a solved tile breaks the win, rotating back restores it", () => {
    const p = dealPipesSize(4, 4, mulberry32(3));
    const tiles = p.solution.slice();
    assert.equal(isWon(tiles, 4, 4), true);
    const i = tiles.findIndex((m) => popcount(m) < 4);
    tiles[i] = rotateCW(tiles[i]!);
    assert.equal(isWon(tiles, 4, 4), false);
    tiles[i] = rotateN(tiles[i]!, 3);
    assert.equal(isWon(tiles, 4, 4), true);
  });
  it("hint snaps one tile toward the solution", () => {
    const p = dealPipes("easy", mulberry32(21));
    const hinted = applyHint(p.tiles, p.solution);
    assert.ok(hinted);
    assert.equal(hinted!.next[hinted!.index], p.solution[hinted!.index]);
    const again = applyHint(p.solution, p.solution);
    assert.equal(again, null);
  });
  it("a leak on the edge is not a win", () => {
    const tiles = [N, 0, 0, 0];
    assert.equal(isWon(tiles, 2, 2), false);
  });
});
