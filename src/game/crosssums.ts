export const DIFFS = ["easy", "medium", "hard"] as const;
export type CrossDiff = (typeof DIFFS)[number];

export const DIFF_LABEL: Record<CrossDiff, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export const DIFF_SIZE: Record<CrossDiff, number> = {
  easy: 4,
  medium: 5,
  hard: 6,
};

export const MAX_WRONG = 3;

export type CellMark = "idle" | "lock" | "erase";
export type Tool = "erase" | "lock";

export type Puzzle = {
  size: number;
  values: number[];
  keep: boolean[];
  rowSum: number[];
  colSum: number[];
};

function subsetCount(vals: number[], target: number) {
  const n = vals.length;
  let count = 0;
  const limit = 1 << n;
  for (let m = 1; m < limit; m++) {
    let s = 0;
    for (let i = 0; i < n; i++) if (m & (1 << i)) s += vals[i]!;
    if (s === target) count += 1;
    if (count > 1) return count;
  }
  return count;
}

function lineUnique(vals: number[], keep: boolean[]) {
  let target = 0;
  let kept = 0;
  for (let i = 0; i < vals.length; i++) {
    if (keep[i]) {
      target += vals[i]!;
      kept += 1;
    }
  }
  if (kept === 0 || kept === vals.length) return false;
  return subsetCount(vals, target) === 1;
}

function fixLine(keep: boolean[], rand: () => number) {
  const n = keep.length;
  const on = keep.filter(Boolean).length;
  if (on === 0) keep[Math.floor(rand() * n)]! = true;
  if (on === n) keep[Math.floor(rand() * n)]! = false;
}

export function generate(diff: CrossDiff, rand = Math.random): Puzzle {
  const size = DIFF_SIZE[diff];
  let last: Puzzle | null = null;
  for (let attempt = 0; attempt < 400; attempt++) {
    const values = Array.from({ length: size * size }, () => 1 + Math.floor(rand() * 9));
    const keep = values.map(() => rand() < 0.52);
    for (let round = 0; round < 6; round++) {
      for (let r = 0; r < size; r++) {
        const line = keep.slice(r * size, r * size + size);
        fixLine(line, rand);
        for (let c = 0; c < size; c++) keep[r * size + c] = line[c]!;
      }
      for (let c = 0; c < size; c++) {
        const line = Array.from({ length: size }, (_, r) => keep[r * size + c]!);
        fixLine(line, rand);
        for (let r = 0; r < size; r++) keep[r * size + c] = line[r]!;
      }
    }
    const rowSum = Array.from({ length: size }, (_, r) => {
      let s = 0;
      for (let c = 0; c < size; c++) if (keep[r * size + c]) s += values[r * size + c]!;
      return s;
    });
    const colSum = Array.from({ length: size }, (_, c) => {
      let s = 0;
      for (let r = 0; r < size; r++) if (keep[r * size + c]) s += values[r * size + c]!;
      return s;
    });
    const puzzle: Puzzle = { size, values, keep, rowSum, colSum };
    last = puzzle;
    let ok = true;
    for (let r = 0; r < size && ok; r++) {
      ok = lineUnique(
        values.slice(r * size, r * size + size),
        keep.slice(r * size, r * size + size),
      );
    }
    for (let c = 0; c < size && ok; c++) {
      ok = lineUnique(
        Array.from({ length: size }, (_, r) => values[r * size + c]!),
        Array.from({ length: size }, (_, r) => keep[r * size + c]!),
      );
    }
    if (ok) return puzzle;
  }
  return last ?? {
    size,
    values: Array.from({ length: size * size }, (_, i) => 1 + (i % 9)),
    keep: Array.from({ length: size * size }, (_, i) => i % 2 === 0),
    rowSum: Array(size).fill(1),
    colSum: Array(size).fill(1),
  };
}

export function idleMarks(size: number): CellMark[] {
  return Array.from({ length: size * size }, () => "idle");
}

export function isWon(puzzle: Puzzle, marks: CellMark[]) {
  return puzzle.keep.every((k, i) => (k ? marks[i] === "lock" : marks[i] === "erase"));
}

export function applyTap(
  puzzle: Puzzle,
  marks: CellMark[],
  tool: Tool,
  index: number,
): { marks: CellMark[]; mistake: boolean; noop: boolean } {
  if (index < 0 || index >= marks.length || marks[index] !== "idle") {
    return { marks, mistake: false, noop: true };
  }
  const shouldKeep = puzzle.keep[index]!;
  const next = marks.slice();
  if (tool === "lock") {
    if (shouldKeep) {
      next[index] = "lock";
      return { marks: next, mistake: false, noop: false };
    }
    next[index] = "erase";
    return { marks: next, mistake: true, noop: false };
  }
  if (shouldKeep) {
    next[index] = "lock";
    return { marks: next, mistake: true, noop: false };
  }
  next[index] = "erase";
  return { marks: next, mistake: false, noop: false };
}

export function lineRemaining(puzzle: Puzzle, marks: CellMark[], kind: "row" | "col", i: number) {
  const n = puzzle.size;
  let s = 0;
  for (let k = 0; k < n; k++) {
    const idx = kind === "row" ? i * n + k : k * n + i;
    if (marks[idx] !== "erase") s += puzzle.values[idx]!;
  }
  return s;
}

export function demoPuzzle(): Puzzle {
  return {
    size: 3,
    values: [1, 4, 2, 7, 3, 5, 6, 8, 1],
    keep: [true, false, true, false, true, false, true, false, true],
    rowSum: [3, 3, 7],
    colSum: [8, 3, 3],
  };
}