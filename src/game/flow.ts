export const FLOW_SIZES = [6, 9, 12] as const;
export type FlowSize = (typeof FLOW_SIZES)[number];

export const FLOW_LABEL: Record<FlowSize, string> = {
  6: "6×6",
  9: "9×9",
  12: "12×12",
};

export const FLOW_COLORS = [
  "#e74c3c",
  "#3498db",
  "#2ecc71",
  "#f1c40f",
  "#9b59b6",
  "#e67e22",
  "#1abc9c",
  "#fd79a8",
  "#ecf0f1",
  "#00cec9",
  "#a29bfe",
  "#fdcb6e",
  "#6c5ce7",
  "#55efc4",
  "#fab1a0",
  "#74b9ff",
  "#c44569",
  "#38ada9",
  "#f8c291",
  "#dfe6e9",
];

export type Pt = { r: number; c: number };

export type FlowPair = { color: number; a: Pt; b: Pt };

export type FlowPuzzle = {
  size: FlowSize;
  pairs: FlowPair[];
  solution: Pt[][];
};

const SPEC: Record<FlowSize, { minSeg: number; maxSeg: number }> = {
  6: { minSeg: 3, maxSeg: 10 },
  9: { minSeg: 3, maxSeg: 14 },
  12: { minSeg: 3, maxSeg: 18 },
};

export function ptEq(a: Pt, b: Pt) {
  return a.r === b.r && a.c === b.c;
}

export function adjacent(a: Pt, b: Pt) {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
}

function idOf(p: Pt, n: number) {
  return p.r * n + p.c;
}

function ptOf(id: number, n: number): Pt {
  return { r: Math.floor(id / n), c: id % n };
}

function neighbors(id: number, n: number) {
  const r = Math.floor(id / n);
  const c = id % n;
  const out: number[] = [];
  if (r > 0) out.push(id - n);
  if (r < n - 1) out.push(id + n);
  if (c > 0) out.push(id - 1);
  if (c < n - 1) out.push(id + 1);
  return out;
}

function serpentine(n: number) {
  const path: number[] = [];
  for (let r = 0; r < n; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < n; c++) path.push(r * n + c);
    } else {
      for (let c = n - 1; c >= 0; c--) path.push(r * n + c);
    }
  }
  return path;
}

function unit(rand: () => number) {
  const u = rand();
  const frac = u - Math.floor(u);
  return frac < 0 ? u + 1 - Math.ceil(u) : frac;
}

function randomHamiltonian(n: number, rand: () => number) {
  let path = serpentine(n);
  const idx = new Array<number>(n * n);
  const rebuild = () => {
    for (let i = 0; i < path.length; i++) idx[path[i]!] = i;
  };
  rebuild();
  const steps = n * n * 28;
  for (let t = 0; t < steps; t++) {
    if (unit(rand) < 0.12) {
      path.reverse();
      rebuild();
    }
    const end = path[path.length - 1]!;
    const prev = path[path.length - 2];
    const nbrs = neighbors(end, n).filter((nb) => nb !== prev);
    if (!nbrs.length) continue;
    const u = nbrs[Math.floor(unit(rand) * nbrs.length)]!;
    const k = idx[u]!;
    const head = path.slice(0, k + 1);
    const tail = path.slice(k + 1).reverse();
    path = head.concat(tail);
    rebuild();
  }
  return path;
}

function cutPath(path: number[], size: FlowSize, rand: () => number) {
  const { minSeg, maxSeg } = SPEC[size];
  const segs: number[][] = [];
  let i = 0;
  const total = path.length;
  while (i < total) {
    const remaining = total - i;
    if (remaining <= maxSeg) {
      segs.push(path.slice(i));
      break;
    }
    const maxLen = Math.min(maxSeg, remaining - minSeg);
    const span = Math.max(0, maxLen - minSeg);
    const len = minSeg + Math.floor(unit(rand) * (span + 1));
    segs.push(path.slice(i, i + len));
    i += len;
  }
  if (segs.length && segs[segs.length - 1]!.length < minSeg && segs.length > 1) {
    const last = segs.pop()!;
    segs[segs.length - 1]!.push(...last);
  }
  return segs.filter((s) => s.length >= 2);
}

export function dealFlow(size: FlowSize, rand = Math.random): FlowPuzzle {
  const n = size;
  const path = randomHamiltonian(n, rand);
  const segs = cutPath(path, size, rand);
  const order = segs.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(unit(rand) * (i + 1));
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const solution: Pt[][] = [];
  const pairs: FlowPair[] = [];
  order.forEach((si, color) => {
    const seg = segs[si]!;
    const cells = seg.map((id) => ptOf(id, n));
    solution[color] = cells;
    pairs[color] = { color, a: cells[0]!, b: cells[cells.length - 1]! };
  });
  return { size, pairs, solution };
}

