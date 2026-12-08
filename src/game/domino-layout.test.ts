import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { layoutDominoes, boneTurn, type Pose } from "./domino-layout";
import type { Placed } from "./dominoes";

function fake(n: number, doublesAt: number[] = []): Placed[] {
  return Array.from({ length: n }, (_, i) => {
    const d = doublesAt.includes(i);
    return { id: i + 1, a: d ? 5 : 2, b: d ? 5 : 3, left: d ? 5 : 2, right: d ? 5 : 3 };
  });
}

function overlap(a: Pose, b: Pose) {
  const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return ix > 0.15 && iy > 0.15;
}

describe("domino layout", () => {
  it("snakes a long line instead of staying one row", () => {
    const { poses, height } = layoutDominoes(fake(16), 10, 1);
    assert.equal(poses.length, 16);
    assert.ok(height >= 2, `height ${height}`);
    const dirs = new Set(poses.map((p) => p.dir));
    assert.ok(dirs.size > 1, `dirs ${[...dirs]}`);
  });

  it("keeps tiles from stacking on top of each other", () => {
    const { poses } = layoutDominoes(fake(20, [0, 7, 14]), 8, 1);
    for (let i = 0; i < poses.length; i++) {
      for (let j = i + 1; j < poses.length; j++) {
        assert.equal(overlap(poses[i]!, poses[j]!), false, `${i} overlaps ${j}`);
      }
    }
  });

  it("stays on one row when there is room", () => {
    const { poses, height } = layoutDominoes(fake(3), 20, 1);
    assert.ok(poses.every((p) => p.dir === "E" || p.dir === "W" || p.double));
    assert.ok(height <= 3);
  });

  it("does not move the first tile when the left end grows", () => {
    const start = fake(3);
    const a = layoutDominoes(start, 20, 1);
    const grown: Placed[] = [{ id: 99, a: 2, b: 3, left: 2, right: 3 }, ...start];
    const b = layoutDominoes(grown, 20, 1);
    const pa = a.poses.find((p) => p.id === 1)!;
    const pb = b.poses.find((p) => p.id === 1)!;
    assert.equal(pa.x, pb.x);
    assert.equal(pa.y, pb.y);
    const extra = b.poses.find((p) => p.id === 99)!;
    assert.ok(extra.x < pa.x, `left tile ${extra.x} should be west of anchor ${pa.x}`);
  });

  it("wraps around ten tiles on a wide table", () => {
    const { poses, maxX, minX } = layoutDominoes(fake(22), 18, 1);
    assert.equal(poses.length, 22);
    assert.ok(maxX - minX <= 24, `span ${maxX - minX}`);
    assert.ok(new Set(poses.map((p) => p.dir)).size > 1);
  });

  it("both arms wrap without overlapping, even with doubles", () => {
    const { poses } = layoutDominoes(fake(17, [0, 4, 8, 12, 16]), 18, 9);
    for (let i = 0; i < poses.length; i++) {
      for (let j = i + 1; j < poses.length; j++) {
        assert.equal(overlap(poses[i]!, poses[j]!), false, `${poses[i]!.id} overlaps ${poses[j]!.id}`);
      }
    }
  });

  it("does not move the first tile when the right end grows", () => {
    const start = fake(3);
    const a = layoutDominoes(start, 20, 1);
    const grown: Placed[] = [...start, { id: 99, a: 2, b: 3, left: 2, right: 3 }];
    const b = layoutDominoes(grown, 20, 1);
    const pa = a.poses.find((p) => p.id === 1)!;
    const pb = b.poses.find((p) => p.id === 1)!;
    assert.equal(pa.x, pb.x);
    assert.equal(pa.y, pb.y);
  });

  it("sends the left arm up and the right arm down", () => {
    const tiles = fake(18);
    const { poses } = layoutDominoes(tiles, 10, 9);
    const origin = poses.find((p) => p.id === 9)!;
    const left = poses.filter((p) => p.id < 9);
    const right = poses.filter((p) => p.id > 9);
    assert.ok(left.length > 2 && right.length > 2);
    assert.ok(Math.min(...left.map((p) => p.y)) < origin.y, "left should climb");
    assert.ok(Math.max(...right.map((p) => p.y)) > origin.y + 1, "right should drop more than one tile");
  });

  it("keeps a turn going for two tiles before snaking back", () => {
    const { poses } = layoutDominoes(fake(14), 8, 1);
    const ordered = poses;
    let turned = false;
    for (let i = 1; i < ordered.length - 1; i++) {
      const a = ordered[i]!;
      const b = ordered[i + 1]!;
      const aVert = a.dir === "N" || a.dir === "S";
      const bVert = b.dir === "N" || b.dir === "S";
      if (aVert && !a.double) {
        turned = true;
        assert.ok(bVert || Math.abs(b.x - a.x) <= 1, `tile ${b.id} (${b.dir}) snapped back after ${a.id} (${a.dir})`);
        break;
      }
    }
    assert.ok(turned, "expected a vertical connector");
  });

  it("lays doubles so the sprite matches the box", () => {
    const { poses } = layoutDominoes(fake(16, [0, 4, 8, 12]), 8, 8);
    for (const p of poses) {
      const t = boneTurn(p.dir, p.a, p.b, p.left, p.w > p.h);
      if (p.w > p.h) assert.equal(t.flat, true, `${p.id} wide but not flat`);
      if (p.h > p.w) assert.equal(t.flat, false, `${p.id} tall but flat`);
    }
  });
});
