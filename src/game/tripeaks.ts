import { SUITS, type Card, type Pile, type Rank, type Suit } from "./klondike";
import { canPlayOn } from "./golf";

export type PeaksLayout = "classic" | "reverse";

export const SLOT_COUNT = 28;

/** Row of each of the 28 tableau slots (0 = peaks). */
export const SLOT_ROW = [
  0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
] as const;

/** Horizontal index in half-columns 0–9. */
export const SLOT_X = [
  1.5, 4.5, 7.5, 1, 2, 4, 5, 7, 8, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
] as const;

/**
 * Classic covering: lower cards sit on upper ones. A slot is free when every
 * listed covering slot is empty. Bottom row is uncovered.
 */
export const CLASSIC_COVERS: number[][] = [
  [3, 4],
  [5, 6],
  [7, 8],
  [9, 10],
  [10, 11],
  [12, 13],
  [13, 14],
  [15, 16],
  [16, 17],
  [18, 19],
  [19, 20],
  [20, 21],
  [21, 22],
  [22, 23],
  [23, 24],
  [24, 25],
  [25, 26],
  [26, 27],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
  [],
];

/** Reverse covering: peaks sit on the cards below. Built by inverting classic. */
export const REVERSE_COVERS: number[][] = invertCovers(CLASSIC_COVERS);

function invertCovers(covers: number[][]): number[][] {
  const rev = Array.from({ length: SLOT_COUNT }, () => [] as number[]);
  for (let i = 0; i < SLOT_COUNT; i++) {
    for (const j of covers[i]!) rev[j]!.push(i);
  }
  return rev;
}

export function coversFor(layout: PeaksLayout) {
  return layout === "classic" ? CLASSIC_COVERS : REVERSE_COVERS;
}

export type PeakSlot = Card | null;

export type TripeaksState = {
  tableau: PeakSlot[];
  stock: Pile;
  waste: Pile;
  layout: PeaksLayout;
  wrap: boolean;
  moves: number;
  won: boolean;
  stuck: boolean;
};

function cloneCard(c: Card): Card {
  return { ...c };
}

export function clonePeaks(s: TripeaksState): TripeaksState {
  return {
    tableau: s.tableau.map((c) => (c ? cloneCard(c) : null)),
    stock: s.stock.map(cloneCard),
    waste: s.waste.map(cloneCard),
    layout: s.layout,
    wrap: s.wrap,
    moves: s.moves,
    won: s.won,
    stuck: s.stuck,
  };
}

function shuffle(cards: Card[], rand: () => number) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = cards[i]!;
    cards[i] = cards[j]!;
    cards[j] = t;
  }
}

function deck(rand: () => number): Card[] {
  const cards: Card[] = [];
  let id = 0;
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 13; rank++) {
      cards.push({ id: id++, suit: suit as Suit, rank: rank as Rank, faceUp: false });
    }
  }
  shuffle(cards, rand);
  return cards;
}

function top(pile: Pile): Card | null {
  return pile.length ? pile[pile.length - 1]! : null;
}

export function leftover(s: TripeaksState) {
  return s.tableau.reduce((n, c) => n + (c ? 1 : 0), 0);
}

export function isFree(s: TripeaksState, i: number) {
  if (!s.tableau[i]) return false;
  return coversFor(s.layout)[i]!.every((j) => s.tableau[j] == null);
}

function reveal(s: TripeaksState) {
  const covers = coversFor(s.layout);
  for (let i = 0; i < SLOT_COUNT; i++) {
    const c = s.tableau[i];
    if (!c || c.faceUp) continue;
    if (covers[i]!.every((j) => s.tableau[j] == null)) c.faceUp = true;
  }
}

export function isPlayable(s: TripeaksState, i: number) {
  const c = s.tableau[i];
  if (!c || !c.faceUp || !isFree(s, i)) return false;
  const hole = top(s.waste);
  if (!hole) return true;
  return canPlayOn(c, hole, s.wrap);
}

export function playableSlots(s: TripeaksState): number[] {
  const out: number[] = [];
  for (let i = 0; i < SLOT_COUNT; i++) if (isPlayable(s, i)) out.push(i);
  return out;
}

function markEnd(s: TripeaksState) {
  s.won = leftover(s) === 0;
  s.stuck = !s.won && s.stock.length === 0 && playableSlots(s).length === 0;
}

export function dealPeaks(
  opts: { layout?: PeaksLayout; wrap?: boolean; rand?: () => number } = {},
): TripeaksState {
  const layout = opts.layout === "reverse" ? "reverse" : "classic";
  const rand = opts.rand ?? Math.random;
  const cards = deck(rand);
  const covers = coversFor(layout);
  const tableau: PeakSlot[] = [];
  for (let i = 0; i < SLOT_COUNT; i++) {
    const card = cards.pop()!;
    card.faceUp = covers[i]!.length === 0;
    tableau.push(card);
  }
  // Both layouts start with one card turned over onto the pile.
  const first = cards.pop()!;
  first.faceUp = true;
  const waste: Pile = [first];
  return {
    tableau,
    stock: cards,
    waste,
    layout,
    wrap: Boolean(opts.wrap),
    moves: 0,
    won: false,
    stuck: false,
  };
}

export function playSlot(s: TripeaksState, i: number): TripeaksState | null {
  if (i < 0 || i >= SLOT_COUNT) return null;
  if (!isPlayable(s, i)) return null;
  const next = clonePeaks(s);
  const card = next.tableau[i]!;
  next.tableau[i] = null;
  next.waste.push(card);
  next.moves += 1;
  reveal(next);
  markEnd(next);
  return next;
}

export function drawStock(s: TripeaksState): TripeaksState | null {
  if (!s.stock.length) return null;
  const next = clonePeaks(s);
  const card = next.stock.pop()!;
  card.faceUp = true;
  next.waste.push(card);
  next.moves += 1;
  markEnd(next);
  return next;
}

export function peaksHint(s: TripeaksState): { slot: number } | { stock: true } | null {
  const slots = playableSlots(s);
  if (slots.length) return { slot: slots[0]! };
  if (s.stock.length) return { stock: true };
  return null;
}
