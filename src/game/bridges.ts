import { shuffle } from "./board";

export type BridgesDiff = "easy" | "medium" | "hard";

export const BRIDGES_ORDER: BridgesDiff[] = ["easy", "medium", "hard"];

export const BRIDGES_LEVELS: Record<
  BridgesDiff,
  { rows: number; cols: number; islands: number; extra: number; doubles: number; label: string }
> = {
  easy: { rows: 7, cols: 7, islands: 14, extra: 10, doubles: 0.5, label: "Easy" },
  medium: { rows: 9, cols: 9, islands: 22, extra: 12, doubles: 0.38, label: "Medium" },
  hard: { rows: 11, cols: 11, islands: 34, extra: 14, doubles: 0.28, label: "Hard" },
};

export type Island = { id: number; r: number; c: number; need: number };
export type Edge = { a: number; b: number; n: 1 | 2 };

export type BridgesPuzzle = {
  rows: number;
  cols: number;
  islands: Island[];
  solution: Edge[];
};

const DIRS: [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function pairKey(a: number, b: number) {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

export function orderedPair(a: number, b: number): [number, number] {
  return a < b ? [a, b] : [b, a];
}

export function cloneEdges(edges: Edge[]): Edge[] {
  return edges.map((e) => ({ a: e.a, b: e.b, n: e.n }));
}

export function edgeMap(edges: Edge[]): Map<string, Edge> {
  const m = new Map<string, Edge>();
  for (const e of edges) m.set(pairKey(e.a, e.b), e);
  return m;
}

export function countAt(id: number, edges: Edge[]): number {
  let n = 0;
  for (const e of edges) if (e.a === id || e.b === id) n += e.n;
  return n;
}

export function islandStatus(need: number, have: number): "under" | "ok" | "over" {
  if (have > need) return "over";
  if (have === need) return "ok";
  return "under";
}

export function betweenCells(a: Island, b: Island): { r: number; c: number }[] {
  const out: { r: number; c: number }[] = [];
  if (a.r === b.r && a.c !== b.c) {
    const c0 = Math.min(a.c, b.c) + 1;
    const c1 = Math.max(a.c, b.c);
    for (let c = c0; c < c1; c++) out.push({ r: a.r, c });
  } else if (a.c === b.c && a.r !== b.r) {
    const r0 = Math.min(a.r, b.r) + 1;
    const r1 = Math.max(a.r, b.r);
    for (let r = r0; r < r1; r++) out.push({ r, c: a.c });
  }
  return out;
}

export function aligned(a: Island, b: Island) {
  return (a.r === b.r && a.c !== b.c) || (a.c === b.c && a.r !== b.r);
}

function occupies(e1: Island, e2: Island, f1: Island, f2: Island): boolean {
  const h = e1.r === e2.r ? [e1, e2] : f1.r === f2.r ? [f1, f2] : null;
  const v = e1.c === e2.c ? [e1, e2] : f1.c === f2.c ? [f1, f2] : null;
  if (!h || !v) return false;
  if (h[0]!.r === v[0]!.r || h[0]!.c === v[0]!.c) return false;
  const hr = h[0]!.r;
  const vc = v[0]!.c;
  const cMin = Math.min(h[0]!.c, h[1]!.c);
  const cMax = Math.max(h[0]!.c, h[1]!.c);
  const rMin = Math.min(v[0]!.r, v[1]!.r);
  const rMax = Math.max(v[0]!.r, v[1]!.r);
  return hr > rMin && hr < rMax && vc > cMin && vc < cMax;
}

export function bridgesCross(a1: Island, a2: Island, b1: Island, b2: Island) {
  return occupies(a1, a2, b1, b2);
}

export function canLink(puzzle: BridgesPuzzle, edges: Edge[], a: number, b: number): boolean {
  if (a === b) return false;
  const A = puzzle.islands[a];
  const B = puzzle.islands[b];
  if (!A || !B || !aligned(A, B)) return false;
  const cells = betweenCells(A, B);
  if (!cells.length) return false;
  const blocked = new Set<string>();
  for (const isl of puzzle.islands) blocked.add(`${isl.r},${isl.c}`);
  for (const p of cells) if (blocked.has(`${p.r},${p.c}`)) return false;
  for (const e of edges) {
    if (pairKey(e.a, e.b) === pairKey(a, b)) continue;
    const C = puzzle.islands[e.a];
    const D = puzzle.islands[e.b];
    if (!C || !D) continue;
    if (bridgesCross(A, B, C, D)) return false;
  }
  return true;
}

export function toggleBridge(puzzle: BridgesPuzzle, edges: Edge[], a: number, b: number): Edge[] | null {
  if (a === b) return null;
  const [ia, ib] = orderedPair(a, b);
  const key = pairKey(ia, ib);
  const cur = edges.find((e) => pairKey(e.a, e.b) === key);
  if (cur) {
    if (cur.n === 1) return edges.map((e) => (pairKey(e.a, e.b) === key ? { a: ia, b: ib, n: 2 } : e));
    return edges.filter((e) => pairKey(e.a, e.b) !== key);
  }
  if (!canLink(puzzle, edges, ia, ib)) return null;
  return [...edges, { a: ia, b: ib, n: 1 }];
}

export function isConnected(puzzle: BridgesPuzzle, edges: Edge[]): boolean {
  const n = puzzle.islands.length;
  if (n <= 1) return true;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]!]!;
      x = parent[x]!;
    }
    return x;
  };
  const union = (x: number, y: number) => {
    const px = find(x);
    const py = find(y);
    if (px !== py) parent[px] = py;
  };
  for (const e of edges) union(e.a, e.b);
  const root = find(0);
  for (let i = 1; i < n; i++) if (find(i) !== root) return false;
  return true;
}

