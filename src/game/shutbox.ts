export type BoxSize = 9 | 12;
export const TILES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function tilesFor(size: BoxSize): number[] {
  return Array.from({ length: size }, (_, i) => i + 1);
}

export function newOpen(size: BoxSize = 9): boolean[] {
  const open = Array.from({ length: size + 1 }, () => true);
  open[0] = false;
  return open;
}

export function remainingSum(open: boolean[]) {
  let s = 0;
  for (let n = 1; n < open.length; n++) if (open[n]) s += n;
  return s;
}

export function highShut(open: boolean[]) {
  return !open[7] && !open[8] && !open[9];
}

export function dieCount(open: boolean[], size: BoxSize = 9) {
  if (size === 12) return 2;
  return highShut(open) ? 1 : 2;
}

export function rollDice(n: number, rand = Math.random) {
  return Array.from({ length: n }, () => 1 + Math.floor(rand() * 6));
}

export function diceTotal(dice: number[]) {
  return dice.reduce((a, b) => a + b, 0);
}

export function combinations(open: boolean[], total: number): number[][] {
  const nums: number[] = [];
  for (let n = 1; n < open.length; n++) if (open[n]) nums.push(n);
  const out: number[][] = [];
  const acc: number[] = [];
  const rec = (i: number, left: number) => {
    if (left === 0) {
      out.push(acc.slice());
      return;
    }
    for (let j = i; j < nums.length; j++) {
      const n = nums[j]!;
      if (n > left) continue;
      acc.push(n);
      rec(j + 1, left - n);
      acc.pop();
    }
  };
  rec(0, total);
  return out;
}

export function hasMove(open: boolean[], total: number) {
  return combinations(open, total).length > 0;
}

export function shutTiles(open: boolean[], tiles: number[]): boolean[] | null {
  const next = open.slice();
  let sum = 0;
  for (const n of tiles) {
    if (n < 1 || n >= next.length || !next[n]) return null;
    next[n] = false;
    sum += n;
  }
  return sum > 0 ? next : null;
}

export function selectionOk(open: boolean[], selected: number[], total: number) {
  if (!selected.length) return false;
  const uniq = new Set(selected);
  if (uniq.size !== selected.length) return false;
  let sum = 0;
  for (const n of selected) {
    if (!open[n]) return false;
    sum += n;
  }
  return sum === total;
}
