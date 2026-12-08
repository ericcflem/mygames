export const LOCK_SIZE = 6;
export const EXIT_ROW = 2;

export const LOCK_DIFFS = ["easy", "medium", "hard"] as const;
export type LockDiff = (typeof LOCK_DIFFS)[number];
export const LOCK_LABEL: Record<LockDiff, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
const BAND: Record<LockDiff, [number, number]> = {
  easy: [3, 8],
  medium: [9, 16],
  hard: [17, 40],
};

export type Car = {
  id: number;
  r: number;
  c: number;
  len: 2 | 3;
  dir: "h" | "v";
};

export type LockPuzzle = {
  cars: Car[];
  par: number;
  diff: LockDiff;
};

export function cloneCars(cars: Car[]): Car[] {
  return cars.map((car) => ({ ...car }));
}

export function cellsOf(car: Car) {
  const out: { r: number; c: number }[] = [];
  for (let i = 0; i < car.len; i++) {
    out.push(car.dir === "h" ? { r: car.r, c: car.c + i } : { r: car.r + i, c: car.c });
  }
  return out;
}

export function heroOf(cars: Car[]) {
  return cars[0]!;
}

export function isWon(cars: Car[]) {
  const h = heroOf(cars);
  return h.dir === "h" && h.r === EXIT_ROW && h.c >= LOCK_SIZE - h.len;
}

function occupancy(cars: Car[], skip = -1) {
  const g = Array.from({ length: LOCK_SIZE }, () => Array.from({ length: LOCK_SIZE }, () => -1));
  for (const car of cars) {
    if (car.id === skip) continue;
    for (const p of cellsOf(car)) {
      if (p.r < 0 || p.c < 0 || p.r >= LOCK_SIZE || p.c >= LOCK_SIZE) continue;
      g[p.r]![p.c] = car.id;
    }
  }
  return g;
}

export function slideRange(cars: Car[], id: number) {
  const car = cars.find((c) => c.id === id);
  if (!car) return { min: 0, max: 0 };
  const occ = occupancy(cars, id);
  if (car.dir === "h") {
    let min = car.c;
    while (min > 0 && occ[car.r]![min - 1] === -1) min -= 1;
    let max = car.c;
    while (max + car.len < LOCK_SIZE && occ[car.r]![max + car.len] === -1) max += 1;
    return { min, max };
  }
  let min = car.r;
  while (min > 0 && occ[min - 1]![car.c] === -1) min -= 1;
  let max = car.r;
  while (max + car.len < LOCK_SIZE && occ[max + car.len]![car.c] === -1) max += 1;
  return { min, max };
}

export function moveCar(cars: Car[], id: number, pos: number): Car[] | null {
  const car = cars.find((c) => c.id === id);
  if (!car) return null;
  const { min, max } = slideRange(cars, id);
  const next = Math.max(min, Math.min(max, pos));
  if (next === (car.dir === "h" ? car.c : car.r)) return cars;
  return cars.map((c) => {
    if (c.id !== id) return c;
    return c.dir === "h" ? { ...c, c: next } : { ...c, r: next };
  });
}

function encode(cars: Car[]) {
  return cars.map((c) => (c.dir === "h" ? c.c : c.r)).join("");
}

export function minMoves(start: Car[], cap = 80_000): number | null {
  if (isWon(start)) return 0;
  const seen = new Set<string>([encode(start)]);
  const q: { cars: Car[]; d: number }[] = [{ cars: start, d: 0 }];
  let head = 0;
  while (head < q.length) {
    if (seen.size > cap) return null;
    const cur = q[head++]!;
    for (const car of cur.cars) {
      const { min, max } = slideRange(cur.cars, car.id);
      const here = car.dir === "h" ? car.c : car.r;
      for (let pos = min; pos <= max; pos++) {
        if (pos === here) continue;
        const next = moveCar(cur.cars, car.id, pos);
        if (!next) continue;
        const k = encode(next);
        if (seen.has(k)) continue;
        if (isWon(next)) return cur.d + 1;
        seen.add(k);
        q.push({ cars: next, d: cur.d + 1 });
      }
    }
  }
  return null;
}

