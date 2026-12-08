export const DIFFS = ["beginner", "easy", "hard"] as const;
export type Diff = (typeof DIFFS)[number];

export const DIFF_LABEL: Record<Diff, string> = {
  beginner: "Beginner",
  easy: "Easy",
  hard: "Hard",
};

const CLUES: Record<Diff, number> = {
  beginner: 46,
  easy: 36,
  hard: 26,
};

export type Grid = number[];

export function emptyGrid(): Grid {
  return Array(81).fill(0);
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = a[i]!;
    a[i] = a[j]!;
    a[j] = t;
  }
  return a;
}

export function completeGrid(rand = Math.random): Grid {
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand);
  const rows = shuffle([0, 1, 2], rand).flatMap((b) => shuffle([0, 1, 2], rand).map((x) => b * 3 + x));
  const cols = shuffle([0, 1, 2], rand).flatMap((b) => shuffle([0, 1, 2], rand).map((x) => b * 3 + x));
  const base = emptyGrid();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      base[r * 9 + c] = ((r * 3 + Math.floor(r / 3) + c) % 9) + 1;
    }
  }
  const g = emptyGrid();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      g[r * 9 + c] = digits[base[rows[r]! * 9 + cols[c]!]! - 1]!;
    }
  }
  return g;
}

function usedMask(grid: Grid, i: number) {
  const r = Math.floor(i / 9);
  const c = i % 9;
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  let m = 0;
  for (let k = 0; k < 9; k++) {
    m |= 1 << grid[r * 9 + k]!;
    m |= 1 << grid[k * 9 + c]!;
    m |= 1 << grid[(br + Math.floor(k / 3)) * 9 + (bc + (k % 3))]!;
  }
  return m;
}

function candidates(grid: Grid, i: number) {
  const m = usedMask(grid, i);
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) if (((m >> d) & 1) === 0) out.push(d);
  return out;
}

export function isValidAt(grid: Grid, i: number, d: number) {
  if (d < 1 || d > 9) return false;
  const r = Math.floor(i / 9);
  const c = i % 9;
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let k = 0; k < 9; k++) {
    const row = r * 9 + k;
    const col = k * 9 + c;
    const box = (br + Math.floor(k / 3)) * 9 + (bc + (k % 3));
    if (row !== i && grid[row] === d) return false;
    if (col !== i && grid[col] === d) return false;
    if (box !== i && grid[box] === d) return false;
  }
  return true;
}

export function conflicts(grid: Grid): boolean[] {
  const bad = Array(81).fill(false);
  for (let i = 0; i < 81; i++) {
    const d = grid[i]!;
    if (!d) continue;
    if (!isValidAt(grid, i, d)) bad[i] = true;
  }
  return bad;
}

function firstEmpty(grid: Grid) {
  let best = -1;
  let bestN = 10;
  for (let i = 0; i < 81; i++) {
    if (grid[i]) continue;
    const n = candidates(grid, i).length;
    if (n < bestN) {
      best = i;
      bestN = n;
      if (n <= 1) break;
    }
  }
  return best;
}

function countSolutions(grid: Grid, cap = 2): number {
  const g = grid.slice();
  let found = 0;
  const search = () => {
    if (found >= cap) return;
    const i = firstEmpty(g);
    if (i < 0) {
      found += 1;
      return;
    }
    const opts = candidates(g, i);
    for (const d of opts) {
      g[i] = d;
      search();
      if (found >= cap) return;
      g[i] = 0;
    }
  };
  search();
  return found;
}

export function uniquePuzzle(grid: Grid) {
  return countSolutions(grid, 2) === 1;
}

export function generate(diff: Diff, rand = Math.random): { puzzle: Grid; solution: Grid } {
  const solution = completeGrid(rand);
  const puzzle = solution.slice();
  const order = shuffle(
    Array.from({ length: 81 }, (_, i) => i),
    rand,
  );
  let clues = 81;
  const target = CLUES[diff];
  for (const i of order) {
    if (clues <= target) break;
    const keep = puzzle[i]!;
    puzzle[i] = 0;
    if (!uniquePuzzle(puzzle)) puzzle[i] = keep;
    else clues -= 1;
  }
  return { puzzle, solution };
}

export function isComplete(grid: Grid, solution: Grid) {
  for (let i = 0; i < 81; i++) if (grid[i] !== solution[i]) return false;
  return true;
}

export function hintIndex(grid: Grid, solution: Grid): number | null {
  const empty = [];
  for (let i = 0; i < 81; i++) if (!grid[i]) empty.push(i);
  if (!empty.length) return null;
  empty.sort((a, b) => candidates(grid, a).length - candidates(grid, b).length);
  return empty[0] ?? null;
}

export function sameUnit(a: number, b: number) {
  const ra = Math.floor(a / 9);
  const ca = a % 9;
  const rb = Math.floor(b / 9);
  const cb = b % 9;
  if (ra === rb || ca === cb) return true;
  return Math.floor(ra / 3) === Math.floor(rb / 3) && Math.floor(ca / 3) === Math.floor(cb / 3);
}

export function noteBit(d: number) {
  return 1 << d;
}

export function notesList(mask: number) {
  const out: number[] = [];
  for (let d = 1; d <= 9; d++) if (mask & (1 << d)) out.push(d);
  return out;
}
