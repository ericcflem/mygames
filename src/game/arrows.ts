export const DIRS = ["n", "e", "s", "w"] as const;
export type Dir = (typeof DIRS)[number];
export type Pt = { r: number; c: number };

export type Piece = {
  id: number;
  cells: Pt[];
  dir: Dir;
};

export type Board = {
  rows: number;
  cols: number;
  pieces: Piece[];
};

export const DIFFS = ["easy", "medium", "hard"] as const;
export type ArrowDiff = (typeof DIFFS)[number];

export const DIFF_LABEL: Record<ArrowDiff, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

/** rows x cols grid, n = target number of arrows, min/max = arrow length in cells */
export const DIFF_SPEC: Record<ArrowDiff, { rows: number; cols: number; n: number; min: number; max: number }> = {
  easy: { rows: 15, cols: 15, n: 24, min: 4, max: 18 },
  medium: { rows: 20, cols: 20, n: 38, min: 4, max: 22 },
  hard: { rows: 25, cols: 25, n: 55, min: 5, max: 26 },
};

export const STEP: Record<Dir, { dr: number; dc: number; label: string }> = {
  n: { dr: -1, dc: 0, label: "up" },
  e: { dr: 0, dc: 1, label: "right" },
  s: { dr: 1, dc: 0, label: "down" },
  w: { dr: 0, dc: -1, label: "left" },
};

export const HEARTS = 3;
export const FLY_STEP_MS = 20;

export type FlyAnim = { id: number; cells: Pt[]; dir: Dir };
export type BumpAnim = { id: number; cells: Pt[]; dir: Dir; steps: number };

export function pieceAt(board: Board, r: number, c: number) {
  return board.pieces.find((p) => p.cells.some((cell) => cell.r === r && cell.c === c));
}

export function slideHit(
  board: Board,
  id: number,
):
  | { kind: "empty" }
  | { kind: "clear" }
  | { kind: "self"; steps: number }
  | { kind: "block"; blockerId: number; steps: number } {
  const piece = board.pieces.find((p) => p.id === id);
  if (!piece) return { kind: "empty" };
  const head = piece.cells[piece.cells.length - 1]!;
  const who = new Map<string, number>();
  for (const p of board.pieces) {
    if (p.id === id) continue;
    for (const c of p.cells) who.set(key(c), p.id);
  }
  const own = occupiedSet([piece]);
  const { dr, dc } = STEP[piece.dir];
  let r = head.r + dr;
  let c = head.c + dc;
  let steps = 0;
  while (r >= 0 && r < board.rows && c >= 0 && c < board.cols) {
    if (own.has(key({ r, c }))) return { kind: "self", steps };
    const hit = who.get(key({ r, c }));
    if (hit != null) return { kind: "block", blockerId: hit, steps };
    steps += 1;
    r += dr;
    c += dc;
  }
  return { kind: "clear" };
}

export function canSlide(board: Board, id: number) {
  return slideHit(board, id).kind === "clear";
}

export function flyRail(cells: Pt[], dir: Dir, rows: number, cols: number): Pt[] {
  const { dr, dc } = STEP[dir];
  const rail = cells.map((p) => ({ ...p }));
  let r = cells[cells.length - 1]!.r;
  let c = cells[cells.length - 1]!.c;
  const extra = rows + cols + cells.length + 2;
  for (let i = 0; i < extra; i++) {
    r += dr;
    c += dc;
    rail.push({ r, c });
  }
  return rail;
}

export function alongRail(rail: Pt[], s: number): Pt {
  const max = rail.length - 1;
  if (s <= 0) return rail[0]!;
  if (s >= max) return rail[max]!;
  const i = Math.floor(s);
  const f = s - i;
  const a = rail[i]!;
  const b = rail[i + 1]!;
  return { r: a.r + (b.r - a.r) * f, c: a.c + (b.c - a.c) * f };
}

export function snakeAt(rail: Pt[], t: number, len: number): Pt[] {
  return railSlice(rail, t, t + Math.max(0, len - 1));
}

export function railSlice(rail: Pt[], t0: number, t1: number): Pt[] {
  if (t1 < t0) {
    const x = t0;
    t0 = t1;
    t1 = x;
  }
  const pts: Pt[] = [alongRail(rail, t0)];
  const from = Math.floor(t0) + 1;
  const to = Math.ceil(t1) - 1;
  for (let i = from; i <= to && i < rail.length; i++) {
    const p = rail[i]!;
    const last = pts[pts.length - 1]!;
    if (last.r !== p.r || last.c !== p.c) pts.push(p);
  }
  const end = alongRail(rail, t1);
  const last = pts[pts.length - 1]!;
  if (last.r !== end.r || last.c !== end.c) pts.push(end);
  return pts;
}

