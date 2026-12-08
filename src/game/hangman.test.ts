import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { HANG_WORDS, pickHang } from "./hangman";

describe("hangman", () => {
  it("uses everyday 5–8 letter words", () => {
    assert.ok(HANG_WORDS.length > 1000);
    for (const w of HANG_WORDS) {
      assert.ok(w.length >= 5 && w.length <= 8, w);
      assert.match(w, /^[a-z]+$/);
    }
    assert.ok(!HANG_WORDS.includes("bitch" as never));
    assert.ok(!HANG_WORDS.includes("fucking" as never));
  });

  it("deals each length about equally", () => {
    const counts = { 5: 0, 6: 0, 7: 0, 8: 0 };
    let seed = 1;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let n = 0; n < 400; n++) {
      const w = pickHang(rand);
      counts[w.length as 5 | 6 | 7 | 8] += 1;
    }
    for (const n of [5, 6, 7, 8] as const) assert.ok(counts[n] > 40, `${n}:${counts[n]}`);
  });
});
