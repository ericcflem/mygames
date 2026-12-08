export const N = 10;
export const CELLS = N * N;

export const FLEET = [
  { id: "carrier", name: "Carrier", len: 5 },
  { id: "battleship", name: "Battleship", len: 4 },
  { id: "cruiser", name: "Cruiser", len: 3 },
  { id: "submarine", name: "Submarine", len: 3 },
  { id: "destroyer", name: "Destroyer", len: 2 },
] as const;

export type ShipId = (typeof FLEET)[number]["id"];
export type Dir = "E" | "S";
export type Mark = 0 | 1 | 2;
export type FleetDiff = "easy" | "normal" | "sharp";

export const DIFFS: FleetDiff[] = ["easy", "normal", "sharp"];
export const DIFF_LABEL: Record<FleetDiff, string> = {
  easy: "Easy",
  normal: "Normal",
  sharp: "Sharp",
};

export type PlacedShip = {
  id: ShipId;
  name: string;
  len: number;
  cells: number[];
  sunk: boolean;
};

export type Sea = {
  marks: Mark[];
  ships: PlacedShip[];
};

export function emptySea(): Sea {
  return { marks: Array.from({ length: CELLS }, () => 0), ships: [] };
}

export function rc(i: number) {
  return { r: Math.floor(i / N), c: i % N };
}

export function at(r: number, c: number) {
  return r * N + c;
}

export function inGrid(r: number, c: number) {
  return r >= 0 && r < N && c >= 0 && c < N;
}

export function specOf(id: ShipId) {
  return FLEET.find((s) => s.id === id)!;
}

export function cellsFor(start: number, dir: Dir, len: number): number[] | null {
  const { r, c } = rc(start);
  const out: number[] = [];
  for (let k = 0; k < len; k++) {
    const rr = dir === "S" ? r + k : r;
    const cc = dir === "E" ? c + k : c;
    if (!inGrid(rr, cc)) return null;
    out.push(at(rr, cc));
  }
  return out;
}

function occupied(sea: Sea) {
  const set = new Set<number>();
  for (const ship of sea.ships) for (const i of ship.cells) set.add(i);
  return set;
}

function touches(cells: number[], used: Set<number>) {
  for (const i of cells) {
    const { r, c } = rc(i);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const j = at(r + dr, c + dc);
        if (inGrid(r + dr, c + dc) && used.has(j) && !cells.includes(j)) return true;
      }
    }
  }
  return false;
}

export function canPlace(sea: Sea, cells: number[], spread: boolean) {
  const used = occupied(sea);
  if (cells.some((i) => used.has(i))) return false;
  if (spread && touches(cells, used)) return false;
  return true;
}

export function placeShip(sea: Sea, id: ShipId, start: number, dir: Dir, spread = false): Sea | null {
  if (sea.ships.some((s) => s.id === id)) return null;
  const spec = specOf(id);
  const cells = cellsFor(start, dir, spec.len);
  if (!cells || !canPlace(sea, cells, spread)) return null;
  return {
    marks: sea.marks.slice(),
    ships: [...sea.ships, { id, name: spec.name, len: spec.len, cells, sunk: false }],
  };
}

export function liftShip(sea: Sea, id: ShipId): Sea {
  return { marks: sea.marks.slice(), ships: sea.ships.filter((s) => s.id !== id) };
}

export function randomFleet(rand = Math.random, spread = true): Sea {
  for (let attempt = 0; attempt < 80; attempt++) {
    let sea = emptySea();
    const order = FLEET.slice().sort(() => rand() - 0.5);
    let ok = true;
    for (const spec of order) {
      const tries: { start: number; dir: Dir }[] = [];
      for (let i = 0; i < CELLS; i++) {
        tries.push({ start: i, dir: "E" });
        tries.push({ start: i, dir: "S" });
      }
      for (let i = tries.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [tries[i], tries[j]] = [tries[j]!, tries[i]!];
      }
      let placed = false;
      for (const t of tries) {
        const next = placeShip(sea, spec.id, t.start, t.dir, spread);
        if (next) {
          sea = next;
          placed = true;
          break;
        }
      }
      if (!placed) {
        ok = false;
        break;
      }
    }
    if (ok) return sea;
  }
  return randomFleet(rand, false);
}

export type Shot = {
  sea: Sea;
  hit: boolean;
  sunk: PlacedShip | null;
  already: boolean;
};

export function fire(sea: Sea, idx: number): Shot {
  if (idx < 0 || idx >= CELLS) return { sea, hit: false, sunk: null, already: true };
  if (sea.marks[idx] !== 0) return { sea, hit: false, sunk: null, already: true };
  const marks = sea.marks.slice();
  const ship = sea.ships.find((s) => s.cells.includes(idx));
  if (!ship) {
    marks[idx] = 1;
    return { sea: { marks, ships: sea.ships }, hit: false, sunk: null, already: false };
  }
  marks[idx] = 2;
  const sunk = ship.cells.every((c) => c === idx || marks[c] === 2);
  const ships = sea.ships.map((s) => (s.id === ship.id ? { ...s, sunk } : s));
  return { sea: { marks, ships }, hit: true, sunk: sunk ? ships.find((s) => s.id === ship.id)! : null, already: false };
}

