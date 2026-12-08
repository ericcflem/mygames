import { HANG_WORDS } from "./hangman";

export const DIFFS = ["easy", "medium", "hard"] as const;
export type FindDiff = (typeof DIFFS)[number];

export const DIFF_LABEL: Record<FindDiff, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export const HINT_PENALTY = 10;

const LONG = `
banana cherry destination girlfriend ironically particular grocery chicken morning evening kitchen rainbow balloon treasure elephant sandwich birthday computer together mountain sunshine umbrella chocolate pineapple butterfly adventure strawberry basketball blueberry harmonica calendar necklace pancake popcorn pumpkin sparrow stadium thunder village weekend baseball football holiday jacket lantern library monster notebook pancake penguin popcorn pumpkin raccoon sailor scooter shuttle teapot tractor trumpet volcano waterfall weekend whisker
`
  .trim()
  .split(/\s+/);

export const FIND_WORDS = Array.from(
  new Set(
    [...HANG_WORDS, ...LONG]
      .map((w) => w.toLowerCase())
      .filter((w) => w.length >= 4 && w.length <= 12 && /^[a-z]+$/.test(w)),
  ),
).sort();

type Dir = { dr: number; dc: number };

const CARDINAL: Dir[] = [
  { dr: 0, dc: 1 },
  { dr: 0, dc: -1 },
  { dr: 1, dc: 0 },
  { dr: -1, dc: 0 },
];

const DIAGONAL: Dir[] = [
  { dr: 1, dc: 1 },
  { dr: 1, dc: -1 },
  { dr: -1, dc: 1 },
  { dr: -1, dc: -1 },
];

export const DIFF_SPEC: Record<FindDiff, { size: number; n: number; dirs: Dir[] }> = {
  easy: { size: 8, n: 8, dirs: CARDINAL },
  medium: { size: 10, n: 12, dirs: [...CARDINAL, ...DIAGONAL] },
  hard: { size: 12, n: 16, dirs: [...CARDINAL, ...DIAGONAL] },
};

export type Pt = { r: number; c: number };

export type Placed = {
  word: string;
  cells: Pt[];
};

export type Puzzle = {
  size: number;
  grid: string[];
  words: Placed[];
};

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

function inBoard(p: Pt, size: number) {
  return p.r >= 0 && p.c >= 0 && p.r < size && p.c < size;
}

function canPlace(grid: string[], size: number, word: string, start: Pt, dir: Dir) {
  const cells: Pt[] = [];
  for (let i = 0; i < word.length; i++) {
    const p = { r: start.r + dir.dr * i, c: start.c + dir.dc * i };
    if (!inBoard(p, size)) return null;
    const ch = grid[p.r * size + p.c]!;
    if (ch && ch !== word[i]) return null;
    cells.push(p);
  }
  return cells;
}

export function generate(diff: FindDiff, rand = Math.random): Puzzle {
  const { size, n, dirs } = DIFF_SPEC[diff];
  const pool = shuffle(
    FIND_WORDS.filter((w) => w.length >= 4 && w.length <= Math.min(size, diff === "easy" ? 8 : 10)),
    rand,
  );
  const grid = Array.from({ length: size * size }, () => "");
  const words: Placed[] = [];
  const used = new Set<string>();
  for (const word of pool) {
    if (words.length >= n) break;
    if (used.has(word)) continue;
    let placed: Pt[] | null = null;
    const tryDirs = shuffle(dirs, rand);
    for (let t = 0; t < 80 && !placed; t++) {
      const dir = tryDirs[t % tryDirs.length]!;
      const r = Math.floor(rand() * size);
      const c = Math.floor(rand() * size);
      placed = canPlace(grid, size, word, { r, c }, dir);
    }
    if (!placed) continue;
    for (let i = 0; i < word.length; i++) {
      const p = placed[i]!;
      grid[p.r * size + p.c] = word[i]!;
    }
    words.push({ word, cells: placed });
    used.add(word);
  }
  const letters = "eeeeaaaaiiiooounnrrsstlcdhmpg";
  for (let i = 0; i < grid.length; i++) {
    if (!grid[i]) grid[i] = letters[Math.floor(rand() * letters.length)]!;
  }
  words.sort((a, b) => a.word.localeCompare(b.word));
  return { size, grid, words };
}

export function cellKey(p: Pt) {
  return `${p.r},${p.c}`;
}

export function pathKey(cells: Pt[]) {
  return cells.map(cellKey).join(";");
}

export function dragPath(start: Pt, hover: Pt, size: number): Pt[] {
  const vr = hover.r - start.r;
  const vc = hover.c - start.c;
  if (vr === 0 && vc === 0) return [{ ...start }];
  const ang = Math.atan2(vr, vc);
  const oct = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
  const dirs: Dir[] = [
    { dr: 0, dc: 1 },
    { dr: 1, dc: 1 },
    { dr: 1, dc: 0 },
    { dr: 1, dc: -1 },
    { dr: 0, dc: -1 },
    { dr: -1, dc: -1 },
    { dr: -1, dc: 0 },
    { dr: -1, dc: 1 },
  ];
  const d = dirs[oct]!;
  const dist = Math.max(Math.abs(vr), Math.abs(vc));
  const cells: Pt[] = [];
  for (let i = 0; i <= dist; i++) {
    const p = { r: start.r + d.dr * i, c: start.c + d.dc * i };
    if (!inBoard(p, size)) break;
    cells.push(p);
  }
  return cells;
}

export function matchWord(puzzle: Puzzle, cells: Pt[], found: Set<string>) {
  if (cells.length < 2) return null;
  const fwd = pathKey(cells);
  const rev = pathKey(cells.slice().reverse());
  return (
    puzzle.words.find((w) => !found.has(w.word) && (pathKey(w.cells) === fwd || pathKey(w.cells) === rev)) ?? null
  );
}

export function demoPuzzle(): Puzzle {
  return {
    size: 4,
    grid: "catxaxbxaxxx".split(""),
    words: [
      {
        word: "cat",
        cells: [
          { r: 0, c: 0 },
          { r: 0, c: 1 },
          { r: 0, c: 2 },
        ],
      },
    ],
  };
}
