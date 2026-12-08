export const CAP = 4;

export type SortDiff = "easy" | "medium" | "hard";
export const SORT_ORDER: SortDiff[] = ["easy", "medium", "hard"];
export const SORT_LEVELS: Record<SortDiff, { colors: number; empties: number; label: string }> = {
  easy: { colors: 5, empties: 2, label: "Easy" },
  medium: { colors: 8, empties: 2, label: "Medium" },
  hard: { colors: 12, empties: 2, label: "Hard" },
};

export const SORT_HUES = [
  "#e25b4a",
  "#e8b84a",
  "#4aa8d8",
  "#5aae6a",
  "#d46ab0",
  "#d4783c",
  "#6b6ad8",
  "#3dbea8",
  "#c9d45a",
  "#8a5a3a",
  "#a8b4c8",
  "#8e4ad0",
];

export type Tube = number[];
export type SortPuzzle = { cap: number; colors: number; tubes: Tube[] };

export function cloneTubes(tubes: Tube[]): Tube[] {
  return tubes.map((t) => t.slice());
}

export function topOf(tube: Tube): number {
  return tube.length ? tube[tube.length - 1]! : 0;
}

export function topRun(tube: Tube): { color: number; n: number } {
  if (!tube.length) return { color: 0, n: 0 };
  const color = tube[tube.length - 1]!;
  let n = 1;
  for (let i = tube.length - 2; i >= 0 && tube[i] === color; i--) n += 1;
  return { color, n };
}

export function isComplete(tube: Tube, cap = CAP) {
  return tube.length === cap && tube.every((c) => c === tube[0]);
}

export function isWon(tubes: Tube[], cap = CAP) {
  return tubes.every((t) => t.length === 0 || isComplete(t, cap));
}

export function canPour(from: Tube, to: Tube, cap = CAP) {
  if (!from.length) return false;
  if (to.length >= cap) return false;
  if (isComplete(from, cap)) return false;
  if (!to.length) return true;
  return topOf(to) === topOf(from);
}

export function pour(tubes: Tube[], src: number, dst: number, cap = CAP): { tubes: Tube[]; moved: number } | null {
  if (src === dst) return null;
  const from = tubes[src];
  const to = tubes[dst];
  if (!from || !to || !canPour(from, to, cap)) return null;
  const { color, n } = topRun(from);
  const space = cap - to.length;
  const moved = Math.min(n, space);
  const next = cloneTubes(tubes);
  next[src] = from.slice(0, from.length - moved);
  next[dst] = [...to, ...Array.from({ length: moved }, () => color)];
  return { tubes: next, moved };
}

export function legalPours(tubes: Tube[], cap = CAP): { src: number; dst: number }[] {
  const out: { src: number; dst: number }[] = [];
  for (let s = 0; s < tubes.length; s++) {
    for (let d = 0; d < tubes.length; d++) {
      if (s === d) continue;
      if (!canPour(tubes[s]!, tubes[d]!, cap)) continue;
      if (isComplete(tubes[s]!, cap)) continue;
      if (!tubes[d]!.length && tubes[s]!.every((c) => c === tubes[s]![0])) continue;
      out.push({ src: s, dst: d });
    }
  }
  if (out.length) return out;
  for (let s = 0; s < tubes.length; s++) {
    for (let d = 0; d < tubes.length; d++) {
      if (s !== d && canPour(tubes[s]!, tubes[d]!, cap)) out.push({ src: s, dst: d });
    }
  }
  return out;
}

export function hintPour(tubes: Tube[], cap = CAP): { src: number; dst: number } | null {
  const moves = legalPours(tubes, cap);
  const complete = moves.find((m) => {
    const next = pour(tubes, m.src, m.dst, cap);
    return next && isComplete(next.tubes[m.dst]!, cap);
  });
  if (complete) return complete;
  const empty = moves.find((m) => tubes[m.src]!.length === topRun(tubes[m.src]!).n);
  return empty ?? moves[0] ?? null;
}

function scramble(solved: Tube[], cap: number, steps: number, rand: () => number): Tube[] {
  let tubes = cloneTubes(solved);
  for (let n = 0; n < steps; n++) {
    const dests: number[] = [];
    for (let i = 0; i < tubes.length; i++) if (tubes[i]!.length) dests.push(i);
    if (!dests.length) break;
    const d = dests[Math.floor(rand() * dests.length)]!;
    const color = topOf(tubes[d]!);
    const run = topRun(tubes[d]!).n;
    const srcs: number[] = [];
    for (let i = 0; i < tubes.length; i++) {
      if (i === d) continue;
      if (tubes[i]!.length >= cap) continue;
      if (tubes[i]!.length && topOf(tubes[i]!) === color) continue;
      srcs.push(i);
    }
    if (!srcs.length) continue;
    const s = srcs[Math.floor(rand() * srcs.length)]!;
    const space = cap - tubes[s]!.length;
    const m = 1 + Math.floor(rand() * Math.min(run, space));
    const from = tubes[d]!;
    tubes[d] = from.slice(0, from.length - m);
    tubes[s] = [...tubes[s]!, ...Array.from({ length: m }, () => color)];
  }
  return tubes;
}

export function dealSort(diff: SortDiff, rand = Math.random): SortPuzzle {
  const { colors, empties } = SORT_LEVELS[diff];
  const solved: Tube[] = [];
  for (let c = 1; c <= colors; c++) solved.push(Array.from({ length: CAP }, () => c));
  for (let i = 0; i < empties; i++) solved.push([]);
  const steps = colors * CAP * (diff === "easy" ? 6 : diff === "medium" ? 10 : 14);
  for (let attempt = 0; attempt < 24; attempt++) {
    const tubes = scramble(solved, CAP, steps + attempt * 3, rand);
    if (!isWon(tubes)) return { cap: CAP, colors, tubes };
  }
  return { cap: CAP, colors, tubes: scramble(solved, CAP, steps + 40, rand) };
}

export function asSortDiff(v: unknown, fallback: SortDiff = "easy"): SortDiff {
  return v === "medium" || v === "hard" ? v : fallback === "medium" || fallback === "hard" ? fallback : "easy";
}
