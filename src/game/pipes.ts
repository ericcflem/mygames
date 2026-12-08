import { mulberry32, shuffle } from "./board";

export const N = 1;
export const E = 2;
export const S = 4;
export const W = 8;

export const DIRS: { bit: number; opp: number; dr: number; dc: number }[] = [
  { bit: N, opp: S, dr: -1, dc: 0 },
  { bit: E, opp: W, dr: 0, dc: 1 },
  { bit: S, opp: N, dr: 1, dc: 0 },
  { bit: W, opp: E, dr: 0, dc: -1 },
];

export type PipesDiff = "easy" | "medium" | "hard";

export const PIPES_ORDER: PipesDiff[] = ["easy", "medium", "hard"];

export const PIPES_LEVELS: Record<PipesDiff, { rows: number; cols: number; label: string }> = {
  easy: { rows: 5, cols: 5, label: "Easy" },
  medium: { rows: 7, cols: 7, label: "Medium" },
  hard: { rows: 9, cols: 9, label: "Hard" },
};

export type PipesPuzzle = {
  rows: number;
  cols: number;
  tiles: number[];
  solution: number[];
};

export function rotateCW(mask: number): number {
  return ((mask << 1) & 15) | ((mask >> 3) & 1);
}

export function rotateN(mask: number, n: number): number {
  let m = mask & 15;
  const k = ((n % 4) + 4) % 4;
  for (let i = 0; i < k; i++) m = rotateCW(m);
  return m;
}

export function popcount(mask: number): number {
  return ((mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1) + ((mask >> 3) & 1)) as number;
}

export function cloneTiles(tiles: number[]): number[] {
  return tiles.slice();
}

export function at(rows: number, cols: number, r: number, c: number): number | null {
  if (r < 0 || c < 0 || r >= rows || c >= cols) return null;
  return r * cols + c;
}

export function armJoins(tiles: number[], rows: number, cols: number, i: number, dir: (typeof DIRS)[number]): boolean {
  const mask = tiles[i]!;
  if ((mask & dir.bit) === 0) return false;
  const r = Math.floor(i / cols);
  const c = i % cols;
  const j = at(rows, cols, r + dir.dr, c + dir.dc);
  if (j == null) return false;
  return (tiles[j]! & dir.opp) !== 0;
}

export function matchedEdges(tiles: number[], rows: number, cols: number): number {
  let n = 0;
  for (let i = 0; i < tiles.length; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    if (c + 1 < cols && (tiles[i]! & E) && (tiles[i + 1]! & W)) n += 1;
    if (r + 1 < rows && (tiles[i]! & S) && (tiles[i + cols]! & N)) n += 1;
  }
  return n;
}

export function leaks(tiles: number[], rows: number, cols: number): boolean {
  for (let i = 0; i < tiles.length; i++) {
    const mask = tiles[i]!;
    const r = Math.floor(i / cols);
    const c = i % cols;
    for (const d of DIRS) {
      const open = (mask & d.bit) !== 0;
      const j = at(rows, cols, r + d.dr, c + d.dc);
      const rec = j != null && (tiles[j]! & d.opp) !== 0;
      if (open !== rec) return true;
    }
  }
  return false;
}

export function visitedFrom(tiles: number[], rows: number, cols: number, start = 0): Set<number> {
  const seen = new Set<number>();
  const stack = [start];
  while (stack.length) {
    const i = stack.pop()!;
    if (seen.has(i)) continue;
    seen.add(i);
    const r = Math.floor(i / cols);
    const c = i % cols;
    for (const d of DIRS) {
      if (!armJoins(tiles, rows, cols, i, d)) continue;
      const j = at(rows, cols, r + d.dr, c + d.dc);
      if (j != null && !seen.has(j)) stack.push(j);
    }
  }
  return seen;
}

export function isWon(tiles: number[], rows: number, cols: number): boolean {
  const n = rows * cols;
  if (tiles.length !== n) return false;
  if (leaks(tiles, rows, cols)) return false;
  if (visitedFrom(tiles, rows, cols, 0).size !== n) return false;
  return matchedEdges(tiles, rows, cols) === n - 1;
}

export function turnsTo(from: number, to: number): number {
  let m = from & 15;
  const want = to & 15;
  for (let i = 0; i < 4; i++) {
    if (m === want) return i;
    m = rotateCW(m);
  }
  return -1;
}

export function applyHint(tiles: number[], solution: number[]): { next: number[]; index: number } | null {
  for (let i = 0; i < tiles.length; i++) {
    const t = turnsTo(tiles[i]!, solution[i]!);
    if (t > 0) {
      const next = tiles.slice();
      next[i] = solution[i]!;
      return { next, index: i };
    }
  }
  return null;
}

