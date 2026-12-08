export type HexCoord = { q: number; r: number };

export type TangleTile = {
  endpoints: number[];
  rotation: number;
};

export type PlacedTile = TangleTile & { id: number };

export type TangleBoard = Readonly<Record<string, PlacedTile>>;

export type TraceStep = {
  key: string;
  coord: HexCoord;
  entry: number;
  exit: number;
};

export type TraceResult = {
  steps: TraceStep[];
  required: HexCoord | null;
  entryPort: number | null;
  ended: "open" | "wall" | "start" | "loop";
};

export const PLAY_RADIUS = 3;
export const WALL_RADIUS = 4;
export const TILE_QUEUE = 172;
// West in axial space. The board is drawn a quarter-turn from that, so this
// opening hex sits directly above the center.
export const START_SIDE = 4;
export const START_PORT_A = START_SIDE * 2;
export const START_PORT_B = START_SIDE * 2 + 1;

// Pointy-top axial neighbors in clockwise side order, starting at NE.
export const HEX_DIRS: readonly HexCoord[] = [
  { q: 1, r: -1 },
  { q: 1, r: 0 },
  { q: 0, r: 1 },
  { q: -1, r: 1 },
  { q: -1, r: 0 },
  { q: 0, r: -1 },
];

export function keyOf(c: HexCoord): string {
  return `${c.q},${c.r}`;
}

export function addHex(a: HexCoord, b: HexCoord): HexCoord {
  return { q: a.q + b.q, r: a.r + b.r };
}

export function hexDistance(c: HexCoord): number {
  const s = -c.q - c.r;
  return Math.max(Math.abs(c.q), Math.abs(c.r), Math.abs(s));
}

export function sideOfPort(port: number): number {
  return Math.floor((((port % 12) + 12) % 12) / 2);
}

export function oppositePort(port: number): number {
  const p = ((port % 12) + 12) % 12;
  const side = Math.floor(p / 2);
  const lane = p % 2;
  return (((side + 3) % 6) * 2) + (1 - lane);
}

export function neighborForPort(coord: HexCoord, port: number): HexCoord {
  return addHex(coord, HEX_DIRS[sideOfPort(port)]!);
}

export function rotatePort(port: number, rotation: number): number {
  return (port + 2 * (((rotation % 6) + 6) % 6)) % 12;
}

export function pairForPort(tile: TangleTile, worldPort: number): number {
  const rotation = ((tile.rotation % 6) + 6) % 6;
  const basePort = (worldPort - rotation * 2 + 120) % 12;
  const at = tile.endpoints.indexOf(basePort);
  if (at < 0) throw new Error(`Tile does not contain endpoint ${basePort}`);
  const mateAt = at % 2 === 0 ? at + 1 : at - 1;
  return rotatePort(tile.endpoints[mateAt]!, rotation);
}

export function shuffledEndpoints(rand: () => number = Math.random): number[] {
  const values = Array.from({ length: 12 }, (_, i) => i);
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [values[i], values[j]] = [values[j]!, values[i]!];
  }
  return values;
}

export function generateTile(rand: () => number = Math.random): TangleTile {
  return { endpoints: shuffledEndpoints(rand), rotation: 0 };
}

export function generateTileQueue(count = TILE_QUEUE, rand: () => number = Math.random): TangleTile[] {
  return Array.from({ length: count }, () => generateTile(rand));
}

export function rotateTile(tile: TangleTile, delta: number): TangleTile {
  return { ...tile, rotation: (tile.rotation + delta + 60) % 6 };
}

/** Trade the tile in hand with the spare. Neither one comes off the queue. */
export function swapTiles(current: TangleTile, spare: TangleTile): { current: TangleTile; spare: TangleTile } {
  return {
    current: { endpoints: spare.endpoints.slice(), rotation: spare.rotation },
    spare: { endpoints: current.endpoints.slice(), rotation: current.rotation },
  };
}

export function playableCoords(radius = PLAY_RADIUS): HexCoord[] {
  const result: HexCoord[] = [];
  for (let q = -radius; q <= radius; q++) {
    const rMin = Math.max(-radius, -q - radius);
    const rMax = Math.min(radius, -q + radius);
    for (let r = rMin; r <= rMax; r++) {
      if (q === 0 && r === 0) continue;
      result.push({ q, r });
    }
  }
  return result;
}

export function ringCoords(radius: number): HexCoord[] {
  if (radius <= 0) return [{ q: 0, r: 0 }];
  const out: HexCoord[] = [];
  for (let q = -radius; q <= radius; q++) {
    const rMin = Math.max(-radius, -q - radius);
    const rMax = Math.min(radius, -q + radius);
    for (let r = rMin; r <= rMax; r++) {
      const c = { q, r };
      if (hexDistance(c) === radius) out.push(c);
    }
  }
  return out;
}

export function initialTrace(): TraceResult {
  const required = addHex({ q: 0, r: 0 }, HEX_DIRS[START_SIDE]!);
  return {
    steps: [],
    required,
    entryPort: oppositePort(START_PORT_B),
    ended: "open",
  };
}

export function traceBoard(board: TangleBoard): TraceResult {
  let coord = addHex({ q: 0, r: 0 }, HEX_DIRS[START_SIDE]!);
  let entry = oppositePort(START_PORT_B);
  const steps: TraceStep[] = [];
  const seen = new Set<string>();

  while (true) {
    if (hexDistance(coord) > PLAY_RADIUS) {
      return { steps, required: null, entryPort: null, ended: "wall" };
    }

    if (coord.q === 0 && coord.r === 0) {
      return { steps, required: null, entryPort: null, ended: "start" };
    }

    const tile = board[keyOf(coord)];
    if (!tile) {
      return { steps, required: coord, entryPort: entry, ended: "open" };
    }

    const stateKey = `${keyOf(coord)}:${entry}`;
    if (seen.has(stateKey)) {
      return { steps, required: null, entryPort: null, ended: "loop" };
    }
    seen.add(stateKey);

    const exit = pairForPort(tile, entry);
    steps.push({ key: keyOf(coord), coord, entry, exit });
    const next = neighborForPort(coord, exit);
    const nextEntry = oppositePort(exit);

    if (next.q === 0 && next.r === 0) {
      // The center is a source. Coming back to it closes the run.
      return { steps, required: null, entryPort: null, ended: "start" };
    }

    if (hexDistance(next) > PLAY_RADIUS) {
      return { steps, required: null, entryPort: null, ended: "wall" };
    }

    coord = next;
    entry = nextEntry;
  }
}

/** Points earned by a placement: one per newly traveled segment, at least one. */
export function placementScore(before: number, after: number): number {
  return Math.max(1, after - before);
}

export function canonicalPairs(tile: TangleTile): string {
  const pairs: [number, number][] = [];
  for (let i = 0; i < 12; i += 2) {
    const a = tile.endpoints[i]!;
    const b = tile.endpoints[i + 1]!;
    pairs.push(a < b ? [a, b] : [b, a]);
  }
  pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return JSON.stringify(pairs);
}
