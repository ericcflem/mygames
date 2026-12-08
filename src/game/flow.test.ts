import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dealFlow, emptyPaths, isWon, occupancy, ptEq, stepTo } from "./flow";

describe("flow", () => {
  it("covers every cell exactly once with paired endpoints", () => {
    for (const size of [6, 9, 12] as const) {
      for (let n = 0; n < 4; n++) {
        const p = dealFlow(size, () => (0.27 + n * 0.19 + size * 0.03) % 1);
        assert.equal(p.size, size);
        assert.ok(p.pairs.length >= 2);
        const seen = new Set<string>();
        for (let i = 0; i < p.solution.length; i++) {
          const path = p.solution[i]!;
          assert.ok(path.length >= 2);
          assert.ok(ptEq(path[0]!, p.pairs[i]!.a));
          assert.ok(ptEq(path[path.length - 1]!, p.pairs[i]!.b));
          for (const cell of path) {
            const k = `${cell.r},${cell.c}`;
            assert.equal(seen.has(k), false, `overlap ${k} on ${size}`);
            seen.add(k);
          }
        }
        assert.equal(seen.size, size * size);
        assert.equal(isWon(p, emptyPaths(p)), false);
        assert.equal(isWon(p, p.solution), true);
        const g = occupancy(size, p.pairs, p.solution);
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) assert.notEqual(g[r]![c], null);
        }
      }
    }
  });

  it("stops a pipe at the matching dot instead of running past it", () => {
    const p = dealFlow(6, () => 0.41);
    const color = 0;
    const path = p.solution[color]!;
    const prefix = path.slice(0, -1);
    const end = path[path.length - 1]!;
    let paths = emptyPaths(p);
    paths[color] = prefix.map((c) => ({ ...c }));
    const hit = stepTo(p, paths, color, end.r, end.c);
    assert.ok(hit);
    paths = hit;
    assert.equal(paths[color]!.length, path.length);
    assert.ok(ptEq(paths[color]![paths[color]!.length - 1]!, end));
    const beyond = p.solution.flat().find((c) => {
      const last = paths[color]![paths[color]!.length - 1]!;
      return Math.abs(c.r - last.r) + Math.abs(c.c - last.c) === 1 && !paths[color]!.some((x) => ptEq(x, c));
    });
    if (beyond) {
      const past = stepTo(p, paths, color, beyond.r, beyond.c);
      assert.equal(past, null);
    }
  });
});
