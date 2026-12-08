import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CELLS,
  FLEET,
  N,
  allSunk,
  cellsFor,
  cpuShot,
  emptySea,
  fire,
  placeShip,
  randomFleet,
  remainingLens,
} from "./fleet";

describe("fleet", () => {
  it("places a ship in a straight line", () => {
    const cells = cellsFor(0, "E", 5);
    assert.deepEqual(cells, [0, 1, 2, 3, 4]);
    assert.equal(cellsFor(8, "E", 3), null);
    assert.deepEqual(cellsFor(3, "S", 4), [3, 13, 23, 33]);
  });

  it("rejects overlap and optional touching", () => {
    let sea = emptySea();
    sea = placeShip(sea, "destroyer", 0, "E")!;
    assert.equal(placeShip(sea, "cruiser", 0, "S"), null);
    assert.equal(placeShip(sea, "cruiser", 10, "E", true), null);
    assert.ok(placeShip(sea, "cruiser", 10, "E", false));
  });

  it("deals a full legal fleet", () => {
    for (let n = 0; n < 20; n++) {
      const sea = randomFleet(() => (n * 17 + 0.13) % 1, true);
      assert.equal(sea.ships.length, FLEET.length);
      const used = new Set<number>();
      for (const ship of sea.ships) {
        assert.equal(ship.cells.length, ship.len);
        for (const i of ship.cells) {
          assert.equal(used.has(i), false);
          used.add(i);
        }
      }
    }
  });

  it("fires miss, hit, and sink", () => {
    let sea = placeShip(emptySea(), "destroyer", 0, "E")!;
    const miss = fire(sea, 20);
    assert.equal(miss.hit, false);
    assert.equal(miss.sea.marks[20], 1);
    const a = fire(miss.sea, 0);
    assert.equal(a.hit, true);
    assert.equal(a.sunk, null);
    const b = fire(a.sea, 1);
    assert.equal(b.sunk?.id, "destroyer");
    assert.equal(b.sea.ships[0]?.sunk, true);
    assert.equal(fire(b.sea, 1).already, true);
  });

  it("cpu never repeats a shot and follows a hit", () => {
    const marks = Array.from({ length: CELLS }, () => 0 as 0 | 1 | 2);
    const seen = new Set<number>();
    let pending: number[] = [];
    for (let t = 0; t < 30; t++) {
      const i = cpuShot(marks, pending, [5, 4, 3, 3, 2], "normal", () => 0.4);
      assert.ok(i >= 0 && i < CELLS);
      assert.equal(seen.has(i), false);
      seen.add(i);
      marks[i] = 1;
    }
    marks[55] = 2;
    const next = cpuShot(marks, [55], [5, 4, 3, 3, 2], "sharp", () => 0.1);
    const { r, c } = { r: Math.floor(55 / N), c: 55 % N };
    const { r: rr, c: cc } = { r: Math.floor(next / N), c: next % N };
    assert.equal(Math.abs(rr - r) + Math.abs(cc - c), 1);
  });

  it("cpu finishes a line after two hits", () => {
    const marks = Array.from({ length: CELLS }, () => 0 as 0 | 1 | 2);
    marks[22] = 2;
    marks[23] = 2;
    const i = cpuShot(marks, [22, 23], [3], "normal", () => 0.2);
    assert.ok(i === 21 || i === 24);
  });

  it("plays a whole game against the cpu", () => {
    let you = randomFleet(() => 0.37, true);
    let cpu = randomFleet(() => 0.81, true);
    let pending: number[] = [];
    let guard = 0;
    while (!allSunk(you) && !allSunk(cpu) && guard++ < 200) {
      const open = cpu.marks.map((m, i) => (m === 0 ? i : -1)).filter((i) => i >= 0);
      const shot = fire(cpu, open[guard % open.length]!);
      cpu = shot.sea;
      if (allSunk(cpu)) break;
      const i = cpuShot(you.marks, pending, remainingLens(you), "easy", () => 0.5);
      const back = fire(you, i);
      you = back.sea;
      if (back.hit) pending.push(i);
      if (back.sunk) pending = pending.filter((c) => !back.sunk!.cells.includes(c));
    }
    assert.ok(allSunk(you) || allSunk(cpu));
  });
});
