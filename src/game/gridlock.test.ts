import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dealLock, isWon, minMoves, moveCar, type Car } from "./gridlock";

function cars(list: Omit<Car, "id">[]): Car[] {
  return list.map((c, id) => ({ ...c, id }));
}

describe("gridlock", () => {
  it("wins when the hero sits at the exit", () => {
    const board = cars([
      { r: 2, c: 4, len: 2, dir: "h" },
    ]);
    assert.equal(isWon(board), true);
  });

  it("solves a one-blocker lot in two moves", () => {
    const board = cars([
      { r: 2, c: 1, len: 2, dir: "h" },
      { r: 2, c: 3, len: 2, dir: "v" },
    ]);
    assert.equal(minMoves(board), 2);
    const down = moveCar(board, 1, 3);
    assert.ok(down);
    const out = moveCar(down, 0, 4);
    assert.ok(out);
    assert.equal(isWon(out), true);
  });

  it("deals a solvable easy lot", () => {
    let s = 7;
    const rand = () => {
      s = (s * 48271) % 0x7fffffff;
      return s / 0x7fffffff;
    };
    const p = dealLock("easy", rand);
    assert.ok(p.cars.length >= 3);
    assert.equal(isWon(p.cars), false);
    const n = minMoves(p.cars);
    assert.ok(n != null && n >= 2);
    assert.equal(p.par, n);
  });
});
