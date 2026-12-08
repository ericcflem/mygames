import { QUARTET_PUZZLES, type QuartetGroup, type QuartetPuzzle } from "./quartets-data";

export type { QuartetGroup, QuartetPuzzle };

export const LIVES = 4;

export function allWords(p: QuartetPuzzle) {
  return p.groups.flatMap((g) => g.words);
}

export function shuffle<T>(arr: T[], rand = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function matchGroup(puzzle: QuartetPuzzle, selected: string[]) {
  if (selected.length !== 4) return null;
  const set = new Set(selected);
  return puzzle.groups.find((g) => g.words.every((w) => set.has(w))) ?? null;
}

export function oneAway(puzzle: QuartetPuzzle, selected: string[]) {
  if (selected.length !== 4) return false;
  const set = new Set(selected);
  return puzzle.groups.some((g) => g.words.filter((w) => set.has(w)).length === 3);
}

export function pickPuzzle(solvedIds: number[], rand = Math.random): QuartetPuzzle {
  const open = QUARTET_PUZZLES.filter((p) => !solvedIds.includes(p.id));
  const pool = open.length ? open : QUARTET_PUZZLES;
  return pool[Math.floor(rand() * pool.length)]!;
}

export const PUZZLE_COUNT = QUARTET_PUZZLES.length;
