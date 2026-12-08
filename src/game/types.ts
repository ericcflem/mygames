export type Point = { r: number; c: number };

export type Cell = number | null;

export type TileSet = "classic" | "kids";

export type TileFaceTone = "ivory" | "cream";

export type BoardSize = "intro" | "short" | "full";

export type Phase = "menu" | "playing" | "paused" | "won";

export type Suit = "dots" | "bamboo" | "chars" | "dragon" | "joker" | "wind" | "season" | "flower";

export type TileDef = {
  id: number;
  suit: Suit;
  value: number;
  glyph?: string;
  name: string;
};

export type MatchRef = {
  a: Point;
  b: Point;
  path: Point[];
};

export type Snapshot = {
  board: Cell[][];
  remaining: number;
  score: number;
  combo: number;
};

export type SizeSpec = {
  id: BoardSize;
  cols: number;
  rows: number;
  types: number;
  copies: number;
  label: string;
  hint: string;
};

export const BOARD_SIZES: Record<BoardSize, SizeSpec> = {
  intro: { id: "intro", cols: 4, rows: 4, types: 8, copies: 2, label: "4×4", hint: "First table" },
  short: { id: "short", cols: 7, rows: 8, types: 28, copies: 2, label: "7×8", hint: "Shorter" },
  full: { id: "full", cols: 10, rows: 12, types: 30, copies: 4, label: "10×12", hint: "Full table" },
};

export const SIZE_ORDER: BoardSize[] = ["intro", "short", "full"];

export const COLS = BOARD_SIZES.full.cols;
export const ROWS = BOARD_SIZES.full.rows;
export const TYPE_COUNT = 30;
export const COPIES = 4;
export const MATCH_MS = 420;
export const COMBO_WINDOW_MS = 2800;

export type TableTheme =
  | "felt-green"
  | "felt-teal"
  | "felt-wine"
  | "felt-navy"
  | "felt-umber"
  | "solid-ink"
  | "solid-forest"
  | "solid-slate";

export type TableThemeSpec = {
  id: TableTheme;
  label: string;
  hint: string;
  pattern: "check" | "solid";
};

export const TABLE_THEMES: TableThemeSpec[] = [
  { id: "felt-green", label: "Green", hint: "Felt", pattern: "check" },
  { id: "felt-teal", label: "Teal", hint: "Felt", pattern: "check" },
  { id: "felt-wine", label: "Wine", hint: "Felt", pattern: "check" },
  { id: "felt-navy", label: "Navy", hint: "Felt", pattern: "check" },
  { id: "felt-umber", label: "Umber", hint: "Felt", pattern: "check" },
  { id: "solid-ink", label: "Ink", hint: "Solid", pattern: "solid" },
  { id: "solid-forest", label: "Forest", hint: "Solid", pattern: "solid" },
  { id: "solid-slate", label: "Slate", hint: "Solid", pattern: "solid" },
];

export const TABLE_THEME_IDS: TableTheme[] = TABLE_THEMES.map((t) => t.id);
