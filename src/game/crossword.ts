import pack from "./crosswords.json";

export type XwDiff = "easy" | "medium" | "hard";
export type XwSize = 10 | 15;
export type XwTheme = "animals" | "food" | "sports" | "science" | "geography" | "random";
export type XwThemeFilter = XwTheme | "any";
export type XwDir = "across" | "down";

export const XW_DIFFS: XwDiff[] = ["easy", "medium", "hard"];
export const XW_SIZES: XwSize[] = [10, 15];
export const XW_THEMES: XwTheme[] = ["animals", "food", "sports", "science", "geography", "random"];
export const XW_THEME_FILTERS: XwThemeFilter[] = ["any", ...XW_THEMES];

export const XW_DIFF_LABEL: Record<XwDiff, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };
export const XW_SIZE_LABEL: Record<XwSize, string> = { 10: "Mini", 15: "Standard" };
export const XW_THEME_LABEL: Record<XwTheme, string> = {
  animals: "Animals",
  food: "Food",
  sports: "Sports",
  science: "Science",
  geography: "Places",
  random: "Mixed",
};
export const XW_THEME_FILTER_LABEL: Record<XwThemeFilter, string> = {
  any: "Any",
  ...XW_THEME_LABEL,
};

export type XwClue = {
  number: number;
  row: number;
  col: number;
  answer: string;
  length: number;
  clue: string;
};

export type XwPuzzle = {
  id: string;
  size: number;
  theme: string;
  difficulty: string;
  grid: (string | null)[][];
  across: XwClue[];
  down: XwClue[];
};

export type CrosswordPack = { puzzles: XwPuzzle[] };

export const XW_PACK: XwPuzzle[] = pack.puzzles as XwPuzzle[];

export function isWhite(puzzle: XwPuzzle, r: number, c: number) {
  const n = puzzle.size;
  return r >= 0 && c >= 0 && r < n && c < n && puzzle.grid[r]![c] != null;
}

export function cellNum(puzzle: XwPuzzle, r: number, c: number): number | null {
  const a = puzzle.across.find((w) => w.row === r && w.col === c);
  const d = puzzle.down.find((w) => w.row === r && w.col === c);
  return a?.number ?? d?.number ?? null;
}

export function wordAt(puzzle: XwPuzzle, r: number, c: number, dir: XwDir): XwClue | null {
  const list = dir === "across" ? puzzle.across : puzzle.down;
  for (const w of list) {
    if (dir === "across" && w.row === r && c >= w.col && c < w.col + w.length) return w;
    if (dir === "down" && w.col === c && r >= w.row && r < w.row + w.length) return w;
  }
  return null;
}

export function preferDir(puzzle: XwPuzzle, r: number, c: number, prev: XwDir): XwDir {
  const a = wordAt(puzzle, r, c, "across");
  const d = wordAt(puzzle, r, c, "down");
  if (a && d) return prev;
  if (a) return "across";
  if (d) return "down";
  return prev;
}

export function emptyFill(puzzle: XwPuzzle): string[][] {
  return puzzle.grid.map((row) => row.map(() => ""));
}

export function fillAt(fill: string[][], r: number, c: number) {
  return fill[r]?.[c] ?? "";
}

export function isSolved(puzzle: XwPuzzle, fill: string[][]) {
  const n = puzzle.size;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const ans = puzzle.grid[r]![c];
      if (!ans) continue;
      if ((fill[r]![c] || "").toUpperCase() !== ans) return false;
    }
  }
  return true;
}

export function filledCount(puzzle: XwPuzzle, fill: string[][]) {
  let n = 0;
  let tot = 0;
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      if (!puzzle.grid[r]![c]) continue;
      tot += 1;
      if (fill[r]![c]) n += 1;
    }
  }
  return { n, tot };
}

export function wrongCells(puzzle: XwPuzzle, fill: string[][]): Set<string> {
  const bad = new Set<string>();
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      const ans = puzzle.grid[r]![c];
      const got = fill[r]![c];
      if (ans && got && got.toUpperCase() !== ans) bad.add(`${r},${c}`);
    }
  }
  return bad;
}

