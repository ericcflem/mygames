import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normalizeRecords } from "./persist";

describe("normalizeRecords", () => {
  it("migrates a classic bestTime onto 10×12", () => {
    const r = normalizeRecords({ version: 1, bestTime: 87, wins: 3, games: 5, muted: false, tileSet: "classic" });
    assert.equal(r.bestTimes.classic.full, 87);
    assert.equal(r.bestTimes.kids.full, null);
    assert.equal(r.size, "full");
    assert.equal(r.zen, false);
    assert.equal(r.continue, null);
    assert.equal(r.tableTheme, "felt-green");
    assert.equal(r.activeGame, "mahjong");
    assert.equal(r.klondike.draw, 3);
    assert.equal(r.klondike.recycle, "unlimited");
    assert.equal(r.blackjack.bank, 1000);
    assert.equal(r.blackjack.continue, null);
    assert.equal(r.shanghai.layout, "turtle");
    assert.equal(r.shanghai.tileSet, "classic");
    assert.equal(r.wordchain.wins, 0);
    assert.equal(r.tripeaks.wrap, true);
    assert.equal(r.tripeaks.continue.classic, null);
    assert.equal(r.tripeaks.bestTime.classicWrap, null);
    assert.equal(r.tripeaks.bestStock.classicWrap, null);
    assert.equal(r.bridges.diff, "easy");
    assert.equal(r.bridges.continue, null);
    assert.equal(r.colors.players, 2);
    assert.equal(r.colors.continue, null);
  });

  it("keeps per-set times when present", () => {
    const r = normalizeRecords({
      version: 1,
      bestTimes: {
        classic: { intro: 12, short: 40, full: 90 },
        kids: { intro: 9, short: null, full: 110 },
      },
      tileSet: "kids",
      size: "short",
      zen: true,
    });
    assert.equal(r.bestTimes.classic.intro, 12);
    assert.equal(r.bestTimes.kids.full, 110);
    assert.equal(r.tileSet, "kids");
    assert.equal(r.size, "short");
    assert.equal(r.zen, true);
    assert.equal(r.tableTheme, "felt-teal");
  });

  it("keeps an explicit table theme", () => {
    const r = normalizeRecords({
      version: 1,
      tileSet: "classic",
      tableTheme: "solid-ink",
    });
    assert.equal(r.tableTheme, "solid-ink");
  });

  it("loads an old tripeaks save with one shared won/played count", () => {
    const r = normalizeRecords({
      version: 1,
      tripeaks: {
        wins: 6,
        games: 9,
        wrap: true,
        bestLeft: { classicWrap: 0, classicPlain: 4, reverseWrap: 2, reversePlain: null },
        bestTime: { classicWrap: 87.4, classicPlain: null, reverseWrap: 120, reversePlain: null },
        bestStock: { classicWrap: 8, classicPlain: null, reverseWrap: 3, reversePlain: null },
        continue: { classic: null, reverse: null },
      },
    } as unknown as Parameters<typeof normalizeRecords>[0]);
    assert.deepEqual(r.tripeaks.tally, { classic: { wins: 0, games: 0 }, reverse: { wins: 0, games: 0 } });
    assert.equal(r.tripeaks.bestLeft.classicWrap, 0);
    assert.equal(r.tripeaks.bestTime.classicWrap, 87.4);
    assert.equal(r.tripeaks.bestStock.classicWrap, 8);
    assert.equal(r.tripeaks.bestTime.classicPlain, null);
    assert.equal(r.tripeaks.bestStock.reverseWrap, 3);
    assert.equal(r.tripeaks.bestTime.reversePlain, null);
  });

  it("keeps tripeaks and reverse tripeaks won/played counts separate", () => {
    const r = normalizeRecords({
      version: 1,
      tripeaks: {
        tally: { classic: { wins: 4, games: 7 }, reverse: { wins: 1, games: 3 } },
        wrap: false,
      },
    } as unknown as Parameters<typeof normalizeRecords>[0]);
    assert.deepEqual(r.tripeaks.tally.classic, { wins: 4, games: 7 });
    assert.deepEqual(r.tripeaks.tally.reverse, { wins: 1, games: 3 });
    assert.equal(r.tripeaks.wrap, false);
  });

  it("defaults crossword records and keeps a continue fill", () => {
    const missing = normalizeRecords({ version: 1 });
    assert.equal(missing.crossword.size, 10);
    assert.equal(missing.crossword.diff, "easy");
    assert.equal(missing.crossword.theme, "any");
    assert.equal(missing.crossword.continue, null);
    assert.equal(missing.crossword.checkErrors, true);
    assert.equal(missing.activeGame, "mahjong");

    const fill = Array.from({ length: 10 }, () => Array.from({ length: 10 }, () => ""));
    fill[0]![0] = "b";
    const r = normalizeRecords({
      version: 1,
      activeGame: "crossword",
      crossword: {
        size: 15,
        diff: "hard",
        theme: "food",
        wins: 2,
        games: 3,
        seen: ["10-easy-animals"],
        best: { mini: 88, standard: null },
        checkErrors: false,
        continue: {
          id: "10-easy-animals",
          fill,
          dir: "down",
          r: 4,
          c: 2,
          elapsed: 12.5,
        },
      },
    });
    assert.equal(r.activeGame, "crossword");
    assert.equal(r.crossword.size, 15);
    assert.equal(r.crossword.diff, "hard");
    assert.equal(r.crossword.theme, "food");
    assert.equal(r.crossword.wins, 2);
    assert.equal(r.crossword.checkErrors, false);
    assert.equal(r.crossword.best.mini, 88);
    assert.equal(r.crossword.best.standard, null);
    assert.equal(r.crossword.seen[0], "10-easy-animals");
    assert.equal(r.crossword.continue?.fill[0]![0], "B");
    assert.equal(r.crossword.continue?.dir, "down");
    assert.equal(r.crossword.continue?.r, 4);
  });
});
