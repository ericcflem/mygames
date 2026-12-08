import { shuffle } from "./board";
import {
  butterflySlots,
  castleSlots,
  fishSlots,
  fortressSlots,
  mountainSlots,
  pyramidSlots,
  stacksSlots,
  stacksPortraitSlot,
  wellSlots,
} from "./shanghai-layouts";
import { shanghaiBag, tilesMatch } from "./tiles";

export type ShanSlot = { x: number; y: number; z: number };

export type ShanTile = ShanSlot & {
  id: number;
  kind: number;
  gone: boolean;
};

export type ShanLayoutId =
  | "turtle"
  | "pyramid"
  | "fortress"
  | "castle"
  | "fish"
  | "butterfly"
  | "mountain"
  | "well"
  | "stacks"
  | "dragon";

export type ShanLayout = {
  id: ShanLayoutId;
  name: string;
  hint: string;
  slots: ShanSlot[];
};

function row(z: number, y: number, left: number, right: number): ShanSlot[] {
  const out: ShanSlot[] = [];
  for (let x = left; x <= right; x++) out.push({ x, y, z });
  return out;
}

function block(z: number, left: number, right: number, top: number, bottom: number): ShanSlot[] {
  const out: ShanSlot[] = [];
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) out.push({ x, y, z });
  }
  return out;
}

function at(z: number, x: number, y: number): ShanSlot {
  return { x, y, z };
}

/** The Shanghai / Mahjong Titans Turtle: 144 tiles, five layers, head and tail. */
export function turtleSlots(): ShanSlot[] {
  return [
    ...row(0, 0, 1, 12),
    ...row(0, 1, 3, 10),
    ...row(0, 2, 2, 11),
    ...row(0, 3, 1, 12),
    ...row(0, 4, 1, 12),
    ...row(0, 5, 2, 11),
    ...row(0, 6, 3, 10),
    ...row(0, 7, 1, 12),
    at(0, 0, 3.5),
    ...row(0, 3.5, 13, 14),
    ...block(1, 4, 9, 1, 6),
    ...block(2, 5, 8, 2, 5),
    ...block(3, 6, 7, 3, 4),
    at(4, 6.5, 3.5),
  ];
}

/** Long body with a raised spine — the Mahjong Titans dragon. */
export function dragonSlots(): ShanSlot[] {
  return [
    ...block(0, 1, 12, 1, 6),
    at(0, 0, 3.5),
    at(0, 13, 2),
    at(0, 13, 3),
    at(0, 13, 4),
    at(0, 13, 5),
    at(0, 14, 3.5),
    ...block(1, 2, 11, 2, 5),
    ...block(2, 4, 9, 2, 5),
    at(3, 6.5, 3.5),
    at(3, 7.5, 3.5),
  ];
}

export const SHAN_LAYOUTS: Record<ShanLayoutId, ShanLayout> = {
  turtle: { id: "turtle", name: "Turtle", hint: "The classic", slots: turtleSlots() },
  pyramid: { id: "pyramid", name: "Step Pyramid", hint: "Ziggurat", slots: pyramidSlots() },
  fortress: { id: "fortress", name: "Fortress", hint: "Four towers", slots: fortressSlots() },
  castle: { id: "castle", name: "Castle", hint: "Keep and walls", slots: castleSlots() },
  fish: { id: "fish", name: "Fish", hint: "Swim left", slots: fishSlots() },
  butterfly: { id: "butterfly", name: "Butterfly", hint: "Two wings", slots: butterflySlots() },
  mountain: { id: "mountain", name: "Big Mountain", hint: "High peak", slots: mountainSlots() },
  well: { id: "well", name: "Deep Well", hint: "Down the shaft", slots: wellSlots() },
  stacks: { id: "stacks", name: "Eight Stacks", hint: "Eight towers", slots: stacksSlots() },
  dragon: { id: "dragon", name: "Dragon", hint: "Long spine", slots: dragonSlots() },
};

export { stacksPortraitSlot };

export const SHAN_ORDER: ShanLayoutId[] = [
  "turtle",
  "pyramid",
  "fortress",
  "castle",
  "fish",
  "butterfly",
  "mountain",
  "well",
  "stacks",
  "dragon",
];

export function overlaps(a: ShanSlot, b: ShanSlot): boolean {
  return Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;
}

export function isFree(tile: ShanTile, tiles: ShanTile[]): boolean {
  if (tile.gone) return false;
  const onTop = tiles.some((t) => !t.gone && t.z === tile.z + 1 && overlaps(t, tile));
  if (onTop) return false;
  const left = tiles.some((t) => !t.gone && t.z === tile.z && t.x === tile.x - 1 && Math.abs(t.y - tile.y) < 1);
  const right = tiles.some((t) => !t.gone && t.z === tile.z && t.x === tile.x + 1 && Math.abs(t.y - tile.y) < 1);
  return !left || !right;
}

export function freeTiles(tiles: ShanTile[]): ShanTile[] {
  return tiles.filter((t) => isFree(t, tiles));
}

export function remainingCount(tiles: ShanTile[]): number {
  return tiles.reduce((n, t) => n + (t.gone ? 0 : 1), 0);
}

export function listMatches(tiles: ShanTile[]): [ShanTile, ShanTile][] {
  const free = freeTiles(tiles);
  const pairs: [ShanTile, ShanTile][] = [];
  for (let i = 0; i < free.length; i++) {
    for (let j = i + 1; j < free.length; j++) {
      if (tilesMatch(free[i]!.kind, free[j]!.kind)) pairs.push([free[i]!, free[j]!]);
    }
  }
  return pairs;
}