function kruskalTree(rows: number, cols: number, rand: () => number): number[] {
  const n = rows * cols;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (a: number): number => {
    let i = a;
    while (parent[i] !== i) i = parent[i]!;
    let b = a;
    while (b !== i) {
      const nx = parent[b]!;
      parent[b] = i;
      b = nx;
    }
    return i;
  };
  const union = (a: number, b: number) => {
    const pa = find(a);
    const pb = find(b);
    if (pa === pb) return false;
    parent[pb] = pa;
    return true;
  };

  type Edge = { a: number; b: number; ba: number; bb: number };
  const edges: Edge[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (c + 1 < cols) edges.push({ a: i, b: i + 1, ba: E, bb: W });
      if (r + 1 < rows) edges.push({ a: i, b: i + cols, ba: S, bb: N });
    }
  }
  const order = shuffle(edges, rand);
  const masks = new Array<number>(n).fill(0);
  let used = 0;
  for (const e of order) {
    if (!union(e.a, e.b)) continue;
    masks[e.a]! |= e.ba;
    masks[e.b]! |= e.bb;
    used += 1;
    if (used === n - 1) break;
  }
  return masks;
}

function dfsTree(rows: number, cols: number, rand: () => number): number[] {
  const n = rows * cols;
  const masks = new Array<number>(n).fill(0);
  const seen = new Array<boolean>(n).fill(false);
  const start = Math.floor(rand() * n);
  const stack = [start];
  seen[start] = true;
  while (stack.length) {
    const i = stack[stack.length - 1]!;
    const r = Math.floor(i / cols);
    const c = i % cols;
    const opts: { j: number; bit: number; opp: number }[] = [];
    for (const d of DIRS) {
      const j = at(rows, cols, r + d.dr, c + d.dc);
      if (j == null || seen[j]) continue;
      opts.push({ j, bit: d.bit, opp: d.opp });
    }
    if (!opts.length) {
      stack.pop();
      continue;
    }
    const pick = opts[Math.floor(rand() * opts.length)]!;
    masks[i]! |= pick.bit;
    masks[pick.j]! |= pick.opp;
    seen[pick.j] = true;
    stack.push(pick.j);
  }
  return masks;
}

function primTree(rows: number, cols: number, rand: () => number): number[] {
  const n = rows * cols;
  const masks = new Array<number>(n).fill(0);
  const inTree = new Array<boolean>(n).fill(false);
  const start = Math.floor(rand() * n);
  inTree[start] = true;
  type Fringe = { a: number; b: number; ba: number; bb: number };
  const fringe: Fringe[] = [];
  const addFringe = (i: number) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    for (const d of DIRS) {
      const j = at(rows, cols, r + d.dr, c + d.dc);
      if (j == null || inTree[j]) continue;
      fringe.push({ a: i, b: j, ba: d.bit, bb: d.opp });
    }
  };
  addFringe(start);
  let used = 0;
  while (fringe.length && used < n - 1) {
    const k = Math.floor(rand() * fringe.length);
    const e = fringe.splice(k, 1)[0]!;
    if (inTree[e.b]) continue;
    masks[e.a]! |= e.ba;
    masks[e.b]! |= e.bb;
    inTree[e.b] = true;
    used += 1;
    addFringe(e.b);
  }
  return masks;
}

function spanningMasks(rows: number, cols: number, rand: () => number): number[] {
  const pick = rand();
  if (pick < 0.34) return dfsTree(rows, cols, rand);
  if (pick < 0.67) return primTree(rows, cols, rand);
  return kruskalTree(rows, cols, rand);
}

export function dealPipes(diff: PipesDiff, rand: () => number = Math.random): PipesPuzzle {
  const { rows, cols } = PIPES_LEVELS[diff];
  return dealPipesSize(rows, cols, rand);
}

export function dealPipesSize(rows: number, cols: number, rand: () => number = Math.random): PipesPuzzle {
  const solution = spanningMasks(rows, cols, rand);
  const tiles = solution.map((m) => rotateN(m, Math.floor(rand() * 4)));
  let guard = 0;
  while (isWon(tiles, rows, cols) && guard++ < 16) {
    const i = Math.floor(rand() * tiles.length);
    tiles[i] = rotateCW(tiles[i]!);
  }
  return { rows, cols, tiles, solution };
}

export const PIPES_PREVIEW: number[] = dealPipesSize(3, 3, mulberry32(7)).solution;
