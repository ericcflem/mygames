import { BOARD_SIZES, type Cell, type Point, type SizeSpec } from "./types";
import { cloneBoard, findRoute, hasAnyMove, listOccupied } from "./path";

export function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return a;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dateSeed(iso: string): number {
  let h = 2166136261;
  for (let i = 0; i < iso.length; i++) {
    h ^= iso.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function emptyBoard(rows: number, cols: number): Cell[][] {
  const h = rows + 2;
  const w = cols + 2;
  return Array.from({ length: h }, () => Array<Cell>(w).fill(null));
}

function pairBag(typeCount: number, copies: number): number[] {
  const pairs: number[] = [];
  const pairCount = copies / 2;
  for (let t = 0; t < typeCount; t++) {
    for (let p = 0; p < pairCount; p++) pairs.push(t);
  }
  return pairs;
}

function placePair(board: Cell[][], remaining: Point[], type: number, rand: () => number): boolean {
  const n = remaining.length;
  const tryPair = (i: number, j: number): boolean => {
    const a = remaining[i];
    const b = remaining[j];
    if (!a || !b) return false;
    if (!findRoute(board, a, b)) return false;
    board[a.r][a.c] = type;
    board[b.r][b.c] = type;
    const hi = Math.max(i, j);
    const lo = Math.min(i, j);
    remaining.splice(hi, 1);
    remaining.splice(lo, 1);
    return true;
  };

  for (let probe = 0; probe < 100; probe++) {
    const i = Math.floor(rand() * n);
    let j = Math.floor(rand() * (n - 1));
    if (j >= i) j += 1;
    if (tryPair(i, j)) return true;
  }
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (tryPair(i, j)) return true;
    }
  }
  return false;
}

function reverseFill(spec: SizeSpec, pairs: number[], rand: () => number): Cell[][] | null {
  const board = emptyBoard(spec.rows, spec.cols);
  const remaining: Point[] = [];
  for (let r = 1; r <= spec.rows; r++) {
    for (let c = 1; c <= spec.cols; c++) remaining.push({ r, c });
  }
  for (const type of pairs) {
    if (!placePair(board, remaining, type, rand)) return null;
  }
  return remaining.length === 0 ? board : null;
}

function randomFill(spec: SizeSpec, pairs: number[], rand: () => number): Cell[][] {
  const board = emptyBoard(spec.rows, spec.cols);
  const tiles: number[] = [];
  for (const t of pairs) tiles.push(t, t);
  const bag = shuffle(tiles, rand);
  let i = 0;
  for (let r = 1; r <= spec.rows; r++) {
    for (let c = 1; c <= spec.cols; c++) {
      board[r][c] = bag[i++] ?? 0;
    }
  }
  return board;
}

export function generateBoard(spec: SizeSpec = BOARD_SIZES.full, rand: () => number = Math.random): Cell[][] {
  const need = spec.rows * spec.cols;
  if (need !== spec.types * spec.copies) {
    throw new Error(
      `Board ${spec.cols}×${spec.rows} needs ${need} tiles; ${spec.types} types × ${spec.copies} = ${spec.types * spec.copies}`,
    );
  }
  const basePairs = pairBag(spec.types, spec.copies);
  for (let attempt = 0; attempt < 50; attempt++) {
    const board = reverseFill(spec, shuffle(basePairs, rand), rand);
    if (board && hasAnyMove(board)) return board;
  }
  return shuffleUntilMove(randomFill(spec, basePairs, rand), 50, rand);
}

export function shuffleRemaining(board: Cell[][], rand: () => number = Math.random): Cell[][] {
  const next = cloneBoard(board);
  const pts = listOccupied(next);
  const vals = shuffle(
    pts.map((p) => next[p.r][p.c] as number),
    rand,
  );
  pts.forEach((p, i) => {
    next[p.r][p.c] = vals[i] ?? null;
  });
  return next;
}

export function shuffleUntilMove(board: Cell[][], max = 50, rand: () => number = Math.random): Cell[][] {
  let b = board;
  for (let i = 0; i < max; i++) {
    b = shuffleRemaining(b, rand);
    if (hasAnyMove(b)) return b;
  }
  return b;
}

export function countTypes(board: Cell[][]): Map<number, number> {
  const map = new Map<number, number>();
  for (const p of listOccupied(board)) {
    const t = board[p.r][p.c];
    if (t == null) continue;
    map.set(t, (map.get(t) ?? 0) + 1);
  }
  return map;
}
