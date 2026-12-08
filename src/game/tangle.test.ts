import test from "node:test";
import assert from "node:assert/strict";
import {
  PLAY_RADIUS,
  START_PORT_B,
  canonicalPairs,
  generateTile,
  generateTileQueue,
  hexDistance,
  initialTrace,
  keyOf,
  oppositePort,
  pairForPort,
  placementScore,
  playableCoords,
  ringCoords,
  rotateTile,
  swapTiles,
  sideOfPort,
  traceBoard,
  type PlacedTile,
} from "./tangle.ts";
import { normalizeRecords } from "./persist.ts";

function tile(pairs: [number, number][], id: number): PlacedTile {
  const endpoints: number[] = [];
  for (const [a, b] of pairs) endpoints.push(a, b);
  return { endpoints, rotation: 0, id };
}

test("classic board has 36 playable cells and 24 wall cells", () => {
  assert.equal(playableCoords().length, 36);
  assert.equal(ringCoords(4).length, 24);
  assert.ok(playableCoords().every((c) => hexDistance(c) <= PLAY_RADIUS && !(c.q === 0 && c.r === 0)));
});

test("opposite ports reverse lanes across a seam", () => {
  for (let p = 0; p < 12; p++) {
    assert.equal(oppositePort(oppositePort(p)), p);
    assert.equal((sideOfPort(p) + 3) % 6, sideOfPort(oppositePort(p)));
  }
});

test("rotation changes the world-facing pair by two ports per step", () => {
  const sample = { endpoints: [0, 5, 1, 7, 2, 9, 3, 11, 4, 6, 8, 10], rotation: 0 };
  assert.equal(pairForPort(sample, 0), 5);
  const rotated = rotateTile(sample, 1);
  assert.equal(pairForPort(rotated, 2), 7);
  assert.equal(rotateTile(sample, -1).rotation, 5);
});

test("generated tile pairs all twelve endpoints exactly once", () => {
  const sample = generateTile(() => 0.37);
  assert.deepEqual([...sample.endpoints].sort((a, b) => a - b), Array.from({ length: 12 }, (_, i) => i));
  assert.equal(JSON.parse(canonicalPairs(sample)).length, 6);
});

test("initial trace points from the center into the first playable cell", () => {
  const trace = initialTrace();
  assert.equal(trace.ended, "open");
  assert.equal(trace.required && keyOf(trace.required), "-1,0");
  assert.equal(trace.entryPort, oppositePort(START_PORT_B));
});

test("a placed tile extends the path, and a straight run can hit the wall", () => {
  const first = initialTrace();
  const board = {
    "-1,0": tile([[2, 8], [0, 1], [3, 4], [5, 6], [7, 9], [10, 11]], 0),
  };
  const step = traceBoard(board);
  assert.equal(step.steps.length, 1);
  assert.equal(step.ended, "open");
  assert.equal(step.steps[0]?.exit, 8);
  assert.equal(placementScore(first.steps.length, step.steps.length), 1);

  const outward = {
    ...board,
    "-2,0": tile([[3, 8], [0, 1], [2, 4], [5, 6], [7, 9], [10, 11]], 1),
    "-3,0": tile([[3, 8], [0, 1], [2, 4], [5, 6], [7, 9], [10, 11]], 2),
  };
  const wall = traceBoard(outward);
  assert.equal(wall.ended, "wall");
  assert.equal(wall.steps.length, 3);
  assert.equal(placementScore(1, 3), 2);
});

test("swap trades the spare with the tile in hand and leaves the queue alone", () => {
  let n = 0;
  const rand = () => ((n += 1) * 17 % 100) / 100;
  const queue = generateTileQueue(4, rand);
  const spare0 = generateTile(rand);
  const hand = rotateTile({ endpoints: queue[0]!.endpoints.slice(), rotation: 0 }, 1);
  const spare = rotateTile({ endpoints: spare0.endpoints.slice(), rotation: 0 }, 2);
  const traded = swapTiles(hand, spare);
  assert.deepEqual(traded.current.endpoints, spare.endpoints);
  assert.equal(traded.current.rotation, spare.rotation);
  assert.deepEqual(traded.spare.endpoints, hand.endpoints);
  assert.equal(traded.spare.rotation, hand.rotation);
  const next = queue[1]!;
  assert.notDeepEqual(traded.current.endpoints, next.endpoints);
  assert.notDeepEqual(traded.spare.endpoints, next.endpoints);
});

test("tangle records keep a best score and drop a broken continue", () => {
  const fresh = normalizeRecords({ version: 1 });
  assert.equal(fresh.tangle.best, null);
  assert.equal(fresh.tangle.continue, null);
  assert.equal(fresh.tangle.touchSeen, false);
  assert.equal(fresh.tangle.boardTap, false);

  const kept = normalizeRecords({
    version: 1,
    activeGame: "tangle",
    tangle: {
      games: 2,
      best: 14,
      touchSeen: false,
      boardTap: false,
      continue: {
        board: [{ key: "1,0", endpoints: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], rotation: 1, id: 0 }],
        queue: [Array.from({ length: 12 }, (_, i) => i)],
        queueIndex: 0,
        rotation: 2,
        score: 3,
        longestPath: 3,
        placements: 1,
      },
    },
  });
  assert.equal(kept.activeGame, "tangle");
  assert.equal(kept.tangle.best, 14);
  assert.equal(kept.tangle.continue?.board[0]?.key, "1,0");
  assert.equal(kept.tangle.continue?.rotation, 2);
  assert.equal(kept.tangle.continue?.swap, undefined);

  const withSpare = normalizeRecords({
    version: 1,
    tangle: {
      games: 1,
      best: 9,
      touchSeen: false,
      boardTap: false,
      continue: {
        board: [],
        queue: [Array.from({ length: 12 }, (_, i) => i), Array.from({ length: 12 }, (_, i) => (i + 1) % 12)],
        queueIndex: 0,
        rotation: 0,
        swap: [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
        swapRotation: 4,
        score: 0,
        longestPath: 0,
        placements: 0,
      },
    },
  });
  assert.equal(withSpare.tangle.continue?.swapRotation, 4);
  assert.equal(withSpare.tangle.continue?.swap?.[0], 11);

  const dropped = normalizeRecords({
    version: 1,
    tangle: { games: 1, best: 4, continue: { board: [{ key: "9,9" }], queue: [], queueIndex: 0 } },
  } as never);
  assert.equal(dropped.tangle.best, 4);
  assert.equal(dropped.tangle.continue, null);
  assert.equal(dropped.tangle.touchSeen, false);
  assert.equal(dropped.tangle.boardTap, false);

  const seen = normalizeRecords({
    version: 1,
    tangle: { games: 1, best: 2, continue: null, touchSeen: true, boardTap: true },
  });
  assert.equal(seen.tangle.touchSeen, true);
  assert.equal(seen.tangle.boardTap, true);
});