export function flyTravel(cells: Pt[], dir: Dir, rows: number, cols: number) {
  const head = cells[cells.length - 1]!;
  const clear =
    dir === "n" ? head.r + 1 : dir === "s" ? rows - head.r : dir === "w" ? head.c + 1 : cols - head.c;
  return clear + cells.length;
}

function key(p: Pt) {
  return `${p.r},${p.c}`;
}

function occupiedSet(pieces: Piece[]) {
  const s = new Set<string>();
  for (const p of pieces) for (const c of p.cells) s.add(key(c));
  return s;
}

export function remaining(board: Board) {
  return board.pieces.length;
}

export function flyable(board: Board) {
  return board.pieces.filter((p) => canSlide(board, p.id)).map((p) => p.id);
}

function oppositeDir(d: Dir): Dir {
  if (d === "n") return "s";
  if (d === "s") return "n";
  if (d === "e") return "w";
  return "e";
}

export function headsFace(a: Piece, b: Piece, rows: number, cols: number) {
  if (b.dir !== oppositeDir(a.dir)) return false;
  const ha = a.cells[a.cells.length - 1]!;
  const hb = b.cells[b.cells.length - 1]!;
  const { dr, dc } = STEP[a.dir];
  if ((dr !== 0 && ha.c !== hb.c) || (dc !== 0 && ha.r !== hb.r)) return false;
  const occ = occupiedSet([a, b]);
  occ.delete(key(ha));
  let r = ha.r + dr;
  let c = ha.c + dc;
  while (r >= 0 && r < rows && c >= 0 && c < cols) {
    if (r === hb.r && c === hb.c) return true;
    if (occ.has(key({ r, c }))) return false;
    r += dr;
    c += dc;
  }
  return false;
}

export function tapPiece(board: Board, id: number): { kind: "fly" | "bump" | "empty"; board: Board } {
  if (!board.pieces.some((p) => p.id === id)) return { kind: "empty", board };
  if (!canSlide(board, id)) return { kind: "bump", board };
  return {
    kind: "fly",
    board: { ...board, pieces: board.pieces.filter((p) => p.id !== id) },
  };
}

export function unusedCells(board: Board): number {
  const used = board.pieces.reduce((s, p) => s + p.cells.length, 0);
  return board.rows * board.cols - used;
}

/* ------------------------------------------------------------------ */
/* Board generation                                                    */
/*                                                                     */
/* 1. Cover the whole grid with ONE random winding path (a Hamiltonian */
/*    path, shuffled with "backbite" moves). This gives 100% fill and  */
/*    the twisty, spiral-y look of hand-made boards.                   */
/* 2. Cut that path into long pieces.                                  */
/* 3. Peel the pieces off one at a time, choosing which end of each    */
/*    piece is its arrowhead so that its lane to the edge is clear.    */
/*    The peel order is a guaranteed solution, so every board is       */
/*    solvable. Only when nothing can leave is a piece split in two,   */
/*    at the cut that keeps both halves as long as possible.           */
/* ------------------------------------------------------------------ */

function nbrIds(id: number, rows: number, cols: number, out: number[]) {
  out.length = 0;
  const r = Math.floor(id / cols);
  const c = id % cols;
  if (r > 0) out.push(id - cols);
  if (r < rows - 1) out.push(id + cols);
  if (c > 0) out.push(id - 1);
  if (c < cols - 1) out.push(id + 1);
  return out;
}

function reverseSpan(path: Int32Array, idx: Int32Array, lo: number, hi: number) {
  while (lo < hi) {
    const a = path[lo]!;
    const b = path[hi]!;
    path[lo] = b;
    path[hi] = a;
    idx[b] = lo;
    idx[a] = hi;
    lo += 1;
    hi -= 1;
  }
}

/** Higher = longer straight runs in the paths (0 = fully random wiggles). */
const STRAIGHTNESS = 0.6;

