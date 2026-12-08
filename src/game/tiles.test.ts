import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { KID_NAMES, TILES, tileLabel } from "./tiles";
import { TYPE_COUNT } from "./types";

describe("tile sets", () => {
  it("has 30 connect types and 42 solitaire faces", () => {
    assert.equal(TILES.length, 42);
    assert.equal(KID_NAMES.length, 42);
    assert.equal(new Set(KID_NAMES).size, 42);
    assert.equal(TYPE_COUNT, 30);
  });

  it("labels playtime tiles by picture name", () => {
    assert.equal(tileLabel(0, "kids"), "Sun");
    assert.equal(tileLabel(3, "kids"), "Heart");
    assert.equal(tileLabel(27, "classic"), "Red dragon");
    assert.equal(tileLabel(29, "classic"), "White dragon");
    assert.equal(tileLabel(30, "classic"), "East wind");
  });
});
