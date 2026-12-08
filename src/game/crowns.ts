export type CrownsDiff = "easy" | "medium" | "hard";

export const CROWNS_ORDER: CrownsDiff[] = ["easy", "medium", "hard"];

export const CROWNS_SIZES: Record<CrownsDiff, number> = {
  easy: 6,
  medium: 8,
  hard: 9,
};

export const CROWNS_LABELS: Record<CrownsDiff, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

/** 0 empty, 1 blocked (X), 2 crown */
export type Mark = 0 | 1 | 2;

export type CrownsPuzzle = {
  n: number;
  regions: number[];
  solution: number[];
};

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = a[i]!;
    a[i] = a[j]!;
    a[j] = t;
  }
  return a;
}

export function idx(n: number, r: number, c: number) {
  return r * n + c;
}

export function neighbors8(n: number, r: number, c: number): [number, number][] {
  const out: [number, number][] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push([rr, cc]);
    }
  }
  return out;
}

const CARDINAL: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function placeCrowns(n: number, rand: () => number): number[] | null {
  const cols: number[] = Array.from({ length: n }, () => -1);
  const used = Array.from({ length: n }, () => false);
  const order = Array.from({ length: n }, (_, i) => i);

  function rec(r: number): boolean {
    if (r === n) return true;
    for (const c of shuffle(order, rand)) {
      if (used[c]) continue;
      if (r > 0 && Math.abs(cols[r - 1]! - c) < 2) continue;
      cols[r] = c;
      used[c] = true;
      if (rec(r + 1)) return true;
      used[c] = false;
      cols[r] = -1;
    }
    return false;
  }

  return rec(0) ? cols : null;
}

function growRegions(n: number, queens: number[], rand: () => number): number[][] | null {
  const grid: number[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => -1));
  for (let r = 0; r < n; r++) grid[r]![queens[r]!] = r;

  function frontierOf(id: number): [number, number][] {
    const out: [number, number][] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r]![c] !== -1) continue;
        for (const [dr, dc] of CARDINAL) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
          if (grid[rr]![cc] === id) {
            out.push([r, c]);
            break;
          }
        }
      }
    }
    return out;
  }

  for (const id of shuffle(
    Array.from({ length: n }, (_, i) => i),
    rand,
  )) {
    const extra = 1 + Math.floor(rand() * Math.max(1, n - 2));
    for (let k = 0; k < extra; k++) {
      const f = frontierOf(id);
      if (!f.length) break;
      const [r, c] = f[Math.floor(rand() * f.length)]!;
      grid[r]![c] = id;
    }
  }

  let empty = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (grid[r]![c] === -1) empty += 1;
  let guard = n * n * 40;
  while (empty > 0 && guard-- > 0) {
    const picks: { r: number; c: number; ids: number[] }[] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r]![c] !== -1) continue;
        const seen = new Set<number>();
        for (const [dr, dc] of CARDINAL) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
          const id = grid[rr]![cc]!;
          if (id >= 0) seen.add(id);
        }
        if (seen.size) picks.push({ r, c, ids: [...seen] });
      }
    }
    if (!picks.length) return null;
    const pick = picks[Math.floor(rand() * picks.length)]!;
    const id = pick.ids[Math.floor(rand() * pick.ids.length)]!;
    grid[pick.r]![pick.c] = id;
    empty -= 1;
  }
  return empty === 0 ? grid : null;
}

function remapRegions(grid: number[][], n: number, rand: () => number): number[] {
  const map = shuffle(
    Array.from({ length: n }, (_, i) => i),
    rand,
  );
  const out = Array.from({ length: n * n }, () => 0);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      out[idx(n, r, c)] = map[grid[r]![c]!]!;
    }
  }
  return out;
}

function regionCells(regions: number[], n: number): number[][] {
  const cells: number[][] = Array.from({ length: n }, () => []);
  for (let i = 0; i < regions.length; i++) cells[regions[i]!]!.push(i);
  return cells;
}

