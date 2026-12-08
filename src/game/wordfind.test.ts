import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { dragPath, generate, matchWord } from "./wordfind";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe("wordfind", () => {
  it("places every listed word on the grid", () => {
    const p = generate("easy", rng(42));
    assert.equal(p.size, 8);
    assert.ok(p.words.length >= 6);
    for (const w of p.words) {
      const spelled = w.cells.map((c) => p.grid[c.r * p.size + c.c]).join("");
      assert.equal(spelled, w.word);
    }
  });

  it("matches a dragged path and its reverse", () => {
    const p = generate("easy", rng(7));
    const w = p.words[0]!;
    assert.equal(matchWord(p, w.cells, new Set())?.word, w.word);
    assert.equal(matchWord(p, w.cells.slice().reverse(), new Set())?.word, w.word);
    const miss = dragPath({ r: 0, c: 0 }, { r: 0, c: 1 }, p.size);
    const hit = matchWord(p, miss, new Set());
    if (hit) assert.notEqual(hit.word, "");
  });
});