export function nextOpen(puzzle: XwPuzzle, fill: string[][], r: number, c: number, dir: XwDir, back = false): [number, number] {
  const w = wordAt(puzzle, r, c, dir);
  if (!w) return [r, c];
  const step = back ? -1 : 1;
  if (dir === "across") {
    for (let cc = c + step; cc >= w.col && cc < w.col + w.length; cc += step) {
      if (!fill[r]![cc]) return [r, cc];
    }
    const start = back ? w.col + w.length - 1 : w.col;
    for (let cc = start; back ? cc > c : cc < c; cc += step) {
      if (!fill[r]![cc]) return [r, cc];
    }
    const edge = back ? Math.max(w.col, c + step) : Math.min(w.col + w.length - 1, c + step);
    return [r, edge];
  }
  for (let rr = r + step; rr >= w.row && rr < w.row + w.length; rr += step) {
    if (!fill[rr]![c]) return [rr, c];
  }
  const start = back ? w.row + w.length - 1 : w.row;
  for (let rr = start; back ? rr > r : rr < r; rr += step) {
    if (!fill[rr]![c]) return [rr, c];
  }
  const edge = back ? Math.max(w.row, r + step) : Math.min(w.row + w.length - 1, r + step);
  return [edge, c];
}

export function firstWhite(puzzle: XwPuzzle): [number, number] {
  for (const w of puzzle.across) return [w.row, w.col];
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) if (puzzle.grid[r]![c]) return [r, c];
  }
  return [0, 0];
}

export function pickPuzzle(size: XwSize, diff: XwDiff, theme: XwTheme | "any", seen: string[], rand = Math.random): XwPuzzle {
  const match = XW_PACK.filter(
    (p) => p.size === size && p.difficulty === diff && (theme === "any" || p.theme === theme),
  );
  const pool = match.length ? match : XW_PACK.filter((p) => p.size === size);
  const fresh = pool.filter((p) => !seen.includes(p.id));
  const list = fresh.length ? fresh : pool;
  return list[Math.floor(rand() * list.length)] ?? XW_PACK[0]!;
}

export function puzzleById(id: string): XwPuzzle | undefined {
  return XW_PACK.find((p) => p.id === id);
}

export function wordCells(puzzle: XwPuzzle, r: number, c: number, dir: XwDir): Set<string> {
  const w = wordAt(puzzle, r, c, dir);
  const cells = new Set<string>();
  if (!w) return cells;
  if (dir === "across") {
    for (let i = 0; i < w.length; i++) cells.add(`${w.row},${w.col + i}`);
  } else {
    for (let i = 0; i < w.length; i++) cells.add(`${w.row + i},${w.col}`);
  }
  return cells;
}

export function stepCell(puzzle: XwPuzzle, r: number, c: number, dr: number, dc: number): [number, number] {
  const n = puzzle.size;
  let rr = r + dr;
  let cc = c + dc;
  while (rr >= 0 && cc >= 0 && rr < n && cc < n) {
    if (isWhite(puzzle, rr, cc)) return [rr, cc];
    rr += dr;
    cc += dc;
  }
  return [r, c];
}

export function nextClue(puzzle: XwPuzzle, dir: XwDir, number: number, back = false): { dir: XwDir; clue: XwClue } {
  const list = dir === "across" ? puzzle.across : puzzle.down;
  const otherDir: XwDir = dir === "across" ? "down" : "across";
  const other = dir === "across" ? puzzle.down : puzzle.across;
  const i = list.findIndex((w) => w.number === number);
  if (!back) {
    if (i >= 0 && i < list.length - 1) return { dir, clue: list[i + 1]! };
    if (other[0]) return { dir: otherDir, clue: other[0] };
    return { dir, clue: list[0]! };
  }
  if (i > 0) return { dir, clue: list[i - 1]! };
  if (other.length) return { dir: otherDir, clue: other[other.length - 1]! };
  return { dir, clue: list[list.length - 1]! };
}