export function countSolutions(regions: number[], n: number, limit = 2): number {
  const cells = regionCells(regions, n);
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => cells[a]!.length - cells[b]!.length);
  const rowUsed = Array.from({ length: n }, () => false);
  const colUsed = Array.from({ length: n }, () => false);
  const occ = Array.from({ length: n * n }, () => false);
  let found = 0;

  function adjOk(i: number): boolean {
    const r = Math.floor(i / n);
    const c = i % n;
    for (const [rr, cc] of neighbors8(n, r, c)) {
      if (occ[idx(n, rr, cc)]) return false;
    }
    return true;
  }

  function rec(k: number) {
    if (found >= limit) return;
    if (k === n) {
      found += 1;
      return;
    }
    for (const i of cells[order[k]!]!) {
      const r = Math.floor(i / n);
      const c = i % n;
      if (rowUsed[r] || colUsed[c] || !adjOk(i)) continue;
      rowUsed[r] = colUsed[c] = occ[i] = true;
      rec(k + 1);
      rowUsed[r] = colUsed[c] = occ[i] = false;
      if (found >= limit) return;
    }
  }

  rec(0);
  return found;
}

function collectSolutions(regions: number[], n: number, limit = 2): number[][] {
  const cells = regionCells(regions, n);
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => cells[a]!.length - cells[b]!.length);
  const rowUsed = Array.from({ length: n }, () => false);
  const colUsed = Array.from({ length: n }, () => false);
  const occ = Array.from({ length: n * n }, () => false);
  const cols: number[] = Array.from({ length: n }, () => -1);
  const found: number[][] = [];

  function adjOk(i: number): boolean {
    const r = Math.floor(i / n);
    const c = i % n;
    for (const [rr, cc] of neighbors8(n, r, c)) {
      if (occ[idx(n, rr, cc)]) return false;
    }
    return true;
  }

  function rec(k: number) {
    if (found.length >= limit) return;
    if (k === n) {
      found.push(cols.slice());
      return;
    }
    for (const i of cells[order[k]!]!) {
      const r = Math.floor(i / n);
      const c = i % n;
      if (rowUsed[r] || colUsed[c] || !adjOk(i)) continue;
      rowUsed[r] = colUsed[c] = occ[i] = true;
      cols[r] = c;
      rec(k + 1);
      rowUsed[r] = colUsed[c] = occ[i] = false;
      cols[r] = -1;
      if (found.length >= limit) return;
    }
  }

  rec(0);
  return found;
}

function firstSolution(regions: number[], n: number): number[] | null {
  return collectSolutions(regions, n, 1)[0] ?? null;
}

function repairUnique(regions: number[], n: number, planted: number[], rand: () => number): number[] | null {
  const regs = regions.slice();
  const plantedCells = new Set(planted.map((c, r) => idx(n, r, c)));
  for (let step = 0; step < 40; step++) {
    const sols = collectSolutions(regs, n, 2);
    if (sols.length === 1) return regs;
    if (sols.length === 0) return null;
    const alt = sols.find((s) => s.some((c, r) => c !== planted[r])) ?? sols[1]!;
    const movers: number[] = [];
    for (let r = 0; r < n; r++) {
      if (alt[r] === planted[r]) continue;
      movers.push(idx(n, r, alt[r]!));
    }
    let moved = false;
    for (const i of shuffle(movers, rand)) {
      if (plantedCells.has(i)) continue;
      const r = Math.floor(i / n);
      const c = i % n;
      const ids: number[] = [];
      for (const [dr, dc] of CARDINAL) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        const id = regs[idx(n, rr, cc)]!;
        if (id !== regs[i]) ids.push(id);
      }
      if (!ids.length) continue;
      const old = regs[i]!;
      const nextId = ids[Math.floor(rand() * ids.length)]!;
      regs[i] = nextId;
      if (regionsConnected(regs, n)) {
        moved = true;
        break;
      }
      regs[i] = old;
    }
    if (!moved) return null;
  }
  return collectSolutions(regs, n, 2).length === 1 ? regs : null;
}

