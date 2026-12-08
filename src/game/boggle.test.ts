import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  BOGGLE_WORDS,
  cellLetters,
  DICE_CLASSIC,
  DICE_NEW,
  findPath,
  pathWord,
  scoreWord,
  solveBoard,
  throwBoard,
  typeLetter,
  rotIndex,
  unrotIndex,
} from "./boggle.ts";
import { normalizeRecords } from "./persist.ts";

describe("boggle pack", () => {
  it("has a 3–16 letter list with no lone Q", () => {
    assert.ok(BOGGLE_WORDS.length > 100000);
    assert.ok(BOGGLE_WORDS.includes("CAT"));
    assert.ok(BOGGLE_WORDS.includes("STRENGTH"));
    assert.equal(BOGGLE_WORDS.includes("QI"), false);
    assert.ok(BOGGLE_WORDS.includes("QUARTZ"));
    for (const w of [BOGGLE_WORDS[0], BOGGLE_WORDS.at(-1)]) {
      assert.ok(w && w.length >= 3 && w.length <= 16);
    }
  });
});

describe("boggle dice", () => {
  it("throws 16 faces from the chosen set, mapping Q to Qu", () => {
    assert.equal(DICE_NEW.length, 16);
    assert.equal(DICE_CLASSIC.length, 16);
    const board = throwBoard("new", () => 0);
    assert.equal(board.length, 16);
    for (const ch of board) assert.ok(ch === "Qu" || /^[A-Z]$/.test(ch));
  });
});

describe("boggle play", () => {
  const cells = [
    "C", "A", "T", "S",
    "R", "E", "N", "I",
    "A", "L", "P", "O",
    "T", "E", "Qu", "D",
  ];

  it("scores by official length table", () => {
    assert.equal(scoreWord("CAT"), 1);
    assert.equal(scoreWord("CATS"), 1);
    assert.equal(scoreWord("TRAIN"), 2);
    assert.equal(scoreWord("PLANET"), 3);
    assert.equal(scoreWord("LETTERS"), 5);
    assert.equal(scoreWord("STRENGTH"), 11);
  });

  it("finds a path for CAT and extends to CATS", () => {
    const cat = findPath(cells, "CAT");
    assert.deepEqual(cat, [0, 1, 2]);
    assert.equal(pathWord(cells, cat!), "CAT");
    const cats = findPath(cells, "CATS", cat!);
    assert.deepEqual(cats, [0, 1, 2, 3]);
  });

  it("keeps typing a prefix and restarts if the next letter starts a new word", () => {
    const cat = findPath(cells, "CAT")!;
    const cats = typeLetter(cells, "CAT", cat, "S");
    assert.equal(cats?.typed, "CATS");
    assert.deepEqual(cats?.path, [0, 1, 2, 3]);

    const again = typeLetter(cells, "CAT", cat, "C");
    assert.equal(again?.typed, "C");
    assert.deepEqual(again?.path, [0]);

    assert.equal(typeLetter(cells, "CAT", cat, "Z"), null);
    assert.equal(typeLetter(cells, "", [], "Z"), null);
  });

  it("treats Qu as two letters", () => {
    assert.equal(cellLetters("Qu"), "QU");
    const path = findPath(cells, "QUOD");
    assert.ok(path);
    assert.equal(pathWord(cells, path!), "QUOD");
    assert.ok(path!.includes(14));
  });

  it("solves the sample board", () => {
    const words = solveBoard(cells);
    assert.ok(words.includes("CAT"));
    assert.ok(words.includes("CATS"));
    assert.ok(words.includes("RATE"));
    assert.ok(words.includes("POUND") || words.includes("QUOD") || words.length > 20);
    assert.ok(words.every((w) => w.length >= 3));
  });

  it("rotates the grid clockwise with upright letters", () => {
    assert.equal(rotIndex(0, 1), 3);
    assert.equal(rotIndex(3, 1), 15);
    assert.equal(rotIndex(15, 1), 12);
    assert.equal(rotIndex(12, 1), 0);
    assert.equal(unrotIndex(3, 1), 0);
    for (let i = 0; i < 16; i++) {
      assert.equal(unrotIndex(rotIndex(i, 1), 1), i);
      assert.equal(rotIndex(i, 4), i);
    }
    const vis = Array.from({ length: 16 }, (_, v) => cells[unrotIndex(v, 1)]);
    assert.deepEqual(vis, [
      "T", "A", "R", "C",
      "E", "L", "E", "A",
      "Qu", "P", "N", "T",
      "D", "O", "I", "S",
    ]);
  });
});

describe("boggle persist", () => {
  it("defaults and keeps a continue board", () => {
    const missing = normalizeRecords({ version: 1 });
    assert.equal(missing.boggle.mode, "timed");
    assert.equal(missing.boggle.dice, "new");
    assert.equal(missing.boggle.continue, null);

    const cells = Array.from({ length: 16 }, (_, i) => (i === 0 ? "Qu" : "A"));
    const r = normalizeRecords({
      version: 1,
      activeGame: "boggle",
      boggle: {
        mode: "free",
        dice: "classic",
        games: 4,
        best: { timed: 22, free: 40 },
        continue: { cells, found: ["cat"], elapsed: 12, mode: "free", dice: "classic" },
      },
    });
    assert.equal(r.activeGame, "boggle");
    assert.equal(r.boggle.mode, "free");
    assert.equal(r.boggle.dice, "classic");
    assert.equal(r.boggle.best.timed, 22);
    assert.equal(r.boggle.continue?.cells[0], "Qu");
    assert.equal(r.boggle.continue?.found[0], "CAT");
  });
});
