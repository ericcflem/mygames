import raw from "./boggle-words.json";

export type BoggleMode = "timed" | "free";
export type BoggleDice = "new" | "classic";

export const BOGGLE_TIME = 180;
export const BOGGLE_MIN = 3;

export const BOGGLE_MODE_LABEL: Record<BoggleMode, string> = {
  timed: "3 minutes",
  free: "No clock",
};
export const BOGGLE_DICE_LABEL: Record<BoggleDice, string> = {
  new: "New dice",
  classic: "Classic dice",
};

/** 1987–present English 4×4 (Q face is Qu). */
export const DICE_NEW = [
  "AAEEGN",
  "ABBJOO",
  "ACHOPS",
  "AFFKPS",
  "AOOTTW",
  "CIMOTU",
  "DEILRX",
  "DELRVY",
  "DISTTY",
  "EEGHNW",
  "EEINSU",
  "EHRTVW",
  "EIOSST",
  "ELRTTY",
  "HIMNUQ",
  "HLNNRZ",
];

/** Original 4×4 cubes, ~1976–1986. */
export const DICE_CLASSIC = [
  "AACIOT",
  "ABILTY",
  "ABJMOQ",
  "ACDEMP",
  "ACELRS",
  "ADENVZ",
  "AHMORS",
  "BIFORX",
  "DENOSW",
  "DKNOTU",
  "EEFHIY",
  "EGKLUY",
  "EGINTV",
  "EHINPS",
  "ELPSTU",
  "GILRUW",
];

export const BOGGLE_WORDS: string[] = raw.trim().split("\n");

export const NEI: number[][] = Array.from({ length: 16 }, (_, i) => {
  const r = i >> 2;
  const c = i & 3;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && rr < 4 && cc >= 0 && cc < 4) out.push(rr * 4 + cc);
    }
  }
  return out;
});

type Trie = { c: Record<string, Trie>; w?: boolean };
let ROOT: Trie | null = null;

function trie(): Trie {
  if (ROOT) return ROOT;
  const root: Trie = { c: {} };
  for (const word of BOGGLE_WORDS) {
    let n = root;
    for (const ch of word) {
      n = n.c[ch] ?? (n.c[ch] = { c: {} });
    }
    n.w = true;
  }
  ROOT = root;
  return root;
}

export function warmBoggle() {
  trie();
}

export function cellLetters(face: string): string {
  return face === "Qu" || face === "Q" ? "QU" : face;
}

export function scoreWord(word: string): number {
  const n = word.length;
  if (n < BOGGLE_MIN) return 0;
  if (n <= 4) return 1;
  if (n === 5) return 2;
  if (n === 6) return 3;
  if (n === 7) return 5;
  return 11;
}

export function scoreWords(words: string[]): number {
  let n = 0;
  for (const w of words) n += scoreWord(w);
  return n;
}

export function throwBoard(kind: BoggleDice = "new", rand = Math.random): string[] {
  const set = (kind === "classic" ? DICE_CLASSIC : DICE_NEW).slice();
  for (let i = set.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const a = set[i]!;
    set[i] = set[j]!;
    set[j] = a;
  }
  return set.map((die) => {
    const face = die[Math.floor(rand() * 6)]!;
    return face === "Q" ? "Qu" : face;
  });
}

export function pathWord(cells: string[], path: number[]): string {
  let s = "";
  for (const i of path) s += cellLetters(cells[i] ?? "");
  return s;
}

function walkCell(cells: string[], i: number, typed: string, pos: number): number | null {
  const letters = cellLetters(cells[i] ?? "");
  const rem = typed.length - pos;
  if (rem <= 0) return null;
  if (rem < letters.length) return letters.startsWith(typed.slice(pos)) ? rem : null;
  return typed.startsWith(letters, pos) ? letters.length : null;
}

export function findPath(cells: string[], typed: string, prefer: number[] = []): number[] | null {
  const W = typed.toUpperCase();
  if (!W) return [];

  function dfs(i: number, used: number, pos: number, path: number[]): number[] | null {
    const take = walkCell(cells, i, W, pos);
    if (take == null) return null;
    const next = pos + take;
    const npath = path.concat(i);
    const letters = cellLetters(cells[i] ?? "");
    if (next === W.length) return npath;
    if (take < letters.length) return null;
    const bit = 1 << i;
    const nextUsed = used | bit;
    const want = prefer[npath.length];
    const order = NEI[i]!;
    const first = want != null && order.includes(want) && !(nextUsed & (1 << want)) ? [want] : [];
    for (const j of first.concat(order)) {
      if (nextUsed & (1 << j)) continue;
      const hit = dfs(j, nextUsed, next, npath);
      if (hit) return hit;
    }
    return null;
  }

  const starts = prefer.length && cells[prefer[0]!] != null ? [prefer[0]!, ...Array.from({ length: 16 }, (_, i) => i)] : Array.from({ length: 16 }, (_, i) => i);
  const seen = new Set<number>();
  for (const i of starts) {
    if (seen.has(i)) continue;
    seen.add(i);
    const hit = dfs(i, 0, 0, []);
    if (hit) return hit;
  }
  return null;
}

/** Accept the next typed letter: extend the current path, or start a new word. */
export function typeLetter(
  cells: string[],
  typed: string,
  path: number[],
  ch: string,
): { typed: string; path: number[] } | null {
  const letter = ch.toUpperCase().replace(/[^A-Z]/g, "");
  if (!letter) return null;
  const add = typed + letter;
  const extend = findPath(cells, add, path);
  if (extend) return { typed: add, path: extend };
  if (!typed) return null;
  const fresh = findPath(cells, letter, []);
  return fresh ? { typed: letter, path: fresh } : null;
}

export function solveBoard(cells: string[]): string[] {
  const root = trie();
  const found = new Set<string>();
  function dfs(i: number, used: number, node: Trie, prefix: string) {
    const letters = cellLetters(cells[i] ?? "");
    let n: Trie | undefined = node;
    for (const ch of letters) {
      n = n.c[ch];
      if (!n) return;
    }
    const word = prefix + letters;
    const nextUsed = used | (1 << i);
    if (n.w && word.length >= BOGGLE_MIN) found.add(word);
    for (const j of NEI[i]!) {
      if (nextUsed & (1 << j)) continue;
      dfs(j, nextUsed, n, word);
    }
  }
  for (let i = 0; i < 16; i++) dfs(i, 0, root, "");
  return [...found].sort((a, b) => b.length - a.length || a.localeCompare(b));
}

export function formatBoggleTime(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function adjacent(a: number, b: number): boolean {
  return NEI[a]?.includes(b) ?? false;
}

/** Map a cell index through `turn` clockwise quarter-turns. Letters stay upright. */
export function rotIndex(i: number, turn: number): number {
  let r = i >> 2;
  let c = i & 3;
  const n = ((turn % 4) + 4) % 4;
  for (let t = 0; t < n; t++) {
    const nr = c;
    const nc = 3 - r;
    r = nr;
    c = nc;
  }
  return (r << 2) | c;
}

export function unrotIndex(vis: number, turn: number): number {
  return rotIndex(vis, -turn);
}
