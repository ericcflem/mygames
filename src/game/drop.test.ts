import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { COLS, ROWS, canDrop, cascadeFrom, dropTile, emptyBoard, isOver, playDrop, spawnCap } from "./drop";

function col(vals: number[]) {
  const b = emptyBoard();
  let r = ROWS - 1;
  for (const v of vals) {
    b[r]![0] = v;
    r -= 1;
  }
  return b;
}

describe("drop 2048", () => {
  it("drops a tile to the bottom of an empty column", () => {
    const d = dropTile(emptyBoard(), 2, 2);
    assert.ok(d);
    assert.equal(d.row, ROWS - 1);
    assert.equal(d.board[ROWS - 1]![2], 2);
  });

  it("merges two 2s into a 4 on the dropped tile", () => {
    const b = col([2]);
    const out = playDrop(b, 0, 2);
    assert.ok(out);
    assert.equal(out.board[ROWS - 1]![0], 4);
    assert.equal(out.score, 4);
    assert.equal(out.board[ROWS - 2]![0], 0);
  });

  it("keeps a sideways merge on the column that just landed", () => {
    const b = emptyBoard();
    b[ROWS - 1]![1] = 2;
    const out = playDrop(b, 2, 2);
    assert.ok(out);
    assert.equal(out.board[ROWS - 1]![2], 4);
    assert.equal(out.board[ROWS - 1]![1], 0);
    assert.equal(out.score, 4);
  });

  it("chains 2 onto 2 onto 4 into 8", () => {
    const b = col([4, 2]);
    const out = playDrop(b, 0, 2);
    assert.ok(out);
    assert.equal(out.board[ROWS - 1]![0], 8);
    assert.equal(out.score, 4 + 8);
  });

  it("reports each merge as its own cascade step", () => {
    const b = col([4, 2]);
    const landed = dropTile(b, 0, 2);
    assert.ok(landed);
    const waves = cascadeFrom(landed.board, landed.row, 0);
    assert.equal(waves.steps.length, 2);
    assert.equal(waves.steps[0]!.score, 4);
    assert.equal(waves.steps[1]!.score, 8);
  });

  it("absorbs a matching neighbor into the new tile, then that result", () => {
    const b = emptyBoard();
    b[ROWS - 1]![0] = 2;
    b[ROWS - 1]![2] = 4;
    const out = playDrop(b, 1, 2);
    assert.ok(out);
    assert.equal(out.board[ROWS - 1]![1], 8);
    assert.equal(out.board[ROWS - 1]![0], 0);
    assert.equal(out.board[ROWS - 1]![2], 0);
  });

  it("merges three in a row one step higher than a pair", () => {
    const b = emptyBoard();
    b[ROWS - 1]![0] = 8;
    b[ROWS - 1]![2] = 8;
    const out = playDrop(b, 1, 8);
    assert.ok(out);
    assert.equal(out.board[ROWS - 1]![1], 32);
    assert.equal(out.board[ROWS - 1]![0], 0);
    assert.equal(out.board[ROWS - 1]![2], 0);
    assert.equal(out.score, 32);
  });

  it("merges an L of three after a pair creates the third", () => {
    const b = emptyBoard();
    b[ROWS - 1]![1] = 8;
    b[ROWS - 2]![1] = 4;
    b[ROWS - 2]![0] = 8;
    const out = playDrop(b, 1, 4);
    assert.ok(out);
    assert.equal(out.board[ROWS - 1]![1], 32);
    assert.equal(out.board[ROWS - 2]![0], 0);
    assert.equal(out.score, 8 + 32);
  });

  it("rejects a drop into a full column", () => {
    const b = emptyBoard();
    for (let r = 0; r < ROWS; r++) b[r]![0] = 2 + (r % 2) * 2;
    assert.equal(canDrop(b, 0), false);
    assert.equal(playDrop(b, 0, 2), null);
  });

  it("is over when every column is packed", () => {
    const b = emptyBoard();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) b[r]![c] = 2 + ((r + c) % 3) * 2;
    }
    assert.equal(isOver(b), true);
  });

  it("unlocks higher drops as the well’s top tile grows", () => {
    assert.equal(spawnCap(0), 4);
    assert.equal(spawnCap(16), 4);
    assert.equal(spawnCap(32), 8);
    assert.equal(spawnCap(64), 16);
    assert.equal(spawnCap(128), 32);
    assert.equal(spawnCap(256), 64);
    assert.equal(spawnCap(512), 128);
    assert.equal(spawnCap(1024), 256);
    assert.equal(spawnCap(2048), 512);
  });
});