export function emptyPaths(puzzle: FlowPuzzle): Pt[][] {
  return puzzle.pairs.map(() => []);
}

export function occupancy(size: number, pairs: FlowPair[], paths: Pt[][]) {
  const g: (number | null)[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => null));
  for (const p of pairs) {
    g[p.a.r]![p.a.c] = p.color;
    g[p.b.r]![p.b.c] = p.color;
  }
  for (let color = 0; color < paths.length; color++) {
    for (const cell of paths[color]!) {
      g[cell.r]![cell.c] = color;
    }
  }
  return g;
}

export function isDot(pairs: FlowPair[], r: number, c: number) {
  for (const p of pairs) {
    if ((p.a.r === r && p.a.c === c) || (p.b.r === r && p.b.c === c)) return p.color;
  }
  return null;
}

export function colorComplete(puzzle: FlowPuzzle, paths: Pt[][], color: number) {
  const pair = puzzle.pairs[color];
  const path = paths[color];
  if (!pair || !path || path.length < 2) return false;
  const start = path[0]!;
  const end = path[path.length - 1]!;
  const ends =
    (ptEq(start, pair.a) && ptEq(end, pair.b)) || (ptEq(start, pair.b) && ptEq(end, pair.a));
  if (!ends) return false;
  for (let i = 1; i < path.length; i++) {
    if (!adjacent(path[i - 1]!, path[i]!)) return false;
  }
  return true;
}

export function flowsDone(puzzle: FlowPuzzle, paths: Pt[][]) {
  return puzzle.pairs.filter((p) => colorComplete(puzzle, paths, p.color)).length;
}

export function isWon(puzzle: FlowPuzzle, paths: Pt[][]) {
  if (!puzzle.pairs.every((p) => colorComplete(puzzle, paths, p.color))) return false;
  const g = occupancy(puzzle.size, puzzle.pairs, paths);
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      if (g[r]![c] === null) return false;
    }
  }
  return true;
}

export function beginAt(puzzle: FlowPuzzle, paths: Pt[][], r: number, c: number): { color: number; paths: Pt[][] } | null {
  const g = occupancy(puzzle.size, puzzle.pairs, paths);
  const color = g[r]?.[c];
  if (color === null || color === undefined) return null;
  const next = paths.map((p) => p.slice());
  const cur = next[color]!;
  const idx = cur.findIndex((p) => p.r === r && p.c === c);
  if (idx >= 0) {
    next[color] = cur.slice(0, idx + 1);
  } else {
    next[color] = [{ r, c }];
  }
  return { color, paths: next };
}

export function stepTo(puzzle: FlowPuzzle, paths: Pt[][], color: number, r: number, c: number): Pt[][] | null {
  const cur = paths[color];
  if (!cur || !cur.length) return null;
  const last = cur[cur.length - 1]!;
  if (last.r === r && last.c === c) return paths;
  if (!adjacent(last, { r, c })) return null;
  if (r < 0 || c < 0 || r >= puzzle.size || c >= puzzle.size) return null;

  const prev = cur[cur.length - 2];
  if (prev && prev.r === r && prev.c === c) {
    const next = paths.map((p) => p.slice());
    next[color] = cur.slice(0, -1);
    return next;
  }

  const inOwn = cur.findIndex((p) => p.r === r && p.c === c);
  if (inOwn >= 0) {
    const next = paths.map((p) => p.slice());
    next[color] = cur.slice(0, inOwn + 1);
    return next;
  }

  if (colorComplete(puzzle, paths, color)) return null;

  const dot = isDot(puzzle.pairs, r, c);
  if (dot !== null && dot !== color) return null;

  const g = occupancy(puzzle.size, puzzle.pairs, paths);
  const here = g[r]![c];
  const next = paths.map((p) => p.slice());
  if (here !== null && here !== color) {
    next[here] = [];
  }
  next[color] = [...cur, { r, c }];
  return next;
}

export function applyHint(puzzle: FlowPuzzle, paths: Pt[][]) {
  const color = puzzle.pairs.find((p) => !colorComplete(puzzle, paths, p.color))?.color;
  if (color === undefined) return null;
  const next = paths.map((p) => p.slice());
  next[color] = puzzle.solution[color]!.map((p) => ({ ...p }));
  return next;
}