export function allSunk(sea: Sea) {
  return sea.ships.length === FLEET.length && sea.ships.every((s) => s.sunk);
}

export function remainingLens(sea: Sea) {
  return sea.ships.filter((s) => !s.sunk).map((s) => s.len);
}

const STEP = [
  { d: -1, row: true },
  { d: 1, row: true },
  { d: -N, row: false },
  { d: N, row: false },
];

function sameRow(a: number, b: number) {
  return Math.floor(a / N) === Math.floor(b / N);
}

function neighbors(idx: number, marks: Mark[]) {
  const out: number[] = [];
  for (const s of STEP) {
    const j = idx + s.d;
    if (j < 0 || j >= CELLS) continue;
    if (s.row && !sameRow(idx, j)) continue;
    if (marks[j] === 0) out.push(j);
  }
  return out;
}

function runThrough(idx: number, marks: Mark[], row: boolean) {
  let n = 1;
  for (const sign of [-1, 1]) {
    let j = idx;
    while (true) {
      const next = j + sign * (row ? 1 : N);
      if (next < 0 || next >= CELLS) break;
      if (row && !sameRow(j, next)) break;
      if (marks[next] === 1) break;
      n += 1;
      j = next;
    }
  }
  return n;
}

function pick(cells: number[], score: (i: number) => number, rand: () => number) {
  if (!cells.length) return -1;
  let best = -Infinity;
  const bag: number[] = [];
  for (const i of cells) {
    const s = score(i);
    if (s > best) {
      best = s;
      bag.length = 0;
      bag.push(i);
    } else if (s === best) bag.push(i);
  }
  return bag[Math.floor(rand() * bag.length)] ?? cells[0]!;
}

function lineEnds(pending: number[], marks: Mark[]) {
  if (pending.length < 2) return [];
  const row = pending.every((i) => Math.floor(i / N) === Math.floor(pending[0]! / N));
  const col = pending.every((i) => i % N === pending[0]! % N);
  if (!row && !col) return [];
  const sorted = pending.slice().sort((a, b) => a - b);
  const step = row ? 1 : N;
  const ends: number[] = [];
  const lo = sorted[0]! - step;
  const hi = sorted[sorted.length - 1]! + step;
  const ok = (a: number, b: number) => (row ? sameRow(a, b) : true);
  if (lo >= 0 && lo < CELLS && ok(lo, sorted[0]!) && marks[lo] === 0) ends.push(lo);
  if (hi >= 0 && hi < CELLS && ok(hi, sorted[sorted.length - 1]!) && marks[hi] === 0) ends.push(hi);
  return ends;
}

export function cpuShot(marks: Mark[], pending: number[], remain: number[], diff: FleetDiff, rand = Math.random): number {
  const minLen = remain.length ? Math.min(...remain) : 2;
  const open = marks.map((m, i) => (m === 0 ? i : -1)).filter((i) => i >= 0);

  const hunt = () => {
    let pool = open.slice();
    if (diff !== "easy") {
      const parity = pool.filter((i) => {
        const { r, c } = rc(i);
        return (r + c) % 2 === 0;
      });
      const fitted = (diff === "sharp" ? parity : pool).filter((i) => runThrough(i, marks, true) >= minLen || runThrough(i, marks, false) >= minLen);
      if (diff === "sharp" && fitted.length) pool = fitted;
      else if (diff === "normal" && rand() < 0.7 && parity.length) pool = parity;
      else if (fitted.length) pool = fitted;
    }
    return pick(pool, (i) => {
      const { r, c } = rc(i);
      const center = Math.min(r, N - 1 - r) + Math.min(c, N - 1 - c);
      return diff === "easy" ? 0 : center;
    }, rand);
  };

  if (pending.length) {
    if (diff === "easy" && rand() < 0.22) return hunt();
    const ends = lineEnds(pending, marks);
    if (ends.length) return ends[Math.floor(rand() * ends.length)]!;
    const around = [...new Set(pending.flatMap((i) => neighbors(i, marks)))];
    if (around.length) {
      return pick(around, (i) => {
        const { r, c } = rc(i);
        return diff === "sharp" ? Math.min(r, N - 1 - r) + Math.min(c, N - 1 - c) : 0;
      }, rand);
    }
  }
  return hunt();
}

export function asFleetDiff(v: unknown, fallback: FleetDiff = "normal"): FleetDiff {
  return v === "easy" || v === "normal" || v === "sharp" ? v : fallback;
}