export function emptyMarks(n: number): Mark[] {
  return Array.from({ length: n * n }, () => 0);
}

function cloneMarks(marks: Mark[]): Mark[] {
  return marks.slice();
}

export function applyAutoClear(n: number, regions: number[], marks: Mark[], at: number): Mark[] {
  const next = cloneMarks(marks);
  const r = Math.floor(at / n);
  const c = at % n;
  const rid = regions[at]!;
  for (let k = 0; k < n; k++) {
    const rowi = idx(n, r, k);
    const coli = idx(n, k, c);
    if (rowi !== at && next[rowi] !== 2) next[rowi] = 1;
    if (coli !== at && next[coli] !== 2) next[coli] = 1;
  }
  for (let i = 0; i < n * n; i++) {
    if (i !== at && regions[i] === rid && next[i] !== 2) next[i] = 1;
  }
  for (const [rr, cc] of neighbors8(n, r, c)) {
    const i = idx(n, rr, cc);
    if (next[i] !== 2) next[i] = 1;
  }
  return next;
}

export function markXs(marks: Mark[], cells: number[]): Mark[] {
  const next = cloneMarks(marks);
  let changed = false;
  for (const i of cells) {
    if (i < 0 || i >= next.length) continue;
    if (next[i] === 0) {
      next[i] = 1;
      changed = true;
    }
  }
  return changed ? next : marks;
}

export function cycleCell(_n: number, _regions: number[], marks: Mark[], i: number, _autoClear: boolean): Mark[] {
  const next = cloneMarks(marks);
  next[i] = marks[i] === 0 ? 1 : 0;
  return next;
}

export function setCrownAt(n: number, regions: number[], marks: Mark[], i: number, autoClear: boolean): Mark[] {
  if (marks[i] === 2) {
    const next = cloneMarks(marks);
    next[i] = 0;
    return next;
  }
  const next = cloneMarks(marks);
  next[i] = 2;
  return autoClear ? applyAutoClear(n, regions, next, i) : next;
}

type GroupCands = { cells: number[]; hasCrown: boolean };

function groupState(n: number, regions: number[], marks: Mark[]) {
  const rows: GroupCands[] = Array.from({ length: n }, () => ({ cells: [], hasCrown: false }));
  const cols: GroupCands[] = Array.from({ length: n }, () => ({ cells: [], hasCrown: false }));
  const regs: GroupCands[] = Array.from({ length: n }, () => ({ cells: [], hasCrown: false }));
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n);
    const c = i % n;
    const g = regions[i]!;
    if (marks[i] === 2) {
      rows[r]!.hasCrown = true;
      cols[c]!.hasCrown = true;
      regs[g]!.hasCrown = true;
    }
  }
  for (let i = 0; i < n * n; i++) {
    if (marks[i] !== 0) continue;
    const r = Math.floor(i / n);
    const c = i % n;
    const g = regions[i]!;
    if (rows[r]!.hasCrown || cols[c]!.hasCrown || regs[g]!.hasCrown) continue;
    let touch = false;
    for (const [rr, cc] of neighbors8(n, r, c)) {
      if (marks[idx(n, rr, cc)] === 2) {
        touch = true;
        break;
      }
    }
    if (touch) continue;
    rows[r]!.cells.push(i);
    cols[c]!.cells.push(i);
    regs[g]!.cells.push(i);
  }
  return { rows, cols, regs };
}

