import type { TileDef } from "./types";

const CHAR_GLYPHS = ["一", "二", "三", "四", "伍", "六", "七", "八", "九"] as const;

function dots(n: number): TileDef {
  return {
    id: n - 1,
    suit: "dots",
    value: n,
    name: n === 1 ? "One circle" : `${n} circles`,
  };
}

function bamboo(n: number): TileDef {
  return {
    id: 8 + n,
    suit: "bamboo",
    value: n,
    name: n === 1 ? "Sparrow bamboo" : `${n} bamboo`,
  };
}

function chars(n: number): TileDef {
  return {
    id: 17 + n,
    suit: "chars",
    value: n,
    glyph: CHAR_GLYPHS[n - 1],
    name: `${CHAR_GLYPHS[n - 1]}萬`,
  };
}

export const TILES: TileDef[] = [
  ...Array.from({ length: 9 }, (_, i) => dots(i + 1)),
  ...Array.from({ length: 9 }, (_, i) => bamboo(i + 1)),
  ...Array.from({ length: 9 }, (_, i) => chars(i + 1)),
  { id: 27, suit: "dragon", value: 0, glyph: "中", name: "Red dragon" },
  { id: 28, suit: "dragon", value: 1, glyph: "發", name: "Green dragon" },
  { id: 29, suit: "dragon", value: 2, glyph: "白", name: "White dragon" },
  { id: 30, suit: "wind", value: 0, glyph: "東", name: "East wind" },
  { id: 31, suit: "wind", value: 1, glyph: "南", name: "South wind" },
  { id: 32, suit: "wind", value: 2, glyph: "西", name: "West wind" },
  { id: 33, suit: "wind", value: 3, glyph: "北", name: "North wind" },
  { id: 34, suit: "season", value: 0, glyph: "春", name: "Spring" },
  { id: 35, suit: "season", value: 1, glyph: "夏", name: "Summer" },
  { id: 36, suit: "season", value: 2, glyph: "秋", name: "Autumn" },
  { id: 37, suit: "season", value: 3, glyph: "冬", name: "Winter" },
  { id: 38, suit: "flower", value: 0, glyph: "梅", name: "Plum" },
  { id: 39, suit: "flower", value: 1, glyph: "蘭", name: "Orchid" },
  { id: 40, suit: "flower", value: 2, glyph: "菊", name: "Chrysanthemum" },
  { id: 41, suit: "flower", value: 3, glyph: "竹", name: "Bamboo flower" },
];

export const KID_NAMES = [
  "Sun",
  "Moon",
  "Star",
  "Heart",
  "Apple",
  "Banana",
  "Strawberry",
  "Cherries",
  "Fish",
  "Cat",
  "Dog",
  "Bird",
  "Butterfly",
  "Bee",
  "Frog",
  "Turtle",
  "Flower",
  "Tree",
  "Mushroom",
  "Balloon",
  "Gift",
  "Boat",
  "Car",
  "Rocket",
  "Ice cream",
  "Cupcake",
  "Rainbow",
  "Cloud",
  "Ladybug",
  "Penguin",
  "Kite",
  "Wave",
  "Hill",
  "Compass",
  "Spring",
  "Summer",
  "Autumn",
  "Winter",
  "Plum",
  "Orchid",
  "Daisy",
  "Reed",
] as const;

export function tileDef(id: number): TileDef {
  return TILES[id] ?? TILES[0]!;
}

export function tileLabel(id: number, tileSet: "classic" | "kids" = "classic"): string {
  if (tileSet === "kids") return KID_NAMES[id] ?? "Tile";
  return tileDef(id).name;
}

export function isSeason(id: number): boolean {
  return id >= 34 && id <= 37;
}

export function isFlower(id: number): boolean {
  return id >= 38 && id <= 41;
}

export function tilesMatch(a: number, b: number): boolean {
  if (a === b) return true;
  if (isSeason(a) && isSeason(b)) return true;
  if (isFlower(a) && isFlower(b)) return true;
  return false;
}

export function shanghaiBag(): number[] {
  const bag: number[] = [];
  for (let t = 0; t < 34; t++) {
    for (let i = 0; i < 4; i++) bag.push(t);
  }
  for (let t = 34; t <= 41; t++) bag.push(t);
  return bag;
}

