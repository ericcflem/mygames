import type { Cell, Point } from "./types";

export function samePoint(a: Point, b: Point): boolean {
  return a.r === b.r && a.c === b.c;
}

export function cloneBoard(board: Cell[][]): Cell[][] {
  return board.map((row) => row.slice());
}

function inBounds(board: Cell[][], p: Point): boolean {
  return p.r >= 0 && p.c >= 0 && p.r < board.length && p.c < (board[0]?.length ?? 0);
}

function isEmpty(board: Cell[][], p: Point): boolean {
  return inBounds(board, p) && board[p.r][p.c] == null;
}

/** True when a and b share a row or column and every cell strictly between them is empty. */
export function lineClear(board: Cell[][], a: Point, b: Point): boolean {
  if (!inBounds(board, a) || !inBounds(board, b)) return false;
  if (a.r === b.r && a.c === b.c) return true;
  if (a.r !== b.r && a.c !== b.c) return false;
  if (a.r === b.r) {
    const step = a.c < b.c ? 1 : -1;
    for (let c = a.c + step; c !== b.c; c += step) {
      if (board[a.r][c] != null) return false;
    }
    return true;
  }
  const step = a.r < b.r ? 1 : -1;
  for (let r = a.r + step; r !== b.r; r += step) {
    if (board[r][a.c] != null) return false;
  }
  return true;
}

function oneCorner(board: Cell[][], a: Point, b: Point): Point[] | null {
  const corners: Point[] = [
    { r: a.r, c: b.c },
    { r: b.r, c: a.c },
  ];
  for (const k of corners) {
    if (samePoint(k, a) || samePoint(k, b)) continue;
    if (!isEmpty(board, k)) continue;
    if (lineClear(board, a, k) && lineClear(board, k, b)) return [a, k, b];
  }
  return null;
}

/**
 * Path of at most three straight segments (two turns) through empty cells.
 * Endpoints may be occupied — they are the tiles being matched.
 */
export function findRoute(board: Cell[][], a: Point, b: Point): Point[] | null {
  if (samePoint(a, b)) return null;
  if (lineClear(board, a, b)) return [a, b];
  const bend = oneCorner(board, a, b);
  if (bend) return bend;

  const rows = board.length;
  const cols = board[0]?.length ?? 0;

  for (let c = 0; c < cols; c++) {
    const k = { r: a.r, c };
    if (k.c === a.c) continue;
    if (!isEmpty(board, k) || !lineClear(board, a, k)) continue;
    if (lineClear(board, k, b)) return [a, k, b];
    const rest = oneCorner(board, k, b);
    if (rest) return [a, ...rest];
  }
  for (let r = 0; r < rows; r++) {
    const k = { r, c: a.c };
    if (k.r === a.r) continue;
    if (!isEmpty(board, k) || !lineClear(board, a, k)) continue;
    if (lineClear(board, k, b)) return [a, k, b];
    const rest = oneCorner(board, k, b);
    if (rest) return [a, ...rest];
  }
  return null;
}

export function findMatch(board: Cell[][], a: Point, b: Point): Point[] | null {
  const ta = board[a.r]?.[a.c];
  const tb = board[b.r]?.[b.c];
  if (ta == null || tb == null || ta !== tb) return null;
  return findRoute(board, a, b);
}

export function listOccupied(board: Cell[][]): Point[] {
  const out: Point[] = [];
  for (let r = 1; r < board.length - 1; r++) {
    for (let c = 1; c < (board[r]?.length ?? 0) - 1; c++) {
      if (board[r][c] != null) out.push({ r, c });
    }
  }
  return out;
}

export function occupiedCount(board: Cell[][]): number {
  return listOccupied(board).length;
}

function groupByType(board: Cell[][]): Map<number, Point[]> {
  const map = new Map<number, Point[]>();
  for (const p of listOccupied(board)) {
    const t = board[p.r][p.c];
    if (t == null) continue;
    const arr = map.get(t);
    if (arr) arr.push(p);
    else map.set(t, [p]);
  }
  return map;
}

export function listMatches(board: Cell[][]): { a: Point; b: Point; path: Point[] }[] {
  const matches: { a: Point; b: Point; path: Point[] }[] = [];
  for (const pts of groupByType(board).values()) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const path = findRoute(board, pts[i], pts[j]);
        if (path) matches.push({ a: pts[i], b: pts[j], path });
      }
    }
  }
  return matches;
}

export function findAnyMatch(board: Cell[][]): { a: Point; b: Point; path: Point[] } | null {
  const matches = listMatches(board);
  return matches[0] ?? null;
}

export function hasAnyMove(board: Cell[][]): boolean {
  return findAnyMatch(board) != null;
}

export function playableCount(board: Cell[][]): number {
  return listMatches(board).length;
}

export function pickHint(
  board: Cell[][],
  rand: () => number = Math.random,
): { a: Point; b: Point; path: Point[] } | null {
  const matches = listMatches(board);
  if (matches.length === 0) return null;
  return matches[Math.floor(rand() * matches.length)] ?? null;
}