export function hintMove(cars: Car[]): { id: number; pos: number } | null {
  if (isWon(cars)) return null;
  const seen = new Set<string>([encode(cars)]);
  const q: { cars: Car[]; d: number; first: { id: number; pos: number } | null }[] = [
    { cars, d: 0, first: null },
  ];
  let head = 0;
  while (head < q.length && seen.size < 80_000) {
    const cur = q[head++]!;
    for (const car of cur.cars) {
      const { min, max } = slideRange(cur.cars, car.id);
      const here = car.dir === "h" ? car.c : car.r;
      for (let pos = min; pos <= max; pos++) {
        if (pos === here) continue;
        const next = moveCar(cur.cars, car.id, pos);
        if (!next) continue;
        const k = encode(next);
        if (seen.has(k)) continue;
        const first = cur.first ?? { id: car.id, pos };
        if (isWon(next)) return first;
        seen.add(k);
        q.push({ cars: next, d: cur.d + 1, first });
      }
    }
  }
  return null;
}

function fits(cars: Car[], car: Car) {
  if (car.dir === "h") {
    if (car.c < 0 || car.r < 0 || car.r >= LOCK_SIZE || car.c + car.len > LOCK_SIZE) return false;
  } else if (car.r < 0 || car.c < 0 || car.c >= LOCK_SIZE || car.r + car.len > LOCK_SIZE) return false;
  const occ = occupancy(cars);
  return cellsOf(car).every((p) => occ[p.r]![p.c] === -1);
}

function placeSolved(count: number, rand: () => number): Car[] | null {
  const cars: Car[] = [{ id: 0, r: EXIT_ROW, c: LOCK_SIZE - 2, len: 2, dir: "h" }];
  let tries = 0;
  while (cars.length < count && tries < 400) {
    tries += 1;
    const dir: "h" | "v" = rand() < 0.48 ? "h" : "v";
    const len: 2 | 3 = rand() < 0.72 ? 2 : 3;
    const r = Math.floor(rand() * (dir === "h" ? LOCK_SIZE : LOCK_SIZE - len + 1));
    const c = Math.floor(rand() * (dir === "v" ? LOCK_SIZE : LOCK_SIZE - len + 1));
    if (dir === "h" && r === EXIT_ROW) continue;
    const car: Car = { id: cars.length, r, c, len, dir };
    if (fits(cars, car)) cars.push(car);
  }
  return cars.length >= Math.min(count, 7) ? cars : null;
}

function scramble(cars: Car[], steps: number, rand: () => number) {
  let cur = cloneCars(cars);
  for (let i = 0; i < steps; i++) {
    const id = Math.floor(rand() * cur.length);
    const { min, max } = slideRange(cur, id);
    if (min === max) continue;
    const here = cur[id]!.dir === "h" ? cur[id]!.c : cur[id]!.r;
    let pos = here;
    for (let t = 0; t < 8 && pos === here; t++) {
      pos = min + Math.floor(rand() * (max - min + 1));
    }
    const next = moveCar(cur, id, pos);
    if (next) cur = next;
  }
  return cur;
}

export function dealLock(diff: LockDiff, rand = Math.random): LockPuzzle {
  const [lo, hi] = BAND[diff];
  const count =
    diff === "easy" ? 8 + Math.floor(rand() * 3) : diff === "medium" ? 10 + Math.floor(rand() * 3) : 12 + Math.floor(rand() * 3);
  const depth =
    diff === "easy" ? 18 + Math.floor(rand() * 16) : diff === "medium" ? 40 + Math.floor(rand() * 30) : 80 + Math.floor(rand() * 50);
  let fallback: LockPuzzle | null = null;
  for (let i = 0; i < 90; i++) {
    const packed = placeSolved(count, rand);
    if (!packed) continue;
    const cars = scramble(packed, depth, rand);
    if (isWon(cars)) continue;
    const par = minMoves(cars);
    if (par == null || par < 2) continue;
    const puzzle = { cars, par, diff };
    if (par >= lo && par <= hi) return puzzle;
    if (!fallback || Math.abs(par - (lo + hi) / 2) < Math.abs(fallback.par - (lo + hi) / 2)) fallback = puzzle;
  }
  if (fallback) return fallback;
  const packed = placeSolved(8, rand) ?? [{ id: 0, r: EXIT_ROW, c: 1, len: 2, dir: "h" as const }];
  const cars = isWon(packed) ? scramble(packed, 24, rand) : packed;
  return { cars, par: minMoves(cars) ?? 1, diff };
}
