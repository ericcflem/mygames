import { HANG_WORDS } from "./hangman";
import { WORDS } from "./word-list";
import { MIX_EXTRA } from "./wordmix-extra";
import { MIX_BONUS_TEXT, MIX_GRID_TEXT } from "./wordmix-lexicon";

export const MIX_SIZES = [3, 4, 5, 6, 7] as const;
export type MixSize = (typeof MIX_SIZES)[number];

/** 3×3-letter, 3×4, 4×5, 5×6, then 7 forever. */
export const MIX_LADDER: MixSize[] = [3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6];

export function sizeAtProgress(cleared: number): MixSize {
  const n = Math.max(0, Math.floor(cleared));
  return MIX_LADDER[n] ?? 7;
}

export function sortAnswerWords(words: string[]) {
  return [...words].sort((a, b) => a.length - b.length || a.localeCompare(b));
}

export function packAnswerColumns(words: string[], cols: number): string[][] {
  const sorted = sortAnswerWords(words);
  const c = Math.max(1, cols);
  const n = sorted.length;
  const base = Math.floor(n / c);
  const extra = n % c;
  const out: string[][] = [];
  let i = 0;
  for (let k = 0; k < c; k++) {
    const take = base + (k < extra ? 1 : 0);
    out.push(sorted.slice(i, i + take));
    i += take;
  }
  return out;
}

export function answerColCount(n: number, maxFit: number) {
  const fit = Math.max(1, Math.min(3, maxFit));
  if (n <= 4) return 1;
  if (n <= 8) return Math.min(2, fit);
  return fit;
}

const THREE = `
ace act add age ago aid aim air ale all and ant any ape apt arc are ark arm art ash ask
ate awe axe bad bag ban bar bat bay bed bee beg bet bid big bin bit boa bog boo bop bow
box boy bud bug bum bun bus but buy cab can cap car cat cop cot cow coy cry cub cup cut
dad dam day den dew did die dig dim din dip dog dot dry dub due dug dye ear eat eel egg
elf elk elm end eon era eve ewe eye fad fan far fat fax fed fee fen few fib fig fin fir
fit fix flu fly fob foe fog for fox fry fun fur gab gad gag gap gas gay gel gem get gig
gin git gnu gob god got gum gun gut guy gym had ham has hat hay hem hen her hex hid him
hip his hit hob hod hog hop hot how hub hue hug hum hut ice icy ilk ill imp ink inn ion
ire irk its ivy jab jam jar jaw jay jet jig job jog jot joy jug jut keg ken key kid kin
kit lab lad lag lap law lax lay led leg let lid lie lip lit log lop lot low lug lye mad
man map mat maw may men met mid mix moo mop mow mud mug nab nag nap net new nil nip nit
nix nod nor not now nun nut oaf oak oar oat odd off oil old one orb ore our out ova owe
owl own pad pal pan par pat paw pay pea pen pep per pet pew pie pig pin pit ply pod pop
pot pox pry pub pug pun pup put rag ram ran rap rat raw ray red rib rid rig rim rip rob
rod rot row rub rug rum run rut rye sad sag sap sat saw say sea set sew she shy sin sip
sir sit six ski sky sly sob sod son sop sow soy spa spy sty sub sum sun sup tab tad tag
tan tap tar tat tax tea ten the thy tic tie tin tip toe tog ton too top tot tow toy try
tub tug tux two ugh urn use van vat vet via vie vim vow wad wag wan war was wax way web
wed wee wet who why wig win wit woe wok won woo wow yak yam yap yaw yea yen yep yes yet
yew you zip zoo
`.trim();

const BOOST = `
star tars arts rats time item mite emit stop pots tops post spot leap pale peal plea
name mean amen mane east eats seat teas sate team meat mate tame tear rate tare
stare rates tears taser aster least stale steal tales slate stone notes onset tones
heart earth hater garden danger gander ranged sacred scared dealer leader rusted
listen silent tinsel inlets enlist teacher cheater hectare present serpent
react crate cater trace caret
`.trim();

export const MIX_WORDS = Array.from(
  new Set(
    [
      ...MIX_GRID_TEXT.split(/\s+/),
      ...THREE.split(/\s+/),
      ...BOOST.split(/\s+/),
      ...MIX_EXTRA.split(/\s+/),
      ...HANG_WORDS,
      ...WORDS,
    ]
      .map((w) => w.toLowerCase())
      .filter((w) => w.length >= 3 && w.length <= 7 && /^[a-z]+$/.test(w)),
  ),
).sort();

