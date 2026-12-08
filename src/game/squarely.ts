import { betterMark, evaluateGuess, type Mark } from "./word";
import { SQUARES } from "./squarely-data";

export const SQ = 5;

export type Square = [string, string, string, string, string];

export function squareColumns(rows: Square): Square {
  return [0, 1, 2, 3, 4].map((c) => rows.map((r) => r[c]!).join("")) as Square;
}

export function lockedFromGuesses(answer: string, guesses: string[]): (string | null)[] {
  const locked: (string | null)[] = [null, null, null, null, null];
  for (const g of guesses) {
    const marks = evaluateGuess(g, answer);
    for (let i = 0; i < SQ; i++) {
      if (marks[i] === "correct") locked[i] = answer[i]!;
    }
  }
  return locked;
}

export function rowSolved(answer: string, guesses: string[]) {
  return lockedFromGuesses(answer, guesses).every(Boolean);
}

export function squareSolved(rows: Square, guesses: string[]) {
  return rows.every((r) => rowSolved(r, guesses));
}

export function sideBank(answer: string, guesses: string[]) {
  const locked = lockedFromGuesses(answer, guesses);
  const remain: Record<string, number> = {};
  for (let i = 0; i < SQ; i++) {
    if (locked[i]) continue;
    const ch = answer[i]!;
    remain[ch] = (remain[ch] ?? 0) + 1;
  }
  const seen = new Set<string>();
  for (const g of guesses) {
    const marks = evaluateGuess(g, answer);
    for (let i = 0; i < SQ; i++) {
      if (marks[i] === "correct" || marks[i] === "present") seen.add(g[i]!);
    }
  }
  const order: string[] = [];
  for (const g of guesses) {
    for (const ch of g) {
      if (seen.has(ch) && remain[ch] && !order.includes(ch)) order.push(ch);
    }
  }
  let out = "";
  for (const ch of order) out += ch.repeat(remain[ch] ?? 0);
  return out.toUpperCase();
}

export function squareKeyMarks(rows: Square, guesses: string[]): Partial<Record<string, Mark>> {
  const used = new Set(guesses.join(""));
  const locked = rows.map((r) => lockedFromGuesses(r, guesses));
  const marks: Partial<Record<string, Mark>> = {};
  for (const ch of used) {
    const inPuzzle = rows.some((r) => r.includes(ch));
    if (!inPuzzle) {
      marks[ch] = "absent";
      continue;
    }
    let pending = false;
    for (let r = 0; r < SQ; r++) {
      const need = [...rows[r]!].filter((c) => c === ch).length;
      const have = locked[r]!.filter((c) => c === ch).length;
      if (have < need) pending = true;
    }
    marks[ch] = pending ? "present" : "correct";
  }
  return marks;
}

export function pickSquare(solvedIds: number[], rand = Math.random) {
  const open = SQUARES.map((_, i) => i).filter((i) => !solvedIds.includes(i));
  const pool = open.length ? open : SQUARES.map((_, i) => i);
  const id = pool[Math.floor(rand() * pool.length)] ?? 0;
  return { id, rows: SQUARES[id]! as Square };
}

export { betterMark };