/** Human-style deduction. Returns a new marks array and whether it fully solved. */
export function deduce(n: number, regions: number[], start: Mark[]): { marks: Mark[]; complete: boolean; invalid: boolean; steps: number } {
  let marks = cloneMarks(start);
  let steps = 0;
  let guard = n * n * 8;
  while (guard-- > 0) {
    const { rows, cols, regs } = groupState(n, regions, marks);
    const groups = [...rows, ...cols, ...regs];
    if (groups.some((g) => !g.hasCrown && g.cells.length === 0)) {
      return { marks, complete: false, invalid: true, steps };
    }
    let changed = false;

    const place = (i: number) => {
      if (marks[i] === 2) return;
      marks = applyAutoClear(n, regions, (() => {
        const m = cloneMarks(marks);
        m[i] = 2;
        return m;
      })(), i);
      steps += 1;
      changed = true;
    };
    const block = (i: number) => {
      if (marks[i] !== 0) return;
      marks[i] = 1;
      steps += 1;
      changed = true;
    };

    for (const g of groups) {
      if (!g.hasCrown && g.cells.length === 1) place(g.cells[0]!);
      if (changed) break;
    }
    if (changed) continue;

    for (let rid = 0; rid < n; rid++) {
      const g = regs[rid]!;
      if (g.hasCrown || g.cells.length === 0) continue;
      const rs = new Set(g.cells.map((i) => Math.floor(i / n)));
      const cs = new Set(g.cells.map((i) => i % n));
      if (rs.size === 1) {
        const r = [...rs][0]!;
        for (let c = 0; c < n; c++) {
          const i = idx(n, r, c);
          if (regions[i] !== rid) block(i);
        }
      }
      if (cs.size === 1) {
        const c = [...cs][0]!;
        for (let r = 0; r < n; r++) {
          const i = idx(n, r, c);
          if (regions[i] !== rid) block(i);
        }
      }
    }
    if (changed) continue;

    for (let r = 0; r < n; r++) {
      const g = rows[r]!;
      if (g.hasCrown || g.cells.length === 0) continue;
      const ids = new Set(g.cells.map((i) => regions[i]!));
      if (ids.size === 1) {
        const rid = [...ids][0]!;
        for (let i = 0; i < n * n; i++) {
          if (regions[i] === rid && Math.floor(i / n) !== r) block(i);
        }
      }
    }
    for (let c = 0; c < n; c++) {
      const g = cols[c]!;
      if (g.hasCrown || g.cells.length === 0) continue;
      const ids = new Set(g.cells.map((i) => regions[i]!));
      if (ids.size === 1) {
        const rid = [...ids][0]!;
        for (let i = 0; i < n * n; i++) {
          if (regions[i] === rid && i % n !== c) block(i);
        }
      }
    }
    if (changed) continue;

    const placed = marks.filter((m) => m === 2).length;
    if (placed === n) return { marks, complete: true, invalid: false, steps };
    break;
  }
  const placed = marks.filter((m) => m === 2).length;
  return { marks, complete: placed === n, invalid: false, steps };
}

export function isWon(n: number, regions: number[], marks: Mark[]): boolean {
  const rows = Array.from({ length: n }, () => 0);
  const cols = Array.from({ length: n }, () => 0);
  const regs = Array.from({ length: n }, () => 0);
  const spots: [number, number][] = [];
  for (let i = 0; i < n * n; i++) {
    if (marks[i] !== 2) continue;
    const r = Math.floor(i / n);
    const c = i % n;
    rows[r] += 1;
    cols[c] += 1;
    regs[regions[i]!] += 1;
    spots.push([r, c]);
  }
  if (spots.length !== n) return false;
  if (rows.some((v) => v !== 1) || cols.some((v) => v !== 1) || regs.some((v) => v !== 1)) return false;
  for (let a = 0; a < spots.length; a++) {
    for (let b = a + 1; b < spots.length; b++) {
      if (Math.abs(spots[a]![0] - spots[b]![0]) <= 1 && Math.abs(spots[a]![1] - spots[b]![1]) <= 1) return false;
    }
  }
  return true;
}