const BONUS_SET = new Set([
  ...MIX_WORDS,
  ...MIX_BONUS_TEXT.split(/\s+/)
    .map((w) => w.toLowerCase())
    .filter((w) => w.length >= 3 && w.length <= 7 && /^[a-z]+$/.test(w)),
]);

export function isMixWord(s: string) {
  return BONUS_SET.has(s.toLowerCase());
}

const CAP: Record<MixSize, { min: number; max: number }> = {
  3: { min: 2, max: 4 },
  4: { min: 4, max: 7 },
  5: { min: 6, max: 10 },
  6: { min: 8, max: 12 },
  7: { min: 10, max: 14 },
};

function counts(s: string) {
  const m = new Map<string, number>();
  for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1);
  return m;
}

export function canSpell(word: string, letters: string) {
  const have = counts(letters);
  for (const ch of word) {
    const n = have.get(ch) ?? 0;
    if (n < 1) return false;
    have.set(ch, n - 1);
  }
  return true;
}

export function subwords(letters: string) {
  const L = letters.length;
  return MIX_WORDS.filter((w) => w.length >= 3 && w.length <= L && canSpell(w, letters));
}

export type MixDir = "across" | "down";

export type MixPlaced = {
  word: string;
  r: number;
  c: number;
  dir: MixDir;
};

export type MixPuzzle = {
  size: MixSize;
  letters: string[];
  pangram: string;
  words: string[];
  rows: number;
  cols: number;
  placed: MixPlaced[];
};

type Cell = string | null;

function emptyGrid(n: number): Cell[][] {
  return Array.from({ length: n }, () => Array.from({ length: n }, () => null as Cell));
}

function inRange(n: number, r: number, c: number) {
  return r >= 0 && c >= 0 && r < n && c < n;
}

function at(grid: Cell[][], r: number, c: number) {
  if (!inRange(grid.length, r, c)) return null;
  return grid[r]![c] ?? null;
}

function canPlace(grid: Cell[][], word: string, r: number, c: number, dir: MixDir, mustCross: boolean) {
  const n = grid.length;
  const dr = dir === "down" ? 1 : 0;
  const dc = dir === "across" ? 1 : 0;
  const br = r - dr;
  const bc = c - dc;
  if (inRange(n, br, bc) && grid[br]![bc]) return false;
  const ar = r + dr * word.length;
  const ac = c + dc * word.length;
  if (inRange(n, ar, ac) && grid[ar]![ac]) return false;
  let cross = false;
  for (let i = 0; i < word.length; i++) {
    const rr = r + dr * i;
    const cc = c + dc * i;
    if (!inRange(n, rr, cc)) return false;
    const here = grid[rr]![cc];
    const ch = word[i]!;
    if (here) {
      if (here !== ch) return false;
      cross = true;
    } else {
      const side1 = at(grid, rr - dc, cc - dr);
      const side2 = at(grid, rr + dc, cc + dr);
      if (side1 || side2) return false;
    }
  }
  return mustCross ? cross : true;
}

function stamp(grid: Cell[][], word: string, r: number, c: number, dir: MixDir) {
  const dr = dir === "down" ? 1 : 0;
  const dc = dir === "across" ? 1 : 0;
  for (let i = 0; i < word.length; i++) grid[r + dr * i]![c + dc * i] = word[i]!;
}

function optionsFor(grid: Cell[][], placed: MixPlaced[], w: string) {
  const opts: MixPlaced[] = [];
  for (const p of placed) {
    const pdr = p.dir === "down" ? 1 : 0;
    const pdc = p.dir === "across" ? 1 : 0;
    for (let pi = 0; pi < p.word.length; pi++) {
      const pr = p.r + pdr * pi;
      const pc = p.c + pdc * pi;
      const ch = p.word[pi]!;
      for (let wi = 0; wi < w.length; wi++) {
        if (w[wi] !== ch) continue;
        const across: MixPlaced = { word: w, r: pr, c: pc - wi, dir: "across" };
        const down: MixPlaced = { word: w, r: pr - wi, c: pc, dir: "down" };
        if (canPlace(grid, w, across.r, across.c, "across", true)) opts.push(across);
        if (canPlace(grid, w, down.r, down.c, "down", true)) opts.push(down);
      }
    }
  }
  return opts;
}

