import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SQUARES } from "./squarely-data";
import { lockedFromGuesses, sideBank, squareColumns, squareKeyMarks, squareSolved } from "./squarely";
import { isWord } from "./word-list";

describe("squarely", () => {
  it("stores real word squares", () => {
    assert.ok(SQUARES.length >= 80);
    for (const rows of SQUARES) {
      const cols = squareColumns(rows);
      const ten = [...rows, ...cols];
      assert.equal(new Set(ten).size, 10);
      for (const w of ten) assert.ok(isWord(w), w);
    }
  });

  it("locks greens and parks leftover letters on the side", () => {
    const answer = "aloha";
    const guesses = ["aloft"];
    const locked = lockedFromGuesses(answer, guesses);
    assert.equal(locked[0], "a");
    assert.equal(locked[1], "l");
    assert.equal(locked[2], "o");
    assert.ok(sideBank(answer, guesses).includes("A"));
    assert.ok(!sideBank(answer, guesses).includes("H"));
  });

  it("keeps an extra copy on the side after some of that letter are green", () => {
    const side = sideBank("rarer", ["rainy", "ruder"]);
    const locked = lockedFromGuesses("rarer", ["rainy", "ruder"]);
    assert.equal(locked.join(""), "raer");
    assert.equal(locked[2], null);
    assert.equal(side, "R");
  });

  it("marks keyboard green only when every copy is locked", () => {
    const rows = ["mercy", "aloha", "rigor", "stern", "herds"] as const;
    const guesses = ["ratio", "storm"];
    const keys = squareKeyMarks([...rows], guesses);
    assert.equal(keys.u, undefined);
    assert.ok(keys.r === "present" || keys.r === "correct");
    assert.ok(squareSolved([...rows], ["mercy", "aloha", "rigor", "stern", "herds"]));
  });
});