export function isWon(puzzle: BridgesPuzzle, edges: Edge[]): boolean {
  for (const isl of puzzle.islands) {
    if (countAt(isl.id, edges) !== isl.need) return false;
  }
  return isConnected(puzzle, edges);
}

export function doneCount(puzzle: BridgesPuzzle, edges: Edge[]): number {
  let n = 0;
  for (const isl of puzzle.islands) if (countAt(isl.id, edges) === isl.need) n += 1;
  return n;
}

export function sightTargets(puzzle: BridgesPuzzle, edges: Edge[], id: number): number[] {
  const out: number[] = [];
  const have = edgeMap(edges);
  for (const other of puzzle.islands) {
    if (other.id === id) continue;
    if (have.has(pairKey(id, other.id)) || canLink(puzzle, edges, id, other.id)) out.push(other.id);
  }
  return out;
}

export function applyHint(puzzle: BridgesPuzzle, edges: Edge[]): Edge[] | null {
  const sol = edgeMap(puzzle.solution);
  for (const e of edges) {
    const want = sol.get(pairKey(e.a, e.b));
    if (!want) {
      if (e.n === 2) {
        return edges.map((x) => (pairKey(x.a, x.b) === pairKey(e.a, e.b) ? { a: x.a, b: x.b, n: 1 } : x));
      }
      return edges.filter((x) => pairKey(x.a, x.b) !== pairKey(e.a, e.b));
    }
    if (e.n > want.n) {
      return edges.map((x) => (pairKey(x.a, x.b) === pairKey(e.a, e.b) ? { a: x.a, b: x.b, n: 1 } : x));
    }
  }
  const have = edgeMap(edges);
  for (const s of puzzle.solution) {
    const hn = have.get(pairKey(s.a, s.b))?.n ?? 0;
    if (hn >= s.n) continue;
    if (hn === 0 && !canLink(puzzle, edges, s.a, s.b)) continue;
    if (hn === 1) {
      return edges.map((x) => (pairKey(x.a, x.b) === pairKey(s.a, s.b) ? { a: x.a, b: x.b, n: 2 } : x));
    }
    const [a, b] = orderedPair(s.a, s.b);
    return [...edges, { a, b, n: 1 }];
  }
  return null;
}

function inBounds(rows: number, cols: number, r: number, c: number) {
  return r >= 0 && c >= 0 && r < rows && c < cols;
}

function walkFrom(
  grid: number[][],
  used: boolean[][],
  rows: number,
  cols: number,
  r: number,
  c: number,
  dr: number,
  dc: number,
): { hit: number | null; cells: [number, number][] } {
  const cells: [number, number][] = [];
  let rr = r + dr;
  let cc = c + dc;
  while (inBounds(rows, cols, rr, cc)) {
    const id = grid[rr]![cc]!;
    if (id >= 0) return { hit: id, cells };
    if (used[rr]![cc]) return { hit: null, cells };
    cells.push([rr, cc]);
    rr += dr;
    cc += dc;
  }
  return { hit: null, cells };
}

function touchesOther(grid: number[][], rows: number, cols: number, r: number, c: number): boolean {
  for (const [dr, dc] of DIRS) {
    const rr = r + dr;
    const cc = c + dc;
    if (inBounds(rows, cols, rr, cc) && grid[rr]![cc]! >= 0) return true;
  }
  return false;
}

function markBetween(used: boolean[][], a: Island, b: Island) {
  for (const p of betweenCells(a, b)) used[p.r]![p.c] = true;
}

function trimPuzzle(puzzle: BridgesPuzzle): BridgesPuzzle {
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;
  for (const isl of puzzle.islands) {
    minR = Math.min(minR, isl.r);
    maxR = Math.max(maxR, isl.r);
    minC = Math.min(minC, isl.c);
    maxC = Math.max(maxC, isl.c);
  }
  if (!Number.isFinite(minR)) return puzzle;
  const islands = puzzle.islands.map((isl) => ({ ...isl, r: isl.r - minR, c: isl.c - minC }));
  return {
    rows: maxR - minR + 1,
    cols: maxC - minC + 1,
    islands,
    solution: cloneEdges(puzzle.solution),
  };
}

