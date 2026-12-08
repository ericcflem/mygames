import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  XW_PACK,
  cellNum,
  emptyFill,
  isSolved,
  nextClue,
  pickPuzzle,
  puzzleById,
  stepCell,
  wordAt,
  wrongCells,
} from "./crossword.ts";

describe("crossword pack", () => {
  it("has 36 unique puzzles with clues that match the grid", () => {
    assert.equal(XW_PACK.length, 36);
    assert.equal(new Set(XW_PACK.map((p) => p.id)).size, 36);
    for (const p of XW_PACK) {
      assert.ok(p.size === 10 || p.size === 15);
      assert.equal(p.grid.length, p.size);
      assert.ok(p.across.length > 0);
      assert.ok(p.down.length > 0);
      for (const w of p.across) {
        const letters = Array.from({ length: w.length }, (_, i) => p.grid[w.row]![w.col + i]).join("");
        assert.equal(letters, w.answer);
        assert.ok(w.clue.length > 2);
      }
      for (const w of p.down) {
        const letters = Array.from({ length: w.length }, (_, i) => p.grid[w.row + i]![w.col]).join("");
        assert.equal(letters, w.answer);
        assert.ok(w.clue.length > 2);
      }
    }
  });
});

describe("crossword play", () => {
  const p = puzzleById("10-easy-animals")!;

  it("loads the mini animals puzzle", () => {
    assert.ok(p);
    assert.equal(p.size, 10);
    const w = p.across[0]!;
    assert.equal(cellNum(p, w.row, w.col), w.number);
    assert.equal(wordAt(p, w.row, w.col, "across")?.answer, w.answer);
  });

  it("solves when every white cell matches", () => {
    const fill = p.grid.map((row) => row.map((ch) => ch ?? ""));
    assert.equal(isSolved(p, fill), true);
    assert.equal(isSolved(p, emptyFill(p)), false);
  });

  it("flags a wrong letter", () => {
    const fill = emptyFill(p);
    const w = p.across[0]!;
    fill[w.row]![w.col] = w.answer[0] === "A" ? "B" : "A";
    assert.equal(wrongCells(p, fill).has(`${w.row},${w.col}`), true);
  });

  it("steps over black squares", () => {
    let found = false;
    for (let r = 0; r < p.size && !found; r++) {
      for (let c = 0; c < p.size - 2; c++) {
        if (p.grid[r]![c] && !p.grid[r]![c + 1] && p.grid[r]![c + 2]) {
          const [nr, nc] = stepCell(p, r, c, 0, 1);
          assert.equal(nr, r);
          assert.equal(nc, c + 2);
          found = true;
          break;
        }
      }
    }
    assert.equal(found, true);
  });

  it("walks to the next clue and wraps lists", () => {
    const first = p.across[0]!;
    const second = p.across[1]!;
    const next = nextClue(p, "across", first.number);
    assert.equal(next.dir, "across");
    assert.equal(next.clue.number, second.number);
    const last = p.across[p.across.length - 1]!;
    const wrap = nextClue(p, "across", last.number);
    assert.equal(wrap.dir, "down");
    assert.equal(wrap.clue.number, p.down[0]!.number);
  });

  it("reuses a seen puzzle when the pool is exhausted", () => {
    const only = XW_PACK.filter((x) => x.size === 10 && x.difficulty === "easy" && x.theme === "animals");
    assert.equal(only.length, 1);
    const one = pickPuzzle(10, "easy", "animals", [], () => 0);
    const again = pickPuzzle(10, "easy", "animals", [one.id], () => 0);
    assert.equal(again.id, one.id);
  });
});