function pairList(rand: () => number): [number, number][] {
  const pairs: [number, number][] = [];
  for (let t = 0; t < 34; t++) {
    pairs.push([t, t], [t, t]);
  }
  const seasons = shuffle([34, 35, 36, 37], rand);
  const flowers = shuffle([38, 39, 40, 41], rand);
  pairs.push([seasons[0]!, seasons[1]!], [seasons[2]!, seasons[3]!]);
  pairs.push([flowers[0]!, flowers[1]!], [flowers[2]!, flowers[3]!]);
  return shuffle(pairs, rand);
}

function openSlots(slots: ShanSlot[], taken: Set<string>): ShanSlot[] {
  const live: ShanTile[] = slots.map((s, i) => ({
    ...s,
    id: i,
    kind: 0,
    gone: !taken.has(`${s.z}:${s.y}:${s.x}`),
  }));
  return live.filter((t) => !t.gone && isFree(t, live)).map((t) => ({ x: t.x, y: t.y, z: t.z }));
}

export function dealShanghai(layout: ShanLayoutId, rand: () => number = Math.random): ShanTile[] {
  const slots = SHAN_LAYOUTS[layout].slots;
  if (slots.length !== 144) throw new Error(`${layout} has ${slots.length} slots`);
  for (let attempt = 0; attempt < 40; attempt++) {
    const pairs = pairList(rand);
    const taken = new Set(slots.map((s) => `${s.z}:${s.y}:${s.x}`));
    const placed = new Map<string, number>();
    let ok = true;
    for (const [ka, kb] of pairs) {
      const open = openSlots(slots, taken);
      if (open.length < 2) {
        ok = false;
        break;
      }
      const i = Math.floor(rand() * open.length);
      let j = Math.floor(rand() * (open.length - 1));
      if (j >= i) j += 1;
      const a = open[i]!;
      const b = open[j]!;
      placed.set(`${a.z}:${a.y}:${a.x}`, ka);
      placed.set(`${b.z}:${b.y}:${b.x}`, kb);
      taken.delete(`${a.z}:${a.y}:${a.x}`);
      taken.delete(`${b.z}:${b.y}:${b.x}`);
    }
    if (!ok || taken.size) continue;
    return slots.map((s, id) => ({
      ...s,
      id,
      kind: placed.get(`${s.z}:${s.y}:${s.x}`) ?? 0,
      gone: false,
    }));
  }
  const bag = shuffle(shanghaiBag(), rand);
  return slots.map((s, id) => ({ ...s, id, kind: bag[id] ?? 0, gone: false }));
}

export function removePair(tiles: ShanTile[], a: number, b: number): ShanTile[] | null {
  const ta = tiles.find((t) => t.id === a);
  const tb = tiles.find((t) => t.id === b);
  if (!ta || !tb || ta.gone || tb.gone) return null;
  if (!isFree(ta, tiles) || !isFree(tb, tiles)) return null;
  if (!tilesMatch(ta.kind, tb.kind)) return null;
  return tiles.map((t) => (t.id === a || t.id === b ? { ...t, gone: true } : t));
}

export function shuffleRemaining(tiles: ShanTile[], rand: () => number = Math.random): ShanTile[] {
  const live = tiles.filter((t) => !t.gone);
  if (live.length < 2) return tiles;
  const layoutSlots = live.map((t) => ({ x: t.x, y: t.y, z: t.z }));
  const fake: ShanLayout = { id: "turtle", name: "", hint: "", slots: layoutSlots };
  const kinds = live.map((t) => t.kind);
  const n = live.length;
  if (n % 2 !== 0) return tiles;
  for (let attempt = 0; attempt < 24; attempt++) {
    const pool = shuffle(kinds, rand);
    const pairs: [number, number][] = [];
    for (let i = 0; i < pool.length; i += 2) pairs.push([pool[i]!, pool[i + 1]!]);
    const taken = new Set(layoutSlots.map((s) => `${s.z}:${s.y}:${s.x}`));
    const placed = new Map<string, number>();
    let ok = true;
    for (const [ka, kb] of pairs) {
      const open = openSlots(layoutSlots, taken);
      if (open.length < 2) {
        ok = false;
        break;
      }
      const i = Math.floor(rand() * open.length);
      let j = Math.floor(rand() * (open.length - 1));
      if (j >= i) j += 1;
      const a = open[i]!;
      const b = open[j]!;
      placed.set(`${a.z}:${a.y}:${a.x}`, ka);
      placed.set(`${b.z}:${b.y}:${b.x}`, kb);
      taken.delete(`${a.z}:${a.y}:${a.x}`);
      taken.delete(`${b.z}:${b.y}:${b.x}`);
    }
    if (!ok || taken.size) continue;
    return tiles.map((t) => {
      if (t.gone) return t;
      const kind = placed.get(`${t.z}:${t.y}:${t.x}`);
      return kind == null ? t : { ...t, kind };
    });
  }
  void fake;
  return tiles;
}

export function cloneTiles(tiles: ShanTile[]): ShanTile[] {
  return tiles.map((t) => ({ ...t }));
}

export function layoutBounds(slots: ShanSlot[]): { minX: number; maxX: number; minY: number; maxY: number; maxZ: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let maxZ = 0;
  for (const s of slots) {
    minX = Math.min(minX, s.x);
    maxX = Math.max(maxX, s.x);
    minY = Math.min(minY, s.y);
    maxY = Math.max(maxY, s.y);
    maxZ = Math.max(maxZ, s.z);
  }
  return { minX, maxX, minY, maxY, maxZ };
}
