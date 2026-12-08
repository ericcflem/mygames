import { CHAIN_PUZZLES, type ChainPuzzle } from "./wordchain-data";

export type { ChainPuzzle };
export const CHAIN_LEN = 7;
export const MISS_LIMIT = 3;

export function pickChain(solved: number[], rand = Math.random): ChainPuzzle {
  const open = CHAIN_PUZZLES.filter((p) => !solved.includes(p.id));
  const pool = open.length ? open : CHAIN_PUZZLES;
  return pool[Math.floor(rand() * pool.length)]!;
}

export function phrase(a: string, b: string) {
  return `${a} ${b}`;
}

export function lockedStart(word: string) {
  return word[0] ?? "";
}

export function normalizeGuess(raw: string) {
  return raw.replace(/[^a-z]/gi, "").toLowerCase();
}

export function isMatch(guess: string, word: string) {
  return normalizeGuess(guess) === word.toLowerCase();
}