/** A random path that visits every cell exactly once. */
function randomHamPath(rows: number, cols: number, rand: () => number): Int32Array {
  const n = rows * cols;
  const path = new Int32Array(n);
  const idx = new Int32Array(n);
  let k = 0;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < cols; i++) {
      const c = r % 2 === 0 ? i : cols - 1 - i;
      path[k] = r * cols + c;
      idx[r * cols + c] = k;
      k += 1;
    }
  }
  // 1 if the path bends at v (a and b are v's neighbours along the path)
  const bend = (v: number, a: number, b: number) => (a + b === 2 * v ? 0 : 1);
  const nb: number[] = [];
  const steps = n * 120;
  const mixFirst = n * 40; // fully random first, so we forget the zigzag start
  for (let t = 0; t < steps; t++) {
    const atEnd = rand() < 0.5;
    const tip = atEnd ? path[n - 1]! : path[0]!;
    nbrIds(tip, rows, cols, nb);
    const u = nb[Math.floor(rand() * nb.length)]!;
    const iu = idx[u]!;
    // position of u counted from the tip's side, so both ends share one formula
    const i = atEnd ? iu : n - 1 - iu;
    if (i === n - 2) continue;
    const at = (k: number) => (atEnd ? path[k]! : path[n - 1 - k]!);
    const next = at(i + 1);
    let delta = bend(tip, at(n - 2), u) - (i + 2 < n ? bend(next, u, at(i + 2)) : 0);
    if (i > 0) delta += bend(u, at(i - 1), tip) - bend(u, at(i - 1), next);
    // prefer straighter paths, like hand-made boards
    if (t > mixFirst && delta > 0 && rand() > Math.exp(-STRAIGHTNESS * delta)) continue;
    if (atEnd) reverseSpan(path, idx, iu + 1, n - 1);
    else reverseSpan(path, idx, 0, iu - 1);
  }
  return path;
}

function pieceLength(mean: number, min: number, max: number, rand: () => number) {
  // bell-ish curve around the mean, kept inside [min, max]
  const wobble = (rand() + rand() + rand()) / 3 - 0.5; // -0.5 .. 0.5
  return Math.max(min, Math.min(max, Math.round(mean + wobble * mean * 1.6)));
}

function cutPath(path: Int32Array, mean: number, min: number, max: number, rand: () => number): number[][] {
  const segs: number[][] = [];
  let at = 0;
  const n = path.length;
  while (at < n) {
    let len = pieceLength(mean, min, max, rand);
    const left = n - at - len;
    if (left < min) len = n - at; // don't leave a stub at the end
    if (len > max && n - at >= min * 2) len = Math.ceil((n - at) / 2);
    segs.push(Array.from(path.subarray(at, at + len)));
    at += len;
  }
  return segs;
}

function dirOf(from: number, to: number, cols: number): Dir {
  if (to === from - cols) return "n";
  if (to === from + cols) return "s";
  if (to === from + 1) return "e";
  return "w";
}

/** Cells on the lane from `head` to the edge, or -1 if anything blocks it. */
function laneLength(head: number, dir: Dir, owner: Int32Array, rows: number, cols: number) {
  const { dr, dc } = STEP[dir];
  let r = Math.floor(head / cols) + dr;
  let c = (head % cols) + dc;
  let len = 0;
  while (r >= 0 && r < rows && c >= 0 && c < cols) {
    if (owner[r * cols + c] !== -1) return -1;
    len += 1;
    r += dr;
    c += dc;
  }
  return len;
}

type GenSpec = { rows: number; cols: number; n: number; min: number; max: number };

