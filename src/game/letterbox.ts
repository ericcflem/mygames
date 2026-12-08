import { MIX_WORDS, isMixWord } from "./wordmix";
import { MIX_BONUS_TEXT } from "./wordmix-lexicon";

export const BOX_GOAL = 6;
export const BOX_MIN = 3;

const BOX_DICT = Array.from(
  new Set(
    [
      ...MIX_WORDS,
      ...MIX_BONUS_TEXT.split(/\s+/)
        .map((w) => w.toLowerCase())
        .filter((w) => w.length >= BOX_MIN && w.length <= 7 && /^[a-z]+$/.test(w)),
    ],
  ),
);

export type BoxPuzzle = {
  sides: [string, string, string, string];
};

export function allLetters(p: BoxPuzzle) {
  return p.sides.join("");
}

export function sideOf(p: BoxPuzzle, ch: string) {
  const c = ch.toLowerCase();
  for (let s = 0; s < 4; s++) {
    if (p.sides[s]!.includes(c)) return s;
  }
  return -1;
}

export function canStep(p: BoxPuzzle, from: string, to: string) {
  const a = sideOf(p, from);
  const b = sideOf(p, to);
  return a >= 0 && b >= 0 && a !== b;
}

export function isBoxSpelling(p: BoxPuzzle, word: string) {
  const w = word.toLowerCase();
  if (w.length < BOX_MIN) return false;
  if (sideOf(p, w[0]!) < 0) return false;
  for (let i = 1; i < w.length; i++) {
    if (!canStep(p, w[i - 1]!, w[i]!)) return false;
  }
  return true;
}

export function isBoxWord(p: BoxPuzzle, word: string) {
  const w = word.toLowerCase();
  return isMixWord(w) && isBoxSpelling(p, w);
}

export function playableWords(p: BoxPuzzle) {
  const set = new Set(allLetters(p).split(""));
  return BOX_DICT.filter((w) => {
    for (const ch of w) if (!set.has(ch)) return false;
    return isBoxSpelling(p, w);
  });
}

export function hasChain(words: string[], need: number) {
  const byStart = new Map<string, string[]>();
  for (const w of words) {
    const k = w[0]!;
    const arr = byStart.get(k);
    if (arr) arr.push(w);
    else byStart.set(k, [w]);
  }
  let nodes = 0;
  const budget = 6000;
  function dfs(lastCh: string, used: Set<string>, depth: number): boolean {
    if (depth >= need) return true;
    if (++nodes > budget) return false;
    for (const w of byStart.get(lastCh) ?? []) {
      if (used.has(w)) continue;
      used.add(w);
      if (dfs(w[w.length - 1]!, used, depth + 1)) return true;
      used.delete(w);
    }
    return false;
  }
  for (const w of words) {
    nodes = 0;
    const used = new Set([w]);
    if (dfs(w[w.length - 1]!, used, 1)) return true;
  }
  return false;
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

const VOWELS = "aeiou".split("");
const CONS = "bcdfghjklmnpqrstvwxyz".split("");

function rollLetters(rand: () => number) {
  const vows = shuffle(VOWELS, rand).slice(0, 4);
  const cons = shuffle(CONS, rand).slice(0, 8);
  let letters = shuffle([...vows, ...cons], rand);
  if (letters.includes("q") && !letters.includes("u")) {
    const i = letters.findIndex((ch) => CONS.includes(ch) && ch !== "q");
    if (i >= 0) letters[i] = "u";
  }
  return letters;
}

function packSides(letters: string[]): BoxPuzzle {
  return {
    sides: [
      letters.slice(0, 3).join(""),
      letters.slice(3, 6).join(""),
      letters.slice(6, 9).join(""),
      letters.slice(9, 12).join(""),
    ] as BoxPuzzle["sides"],
  };
}

export function dealBox(rand = Math.random): BoxPuzzle {
  for (let n = 0; n < 80; n++) {
    const p = packSides(rollLetters(rand));
    if (p.sides.join("").includes("q")) {
      const qSide = sideOf(p, "q");
      const uSide = sideOf(p, "u");
      if (uSide < 0 || uSide === qSide) continue;
    }
    const words = playableWords(p);
    if (words.length < 28) continue;
    if (hasChain(words, BOX_GOAL)) return p;
  }
  return packSides("rstaehinolud".split(""));
}

export type BoxSlot = { ch: string; side: number; i: number; x: number; y: number };

export function letterSlots(p: BoxPuzzle): BoxSlot[] {
  const along = [28, 50, 72];
  const out: BoxSlot[] = [];
  p.sides[0]!.split("").forEach((ch, i) => out.push({ ch, side: 0, i, x: along[i]!, y: 14 }));
  p.sides[1]!.split("").forEach((ch, i) => out.push({ ch, side: 1, i, x: 86, y: along[i]! }));
  p.sides[2]!.split("").forEach((ch, i) => out.push({ ch, side: 2, i, x: along[2 - i]!, y: 86 }));
  p.sides[3]!.split("").forEach((ch, i) => out.push({ ch, side: 3, i, x: 14, y: along[2 - i]! }));
  return out;
}
