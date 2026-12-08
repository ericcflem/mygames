export const WORD_LEN = 5;
export const MAX_GUESSES = 6;

export type Mark = "correct" | "present" | "absent";

export function emptySlots(): string[] {
  return Array.from({ length: WORD_LEN }, () => "");
}

export function slotsWord(slots: string[]): string | null {
  if (slots.length !== WORD_LEN) return null;
  if (slots.some((ch) => !/^[a-z]$/.test(ch))) return null;
  return slots.join("");
}

export function nextEmptySlot(slots: string[], from: number): number {
  for (let i = 1; i < WORD_LEN; i++) {
    const j = (from + i) % WORD_LEN;
    if (!slots[j]) return j;
  }
  return from;
}

export function applyBackspace(slots: string[], cursor: number): { slots: string[]; cursor: number } {
  const next = slots.slice();
  const at = Math.max(0, Math.min(WORD_LEN - 1, cursor));
  if (next[at]) {
    next[at] = "";
    return { slots: next, cursor: at };
  }
  if (at > 0) {
    next[at - 1] = "";
    return { slots: next, cursor: at - 1 };
  }
  return { slots: next, cursor: at };
}

export function evaluateGuess(guess: string, answer: string): Mark[] {
  const g = guess.toLowerCase().padEnd(WORD_LEN).slice(0, WORD_LEN).split("");
  const a = answer.toLowerCase().padEnd(WORD_LEN).slice(0, WORD_LEN).split("");
  const marks: Mark[] = Array.from({ length: WORD_LEN }, () => "absent");
  const remain: Record<string, number> = {};
  for (let i = 0; i < WORD_LEN; i++) {
    if (g[i] === a[i]) marks[i] = "correct";
    else remain[a[i]!] = (remain[a[i]!] ?? 0) + 1;
  }
  for (let i = 0; i < WORD_LEN; i++) {
    if (marks[i] === "correct") continue;
    const ch = g[i]!;
    if (remain[ch]) {
      marks[i] = "present";
      remain[ch]--;
    }
  }
  return marks;
}

export function betterMark(a: Mark | undefined, b: Mark): Mark {
  const rank = { absent: 0, present: 1, correct: 2 };
  if (!a) return b;
  return rank[b] > rank[a] ? b : a;
}