function peel(segsIn: number[][], spec: GenSpec, rand: () => number): Piece[] | null {
  const { rows, cols, min } = spec;
  const segs = segsIn.map((s) => s.slice());
  const alive: boolean[] = segs.map(() => true);
  const owner = new Int32Array(rows * cols).fill(-1);
  segs.forEach((s, i) => s.forEach((id) => (owner[id] = i)));
  let left = segs.length;
  const out: Piece[] = [];
  const toPt = (id: number): Pt => ({ r: Math.floor(id / cols), c: id % cols });

  while (left > 0) {
    // every (piece, end) that can leave right now
    const opts: { s: number; fwd: boolean; dir: Dir; w: number }[] = [];
    let total = 0;
    for (let s = 0; s < segs.length; s++) {
      if (!alive[s]) continue;
      const seg = segs[s]!;
      const L = seg.length;
      for (const fwd of [true, false]) {
        const head = fwd ? seg[L - 1]! : seg[0]!;
        const behind = fwd ? seg[L - 2]! : seg[1]!;
        const dir = dirOf(behind, head, cols);
        const lane = laneLength(head, dir, owner, rows, cols);
        if (lane < 0) continue;
        // favour arrows that shoot across the board: they cross more of the
        // pieces that leave before them, which makes the puzzle less trivial
        const w = 1 + lane;
        opts.push({ s, fwd, dir, w });
        total += w;
      }
    }

    if (opts.length) {
      let x = rand() * total;
      let pick = opts[opts.length - 1]!;
      for (const o of opts) {
        x -= o.w;
        if (x <= 0) {
          pick = o;
          break;
        }
      }
      const seg = segs[pick.s]!;
      const ordered = pick.fwd ? seg : seg.slice().reverse();
      out.push({ id: out.length + 1, cells: ordered.map(toPt), dir: pick.dir });
      for (const id of seg) owner[id] = -1;
      alive[pick.s] = false;
      left -= 1;
      continue;
    }

    // Stuck: split one piece so that one half can leave, keeping both halves long.
    let best: { s: number; i: number; score: number } | null = null;
    for (let s = 0; s < segs.length; s++) {
      if (!alive[s]) continue;
      const seg = segs[s]!;
      const L = seg.length;
      if (L < 4) continue;
      for (let i = 2; i <= L - 2; i++) {
        // pieces: seg[0..i-1] (head seg[i-1]) and seg[i..] (head seg[i])
        const aOk = laneLength(seg[i - 1]!, dirOf(seg[i - 2]!, seg[i - 1]!, cols), owner, rows, cols) >= 0;
        const bOk = laneLength(seg[i]!, dirOf(seg[i + 1]!, seg[i]!, cols), owner, rows, cols) >= 0;
        if (!aOk && !bOk) continue;
        const shortSide = Math.min(i, L - i);
        const score = (shortSide >= min ? 1000 : 0) + shortSide * 10 + rand();
        if (!best || score > best.score) best = { s, i, score };
      }
    }
    if (!best) return null;
    const seg = segs[best.s]!;
    const a = seg.slice(0, best.i);
    const b = seg.slice(best.i);
    segs[best.s] = a;
    segs.push(b);
    alive.push(true);
    for (const id of b) owner[id] = segs.length - 1;
    left += 1;
  }
  return out;
}

function boardScore(pieces: Piece[], spec: GenSpec) {
  const short = pieces.filter((p) => p.cells.length < spec.min).length;
  return Math.abs(pieces.length - spec.n) * 3 + short * 5;
}

export function generate(diff: ArrowDiff, rand = Math.random): Board {
  const spec = DIFF_SPEC[diff];
  const { rows, cols } = spec;
  const cells = rows * cols;
  let best: Piece[] | null = null;
  let bestScore = Infinity;
  // splitting while peeling adds a few pieces, so cut a little long to start
  let mean = (cells / spec.n) * 1.12;
  for (let t = 0; t < 10; t++) {
    const path = randomHamPath(rows, cols, rand);
    const segs = cutPath(path, mean, spec.min, spec.max, rand);
    const pieces = peel(segs, spec, rand);
    if (!pieces) continue;
    const score = boardScore(pieces, spec);
    if (score < bestScore) {
      best = pieces;
      bestScore = score;
    }
    if (Math.abs(pieces.length - spec.n) <= Math.max(2, spec.n * 0.06)) break;
    // nudge the cut length toward the target count for the next try
    mean *= Math.min(1.25, Math.max(0.8, pieces.length / spec.n));
  }
  if (!best) return demoBoard();
  // shuffle ids so the solution order isn't readable from the ids
  const ids = best.map((_, i) => i + 1);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  }
  return { rows, cols, pieces: best.map((p, i) => ({ ...p, id: ids[i]! })) };
}

export function demoBoard(): Board {
  return {
    rows: 5,
    cols: 5,
    pieces: [
      { id: 1, cells: [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }], dir: "e" },
      { id: 2, cells: [{ r: 0, c: 4 }, { r: 1, c: 4 }], dir: "s" },
      { id: 3, cells: [{ r: 1, c: 3 }, { r: 1, c: 2 }, { r: 1, c: 1 }], dir: "w" },
      { id: 4, cells: [{ r: 1, c: 0 }, { r: 2, c: 0 }, { r: 2, c: 1 }, { r: 2, c: 2 }], dir: "e" },
      { id: 5, cells: [{ r: 2, c: 3 }, { r: 2, c: 4 }], dir: "e" },
      { id: 6, cells: [{ r: 3, c: 4 }, { r: 3, c: 3 }, { r: 3, c: 2 }], dir: "w" },
      { id: 7, cells: [{ r: 3, c: 1 }, { r: 3, c: 0 }], dir: "w" },
      { id: 8, cells: [{ r: 4, c: 0 }, { r: 4, c: 1 }, { r: 4, c: 2 }, { r: 4, c: 3 }, { r: 4, c: 4 }], dir: "e" },
    ],
  };
}
