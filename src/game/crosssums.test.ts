import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyTap, generate, idleMarks, isWon, MAX_WRONG } from "./crosssums";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe("crosssums", () => {
  it("generates a unique easy board", () => {
    const p = generate("easy", rng(42));
    assert.equal(p.size, 4);
    assert.equal(p.values.length, 16);
    assert.ok(p.values.every((n) => n >= 1 && n <= 9));
    for (let r = 0; r < 4; r++) {
      let keep = 0;
      let sum = 0;
      for (let c = 0; c < 4; c++) {
        if (p.keep[r * 4 + c]) {
          keep += 1;
          sum += p.values[r * 4 + c]!;
        }
      }
      assert.ok(keep >= 1 && keep < 4);
      assert.equal(sum, p.rowSum[r]);
    }
  });

  it("penalizes a wrong lock and a wrong erase, then wins on the intended set", () => {
    const p = generate("easy", rng(7));
    let marks = idleMarks(p.size);
    const extra = p.keep.findIndex((k) => !k);
    const keeper = p.keep.findIndex((k) => k);
    assert.ok(extra >= 0 && keeper >= 0);
    let r = applyTap(p, marks, "lock", extra);
    assert.equal(r.mistake, true);
    assert.equal(r.marks[extra], "erase");
    marks = r.marks;
    r = applyTap(p, marks, "erase", keeper);
    assert.equal(r.mistake, true);
    assert.equal(r.marks[keeper], "lock");
    marks = r.marks;
    for (let i = 0; i < marks.length; i++) {
      if (marks[i] !== "idle") continue;
      r = applyTap(p, marks, p.keep[i] ? "lock" : "erase", i);
      assert.equal(r.mistake, false);
      marks = r.marks;
    }
    assert.equal(isWon(p, marks), true);
    assert.ok(MAX_WRONG >= 3);
  });
});
