import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mulberry32 } from "./board";
import {
  SHAN_LAYOUTS,
  SHAN_ORDER,
  dealShanghai,
  freeTiles,
  isFree,
  layoutBounds,
  listMatches,
  remainingCount,
  removePair,
  stacksPortraitSlot,
} from "./shanghai";
import { tilesMatch as kindsMatch } from "./tiles";

describe("shanghai layouts", () => {
  for (const id of SHAN_ORDER) {
    it(`${id} has 144 unique tiles`, () => {
      const slots = SHAN_LAYOUTS[id].slots;
      assert.equal(slots.length, 144, `${id} ${slots.length}`);
      const keys = new Set(slots.map((s) => `${s.z}:${s.y}:${s.x}`));
      assert.equal(keys.size, 144, `${id} duplicate slots`);
    });

    it(`${id} deals a free pair`, () => {
      const tiles = dealShanghai(id, mulberry32(20260828));
      assert.equal(tiles.length, 144);
      assert.ok(listMatches(tiles).length >= 1, `${id} no opening pair`);
      assert.ok(freeTiles(tiles).length >= 2);
    });
  }

  it("turtle cap is free", () => {
    const tiles = dealShanghai("turtle", () => 0.37);
    const cap = tiles.find((t) => t.z === 4);
    assert.ok(cap);
    assert.equal(isFree(cap!, tiles), true);
  });

  it("removes a free matching pair", () => {
    const tiles = dealShanghai("turtle", () => 0.2);
    const [a, b] = listMatches(tiles)[0]!;
    const next = removePair(tiles, a.id, b.id);
    assert.ok(next);
    assert.equal(remainingCount(next!), 142);
    assert.equal(kindsMatch(a.kind, b.kind), true);
  });

  it("does not free a buried tile", () => {
    const tiles = dealShanghai("turtle", () => 0.5);
    const buried = tiles.find((t) => t.z === 0 && t.x === 6 && t.y === 3);
    if (buried) assert.equal(isFree(buried, tiles), false);
  });

  it("big mountain corners sit closer to the peak", () => {
    const b = layoutBounds(SHAN_LAYOUTS.mountain.slots);
    assert.ok(b.minX >= 1);
    assert.ok(b.maxX <= 14.5);
    assert.ok(b.minY >= 0.75);
    assert.ok(b.maxY <= 7.25);
    assert.ok(b.maxX - b.minX <= 13.5);
    assert.ok(b.maxY - b.minY <= 6.5);
  });

  it("eight stacks portrait is two columns of four", () => {
    const wide = SHAN_LAYOUTS.stacks.slots;
    const tall = wide.map(stacksPortraitSlot);
    const keys = new Set(tall.map((s) => `${s.z}:${s.y}:${s.x}`));
    assert.equal(keys.size, 144);
    const wb = layoutBounds(wide);
    const tb = layoutBounds(tall);
    assert.ok(wb.maxX - wb.minX > wb.maxY - wb.minY);
    assert.ok(tb.maxY - tb.minY > tb.maxX - tb.minX);
    assert.ok(tb.maxX - tb.minX <= 6);
    for (let i = 0; i < wide.length; i++) {
      assert.equal(tall[i]!.z, wide[i]!.z);
    }
  });
});