function growOnce(
  rows: number,
  cols: number,
  target: number,
  extra: number,
  doubles: number,
  rand: () => number,
): BridgesPuzzle | null {
  const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => -1));
  const used = Array.from({ length: rows }, () => Array.from({ length: cols }, () => false));
  const islands: Island[] = [];
  const edges: Edge[] = [];

  const addEdge = (ia: number, ib: number, n: 1 | 2) => {
    const [a, b] = orderedPair(ia, ib);
    edges.push({ a, b, n });
    markBetween(used, islands[a]!, islands[b]!);
  };

  const bumpEdge = (ia: number, ib: number) => {
    const key = pairKey(ia, ib);
    const e = edges.find((x) => pairKey(x.a, x.b) === key);
    if (e && e.n === 1) e.n = 2;
  };

  islands.push({
    id: 0,
    r: Math.floor(rand() * rows),
    c: Math.floor(rand() * cols),
    need: 0,
  });
  grid[islands[0]!.r]![islands[0]!.c] = 0;

  let stall = 0;
  while (islands.length < target && stall < 500) {
    stall += 1;
    const src = islands[Math.floor(rand() * islands.length)]!;
    const dirs = shuffle(DIRS, rand);
    for (const [dr, dc] of dirs) {
      const walk = walkFrom(grid, used, rows, cols, src.r, src.c, dr, dc);
      if (walk.hit != null) {
        if (walk.cells.length < 1) continue;
        const dst = walk.hit;
        const key = pairKey(src.id, dst);
        const cur = edges.find((e) => pairKey(e.a, e.b) === key);
        if (cur?.n === 2) continue;
        if (countAt(src.id, edges) >= 8 || countAt(dst, edges) >= 8) continue;
        if (cur) bumpEdge(src.id, dst);
        else addEdge(src.id, dst, rand() < doubles ? 2 : 1);
        continue;
      }
      const candidates: [number, number][] = [];
      for (let i = 1; i < walk.cells.length; i++) {
        const cell = walk.cells[i]!;
        if (!touchesOther(grid, rows, cols, cell[0], cell[1])) candidates.push(cell);
      }
      if (!candidates.length) continue;
      const pick = candidates[Math.floor(rand() * candidates.length)]!;
      const id = islands.length;
      const isl: Island = { id, r: pick[0], c: pick[1], need: 0 };
      islands.push(isl);
      grid[isl.r]![isl.c] = id;
      addEdge(src.id, id, rand() < doubles ? 2 : 1);
      stall = 0;
      break;
    }
  }

  for (let t = 0; t < extra; t++) {
    const i = Math.floor(rand() * islands.length);
    const j = Math.floor(rand() * islands.length);
    if (i === j) continue;
    const A = islands[i]!;
    const B = islands[j]!;
    if (!aligned(A, B)) continue;
    const key = pairKey(i, j);
    const cur = edges.find((e) => pairKey(e.a, e.b) === key);
    if (cur?.n === 2) continue;
    if (countAt(i, edges) >= 8 || countAt(j, edges) >= 8) continue;
    const draft: BridgesPuzzle = { rows, cols, islands, solution: edges };
    if (!cur && !canLink(draft, edges, i, j)) continue;
    if (cur) bumpEdge(i, j);
    else addEdge(i, j, rand() < doubles ? 2 : 1);
  }

  for (const isl of islands) {
    isl.need = countAt(isl.id, edges);
    if (isl.need < 1 || isl.need > 8) return null;
  }
  if (islands.length < Math.max(6, Math.floor(target * 0.7))) return null;
  const puzzle: BridgesPuzzle = {
    rows,
    cols,
    islands,
    solution: cloneEdges(edges),
  };
  if (!isWon(puzzle, puzzle.solution)) return null;
  return trimPuzzle(puzzle);
}

export function dealBridges(diff: BridgesDiff, rand: () => number = Math.random): BridgesPuzzle {
  const spec = BRIDGES_LEVELS[diff];
  for (let attempt = 0; attempt < 80; attempt++) {
    const puzzle = growOnce(spec.rows, spec.cols, spec.islands, spec.extra, spec.doubles, rand);
    if (puzzle) return puzzle;
  }
  for (let attempt = 0; attempt < 40; attempt++) {
    const puzzle = growOnce(spec.rows, spec.cols, Math.max(8, spec.islands - 6), spec.extra, spec.doubles, rand);
    if (puzzle) return puzzle;
  }
  const fallback = growOnce(7, 7, 8, 6, 0.45, rand);
  if (fallback) return fallback;
  return {
    rows: 3,
    cols: 5,
    islands: [
      { id: 0, r: 1, c: 0, need: 2 },
      { id: 1, r: 1, c: 2, need: 3 },
      { id: 2, r: 1, c: 4, need: 1 },
    ],
    solution: [
      { a: 0, b: 1, n: 2 },
      { a: 1, b: 2, n: 1 },
    ],
  };
}