export function conflictCells(n: number, regions: number[], marks: Mark[]): Set<number> {
  const bad = new Set<number>();
  const byRow: number[][] = Array.from({ length: n }, () => []);
  const byCol: number[][] = Array.from({ length: n }, () => []);
  const byReg: number[][] = Array.from({ length: n }, () => []);
  const spots: { i: number; r: number; c: number }[] = [];
  for (let i = 0; i < n * n; i++) {
    if (marks[i] !== 2) continue;
    const r = Math.floor(i / n);
    const c = i % n;
    byRow[r]!.push(i);
    byCol[c]!.push(i);
    byReg[regions[i]!]!.push(i);
    spots.push({ i, r, c });
  }
  for (const list of [...byRow, ...byCol, ...byReg]) {
    if (list.length > 1) for (const i of list) bad.add(i);
  }
  for (let a = 0; a < spots.length; a++) {
    for (let b = a + 1; b < spots.length; b++) {
      if (Math.abs(spots[a]!.r - spots[b]!.r) <= 1 && Math.abs(spots[a]!.c - spots[b]!.c) <= 1) {
        bad.add(spots[a]!.i);
        bad.add(spots[b]!.i);
      }
    }
  }
  return bad;
}

export function hintMove(n: number, regions: number[], marks: Mark[]): { i: number; mark: Mark } | null {
  const d = deduce(n, regions, marks);
  if (d.invalid) return null;
  for (let i = 0; i < n * n; i++) {
    if (marks[i] === d.marks[i]) continue;
    if (d.marks[i] === 2) return { i, mark: 2 };
  }
  for (let i = 0; i < n * n; i++) {
    if (marks[i] === 0 && d.marks[i] === 1) return { i, mark: 1 };
  }
  return null;
}

function regionsConnected(regions: number[], n: number): boolean {
  const cells = regionCells(regions, n);
  for (let id = 0; id < n; id++) {
    const list = cells[id]!;
    if (!list.length) return false;
    const seen = new Set<number>([list[0]!]);
    const stack = [list[0]!];
    const member = new Set(list);
    while (stack.length) {
      const i = stack.pop()!;
      const r = Math.floor(i / n);
      const c = i % n;
      for (const [dr, dc] of CARDINAL) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        const j = idx(n, rr, cc);
        if (!member.has(j) || seen.has(j)) continue;
        seen.add(j);
        stack.push(j);
      }
    }
    if (seen.size !== list.length) return false;
  }
  return true;
}

export function generatePuzzle(diff: CrownsDiff, rand: () => number = Math.random): CrownsPuzzle {
  const n = CROWNS_SIZES[diff];
  const preferDeduce = diff !== "hard";
  const minSteps = diff === "easy" ? 4 : diff === "medium" ? 6 : 0;
  let fallback: CrownsPuzzle | null = null;
  for (let attempt = 0; attempt < 250; attempt++) {
    const queens = placeCrowns(n, rand);
    if (!queens) continue;
    const grown = growRegions(n, queens, rand);
    if (!grown) continue;
    let regions = remapRegions(grown, n, rand);
    if (!regionsConnected(regions, n)) continue;
    if (countSolutions(regions, n, 2) !== 1) {
      const fixed = repairUnique(regions, n, queens, rand);
      if (!fixed) continue;
      regions = fixed;
    }
    const solution = firstSolution(regions, n);
    if (!solution) continue;
    const puzzle = { n, regions, solution };
    if (preferDeduce) {
      const d = deduce(n, regions, emptyMarks(n));
      if (d.complete && d.steps >= minSteps) return puzzle;
      fallback ??= puzzle;
      continue;
    }
    return puzzle;
  }
  if (fallback) return fallback;
  if (rand !== Math.random) return generatePuzzle(diff, Math.random);
  throw new Error("crowns: could not generate a puzzle");
}

export function formatCrownsTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function crownCount(marks: Mark[]): number {
  let n = 0;
  for (const m of marks) if (m === 2) n += 1;
  return n;
}
