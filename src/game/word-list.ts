import { ANSWERS_TEXT, GUESSES_TEXT } from "./wordle-data";

function parse(text: string) {
  return Array.from(
    new Set(
      text
        .split(/\s+/)
        .map((w) => w.toLowerCase())
        .filter((w) => w.length === 5 && /^[a-z]+$/.test(w)),
    ),
  ).sort();
}

export const WORDS = parse(ANSWERS_TEXT);

const GUESSES = new Set([...WORDS, ...parse(GUESSES_TEXT)]);

export function isWord(s: string) {
  return GUESSES.has(s.toLowerCase());
}

export function pickWord(rand = Math.random) {
  return WORDS[Math.floor(rand() * WORDS.length)] ?? "crane";
}