function boxScore(placed: MixPlaced[], extra: MixPlaced) {
  let minR = extra.r;
  let minC = extra.c;
  let maxR = extra.r + (extra.dir === "down" ? extra.word.length - 1 : 0);
  let maxC = extra.c + (extra.dir === "across" ? extra.word.length - 1 : 0);
  for (const p of placed) {
    minR = Math.min(minR, p.r);
    minC = Math.min(minC, p.c);
    maxR = Math.max(maxR, p.r + (p.dir === "down" ? p.word.length - 1 : 0));
    maxC = Math.max(maxC, p.c + (p.dir === "across" ? p.word.length - 1 : 0));
  }
  return (maxR - minR + 1) * (maxC - minC + 1);
}

function crop(placed: MixPlaced[]) {
  let minR = Infinity;
  let minC = Infinity;
  for (const p of placed) {
    minR = Math.min(minR, p.r);
    minC = Math.min(minC, p.c);
  }
  return placed.map((p) => ({ ...p, r: p.r - minR, c: p.c - minC }));
}

function packCrossword(candidates: string[], pangram: string, min: number, max: number, rand: () => number): MixPlaced[] | null {
  const n = 24;
  const origin = 8;
  const grid = emptyGrid(n);
  const placed: MixPlaced[] = [{ word: pangram, r: origin, c: origin, dir: "across" }];
  stamp(grid, pangram, origin, origin, "across");

  const rest = shuffle(
    candidates.filter((w) => w !== pangram),
    rand,
  ).sort((a, b) => b.length - a.length || a.localeCompare(b));

  for (const w of rest) {
    if (placed.length >= max) break;
    if (!w) continue;
    const opts = optionsFor(grid, placed, w);
    if (!opts.length) continue;
    let best = opts[0]!;
    let bestScore = Infinity;
    for (const o of opts) {
      const score = boxScore(placed, o) + rand() * 0.4;
      if (score < bestScore) {
        bestScore = score;
        best = o;
      }
    }
    stamp(grid, best.word, best.r, best.c, best.dir);
    placed.push(best);
  }
  if (placed.length < min) return null;
  return crop(placed);
}

function bounds(placed: MixPlaced[]) {
  let rows = 1;
  let cols = 1;
  for (const p of placed) {
    const dr = p.dir === "down" ? p.word.length : 1;
    const dc = p.dir === "across" ? p.word.length : 1;
    rows = Math.max(rows, p.r + dr);
    cols = Math.max(cols, p.c + dc);
  }
  return { rows, cols };
}

function shuffle<T>(arr: T[], rand: () => number) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const u = rand();
    const frac = u - Math.floor(u);
    const j = Math.floor((frac < 0 ? u + 1 - Math.ceil(u) : frac) * (i + 1)) % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function pickTargetWords(found: string[], pangram: string, min: number, max: number, rand: () => number) {
  const rest = shuffle(
    found.filter((w) => w !== pangram),
    rand,
  );
  const n = Math.min(max, Math.max(min, rest.length + 1));
  return sortAnswerWords([pangram, ...rest].slice(0, n));
}

export function dealMix(size: MixSize, rand = Math.random): MixPuzzle {
  const { min, max } = CAP[size];
  const seeds = shuffle(
    MIX_WORDS.filter((w) => w.length === size),
    rand,
  );
  for (const pangram of seeds.slice(0, 80)) {
    const found = subwords(pangram);
    if (!found.includes(pangram) || found.length < min) continue;
    const words = pickTargetWords(found, pangram, min, max, rand);
    return {
      size,
      letters: shuffle(pangram.split(""), rand),
      pangram,
      words,
      rows: words.length,
      cols: Math.max(...words.map((w) => w.length)),
      placed: words.map((word, r) => ({ word, r, c: 0, dir: "across" as const })),
    };
  }
  const fallback = size === 3 ? "cat" : size === 4 ? "star" : size === 5 ? "stare" : size === 6 ? "garden" : "teacher";
  const found = subwords(fallback);
  const words = pickTargetWords(found.length ? found : [fallback], fallback, 1, max, rand);
  return {
    size,
    letters: shuffle(fallback.split(""), rand),
    pangram: fallback,
    words,
    rows: words.length,
    cols: Math.max(...words.map((w) => w.length), 1),
    placed: words.map((word, r) => ({ word, r, c: 0, dir: "across" as const })),
  };
}

export function cellsOf(p: MixPlaced) {
  const dr = p.dir === "down" ? 1 : 0;
  const dc = p.dir === "across" ? 1 : 0;
  return p.word.split("").map((ch, i) => ({ r: p.r + dr * i, c: p.c + dc * i, ch }));
}
