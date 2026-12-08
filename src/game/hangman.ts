import { HANG_WORDS } from "./hangman-words";

export { HANG_WORDS };

export const MAX_WRONG = 6;

const BY_LEN: Record<number, string[]> = { 5: [], 6: [], 7: [], 8: [] };
for (const w of HANG_WORDS) {
  (BY_LEN[w.length] ??= []).push(w);
}

export function pickHang(rand = Math.random) {
  const lens = [5, 6, 7, 8].filter((n) => (BY_LEN[n]?.length ?? 0) > 0);
  const L = lens[Math.floor(rand() * lens.length)] ?? 5;
  const pool = BY_LEN[L]!;
  return pool[Math.floor(rand() * pool.length)] ?? "house";
}

export function maskWord(word: string, guessed: Set<string>) {
  return word.split("").map((ch) => (guessed.has(ch) ? ch : "_"));
}

export function isWon(word: string, guessed: Set<string>) {
  return word.split("").every((ch) => guessed.has(ch));
}
