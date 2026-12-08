import { SUITS, type Card, type Pile, type Rank, type Suit } from "./klondike";

export type GolfState = {
  tableau: [Pile, Pile, Pile, Pile, Pile, Pile, Pile];
  stock: Pile;
  waste: Pile;
  wrap: boolean;
  moves: number;
  won: boolean;
  stuck: boolean;
};

function cloneCard(c: Card): Card {
  return { ...c };
}

export function cloneGolf(s: GolfState): GolfState {
  return {
    tableau: s.tableau.map((p) => p.map(cloneCard)) as GolfState["tableau"],
    stock: s.stock.map(cloneCard),
    waste: s.waste.map(cloneCard),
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

export function leftover(s: GolfState) {
  return s.tableau.reduce((n, p) => n + p.length, 0);
}

export function canPlayOn(card: Card, wasteTop: Card | null, wrap = false) {
  if (!wasteTop) return false;
  if (Math.abs(card.rank - wasteTop.rank) === 1) return true;
  if (!wrap) return false;
  return (card.rank === 1 && wasteTop.rank === 13) || (card.rank === 13 && wasteTop.rank === 1);
}

export function playableCols(s: GolfState): number[] {
  const hole = top(s.waste);
  if (!hole) return [];
  const cols: number[] = [];
  for (let i = 0; i < 7; i++) {
    const c = top(s.tableau[i]!);
    if (c && canPlayOn(c, hole, s.wrap)) cols.push(i);
  }
  return cols;
}

function markEnd(s: GolfState) {
  s.won = leftover(s) === 0;
  s.stuck = !s.won && s.stock.length === 0 && playableCols(s).length === 0;
}

export function dealGolf(opts: { wrap?: boolean; rand?: () => number } = {}): GolfState {
  const rand = opts.rand ?? Math.random;
  const cards = deck(rand);
  const tableau = [[], [], [], [], [], [], []] as unknown as GolfState["tableau"];
  for (let n = 0; n < 5; n++) {
    for (let col = 0; col < 7; col++) {
      const card = cards.pop()!;
      card.faceUp = true;
      tableau[col]!.push(card);
    }
  }
  const waste: Pile = [];
  const first = cards.pop()!;
  first.faceUp = true;
  waste.push(first);
  return {
    tableau,
    stock: cards,
    waste,
    wrap: Boolean(opts.wrap),
    moves: 0,
    won: false,
    stuck: false,
  };
}

export function playCol(s: GolfState, col: number): GolfState | null {
  if (col < 0 || col > 6) return null;
  const next = cloneGolf(s);
  const pile = next.tableau[col]!;
  const card = top(pile);
  const hole = top(next.waste);
  if (!card || !canPlayOn(card, hole, next.wrap)) return null;
  pile.pop();
  next.waste.push(card);
  next.moves += 1;
  markEnd(next);
  return next;
}

export function drawStock(s: GolfState): GolfState | null {
  if (!s.stock.length) return null;
  const next = cloneGolf(s);
  const card = next.stock.pop()!;
  card.faceUp = true;
  next.waste.push(card);
  next.moves += 1;
  markEnd(next);
  return next;
}

export function golfHint(s: GolfState): { col: number } | { stock: true } | null {
  const cols = playableCols(s);
  if (cols.length) return { col: cols[0]! };
  if (s.stock.length) return { stock: true };
  return null;
}
