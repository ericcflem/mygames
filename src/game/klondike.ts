export const SUITS = ["spades", "hearts", "diamonds", "clubs"] as const;
export type Suit = (typeof SUITS)[number];
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
export type DrawCount = 1 | 3;
export type RecycleMode = "once" | "unlimited";

export type Card = {
  id: number;
  suit: Suit;
  rank: Rank;
  faceUp: boolean;
};

export type Pile = Card[];

export type KlondikeState = {
  stock: Pile;
  waste: Pile;
  foundations: [Pile, Pile, Pile, Pile];
  tableau: [Pile, Pile, Pile, Pile, Pile, Pile, Pile];
  draw: DrawCount;
  recycle: RecycleMode;
  recycles: number;
  score: number;
  moves: number;
  won: boolean;
};

export type Loc =
  | { where: "stock" }
  | { where: "waste" }
  | { where: "foundation"; i: number }
  | { where: "tableau"; col: number; index: number };

export type Hint = { from: Loc; to: Loc };

export const RECYCLE_PENALTY = 20;

export function colorOf(suit: Suit): "red" | "black" {
  return suit === "hearts" || suit === "diamonds" ? "red" : "black";
}

export function rankLabel(rank: Rank): string {
  if (rank === 1) return "A";
  if (rank === 11) return "J";
  if (rank === 12) return "Q";
  if (rank === 13) return "K";
  return String(rank);
}

export function suitMark(suit: Suit): string {
  if (suit === "spades") return "♠";
  if (suit === "hearts") return "♥";
  if (suit === "diamonds") return "♦";
  return "♣";
}

function cloneCard(c: Card): Card {
  return { ...c };
}

export function cloneState(s: KlondikeState): KlondikeState {
  return {
    ...s,
    stock: s.stock.map(cloneCard),
    waste: s.waste.map(cloneCard),
    foundations: s.foundations.map((p) => p.map(cloneCard)) as KlondikeState["foundations"],
    tableau: s.tableau.map((p) => p.map(cloneCard)) as KlondikeState["tableau"],
  };
}

function fisherYates(cards: Card[], rand: () => number) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = cards[i]!;
    cards[i] = cards[j]!;
    cards[j] = t;
  }
}

function fullDeck(): Card[] {
  const cards: Card[] = [];
  let id = 0;
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 13; rank++) {
      cards.push({ id: id++, suit, rank: rank as Rank, faceUp: false });
    }
  }
  return cards;
}

export function dealKlondike(opts: {
  draw: DrawCount;
  recycle: RecycleMode;
  rand?: () => number;
}): KlondikeState {
  const rand = opts.rand ?? Math.random;
  const deck = fullDeck();
  fisherYates(deck, rand);
  const tableau = [[], [], [], [], [], [], []] as unknown as KlondikeState["tableau"];
  for (let col = 0; col < 7; col++) {
    for (let n = 0; n <= col; n++) {
      const card = deck.pop()!;
      card.faceUp = n === col;
      tableau[col]!.push(card);
    }
  }
  return {
    stock: deck,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    draw: opts.draw,
    recycle: opts.recycle,
    recycles: 0,
    score: 0,
    moves: 0,
    won: false,
  };
}

export function canPlaceOnTableau(card: Card, destTop: Card | null): boolean {
  if (!destTop) return card.rank === 13;
  return card.rank === destTop.rank - 1 && colorOf(card.suit) !== colorOf(destTop.suit);
}

export function canPlaceOnFoundation(card: Card, destTop: Card | null): boolean {
  if (!destTop) return card.rank === 1;
  return card.suit === destTop.suit && card.rank === destTop.rank + 1;
}

export function runFrom(pile: Pile, index: number): Card[] | null {
  if (index < 0 || index >= pile.length) return null;
  const head = pile[index]!;
  if (!head.faceUp) return null;
  for (let i = index; i < pile.length - 1; i++) {
    const a = pile[i]!;
    const b = pile[i + 1]!;
    if (!b.faceUp) return null;
    if (b.rank !== a.rank - 1 || colorOf(a.suit) === colorOf(b.suit)) return null;
  }
  return pile.slice(index);
}

function top(pile: Pile): Card | null {
  return pile.length ? pile[pile.length - 1]! : null;
}

function flipIfNeeded(pile: Pile, score: { n: number }) {
  const c = top(pile);
  if (c && !c.faceUp) {
    c.faceUp = true;
    score.n += 5;
  }
}

function checkWin(s: KlondikeState) {
  s.won = s.foundations.every((p) => p.length === 13);
}

export function drawStock(s: KlondikeState): KlondikeState | null {
  const next = cloneState(s);
  if (next.stock.length > 0) {
    const n = Math.min(next.draw, next.stock.length);
    for (let i = 0; i < n; i++) {
      const card = next.stock.pop()!;
      card.faceUp = true;
      next.waste.push(card);
    }
    next.moves += 1;
    return next;
  }
  if (next.waste.length === 0) return null;
  if (next.recycle === "once") return null;
  next.stock = next.waste.reverse().map((c) => ({ ...c, faceUp: false }));
  next.waste = [];
  next.recycles += 1;
  next.score = Math.max(0, next.score - RECYCLE_PENALTY);
  next.moves += 1;
  return next;
}

export function moveWasteToFoundation(s: KlondikeState, i: number): KlondikeState | null {
  const card = top(s.waste);
  if (!card) return null;
  if (!canPlaceOnFoundation(card, top(s.foundations[i]!))) return null;
  const next = cloneState(s);
  next.foundations[i]!.push(next.waste.pop()!);
  next.score += 10;
  next.moves += 1;
  checkWin(next);
  return next;
}

export function moveTableauToFoundation(s: KlondikeState, col: number, foundation: number): KlondikeState | null {
  const pile = s.tableau[col]!;
  const card = top(pile);
  if (!card || !card.faceUp) return null;
  if (!canPlaceOnFoundation(card, top(s.foundations[foundation]!))) return null;
  const next = cloneState(s);
  const bonus = { n: 0 };
  next.foundations[foundation]!.push(next.tableau[col]!.pop()!);
  flipIfNeeded(next.tableau[col]!, bonus);
  next.score += 10 + bonus.n;
  next.moves += 1;
  checkWin(next);
  return next;
}

export function moveWasteToTableau(s: KlondikeState, col: number): KlondikeState | null {
  const card = top(s.waste);
  if (!card) return null;
  if (!canPlaceOnTableau(card, top(s.tableau[col]!))) return null;
  const next = cloneState(s);
  next.tableau[col]!.push(next.waste.pop()!);
  next.score += 5;
  next.moves += 1;
  return next;
}

export function moveTableauToTableau(
  s: KlondikeState,
  fromCol: number,
  index: number,
  toCol: number,
): KlondikeState | null {
  if (fromCol === toCol) return null;
  const run = runFrom(s.tableau[fromCol]!, index);
  if (!run || run.length === 0) return null;
  if (!canPlaceOnTableau(run[0]!, top(s.tableau[toCol]!))) return null;
  const next = cloneState(s);
  const bonus = { n: 0 };
  next.tableau[fromCol]!.splice(index, run.length);
  next.tableau[toCol]!.push(...run.map(cloneCard));
  flipIfNeeded(next.tableau[fromCol]!, bonus);
  next.score += bonus.n;
  next.moves += 1;
  return next;
}

export function moveFoundationToTableau(s: KlondikeState, i: number, col: number): KlondikeState | null {
  const card = top(s.foundations[i]!);
  if (!card) return null;
  if (!canPlaceOnTableau(card, top(s.tableau[col]!))) return null;
  const next = cloneState(s);
  next.tableau[col]!.push(next.foundations[i]!.pop()!);
  next.score = Math.max(0, next.score - 15);
  next.moves += 1;
  return next;
}

export function autoToFoundation(s: KlondikeState, from: Loc): KlondikeState | null {
  const card =
    from.where === "waste"
      ? top(s.waste)
      : from.where === "tableau"
        ? from.index === s.tableau[from.col]!.length - 1
          ? top(s.tableau[from.col]!)
          : null
        : null;
  if (!card) return null;
  for (let i = 0; i < 4; i++) {
    if (!canPlaceOnFoundation(card, top(s.foundations[i]!))) continue;
    if (from.where === "waste") return moveWasteToFoundation(s, i);
    if (from.where === "tableau") return moveTableauToFoundation(s, from.col, i);
  }
  return null;
}

/** One-tap prefers a foundation if the card can go there; otherwise the tableau. */
export function findAutoMove(s: KlondikeState, from: Loc): KlondikeState | null {
  const up = autoToFoundation(s, from);
  if (up) return up;
  if (from.where === "waste") {
    for (let col = 0; col < 7; col++) {
      const next = moveWasteToTableau(s, col);
      if (next) return next;
    }
    return null;
  }
  if (from.where !== "tableau") return null;
  const pile = s.tableau[from.col]!;
  const run = runFrom(pile, from.index);
  if (!run) return null;
  const parent = from.index > 0 ? pile[from.index - 1] : null;
  const reveals = Boolean(parent && !parent.faceUp);
  const alreadyBuilt = Boolean(parent && parent.faceUp && canPlaceOnTableau(run[0]!, parent));
  if (alreadyBuilt) return null;
  let fallback: KlondikeState | null = null;
  for (let col = 0; col < 7; col++) {
    if (col === from.col) continue;
    const destEmpty = s.tableau[col]!.length === 0;
    if (run[0]!.rank === 13 && destEmpty && from.index === 0) continue;
    const next = moveTableauToTableau(s, from.col, from.index, col);
    if (!next) continue;
    if (reveals) return next;
    if (!fallback) fallback = next;
  }
  return fallback;
}

export function allTableauFaceUp(s: KlondikeState): boolean {
  return s.tableau.every((pile) => pile.every((c) => c.faceUp));
}

export function canAutoFinish(s: KlondikeState): boolean {
  return allTableauFaceUp(s) && !s.won;
}

function buriedWasteCanFoundation(s: KlondikeState): boolean {
  if (s.waste.length < 2) return false;
  const buried = s.waste.slice(0, -1);
  return buried.some((c) => s.foundations.some((f) => canPlaceOnFoundation(c, top(f))));
}

export function autoFinishStep(s: KlondikeState): KlondikeState | null {
  const peek = peekAutoFinish(s);
  if (peek) {
    if (peek.from.where === "tableau") return moveTableauToFoundation(s, peek.from.col, peek.to.i);
    return moveWasteToFoundation(s, peek.to.i);
  }
  if (s.stock.length > 0) return drawStock(s);
  if (buriedWasteCanFoundation(s)) return drawStock(s);
  return null;
}

export function peekAutoFinish(s: KlondikeState): { card: Card; from: Loc; to: { where: "foundation"; i: number } } | null {
  for (let col = 0; col < 7; col++) {
    const pile = s.tableau[col]!;
    const card = top(pile);
    if (!card?.faceUp) continue;
    for (let i = 0; i < 4; i++) {
      if (canPlaceOnFoundation(card, top(s.foundations[i]!))) {
        return {
          card,
          from: { where: "tableau", col, index: pile.length - 1 },
          to: { where: "foundation", i },
        };
      }
    }
  }
  const waste = top(s.waste);
  if (waste) {
    for (let i = 0; i < 4; i++) {
      if (canPlaceOnFoundation(waste, top(s.foundations[i]!))) {
        return { card: waste, from: { where: "waste" }, to: { where: "foundation", i } };
      }
    }
  }
  return null;
}

export function findHint(s: KlondikeState): Hint | null {
  for (let col = 0; col < 7; col++) {
    const pile = s.tableau[col]!;
    if (!pile.length) continue;
    const card = top(pile)!;
    if (!card.faceUp) continue;
    for (let i = 0; i < 4; i++) {
      if (canPlaceOnFoundation(card, top(s.foundations[i]!))) {
        return { from: { where: "tableau", col, index: pile.length - 1 }, to: { where: "foundation", i } };
      }
    }
  }
  const waste = top(s.waste);
  if (waste) {
    for (let i = 0; i < 4; i++) {
      if (canPlaceOnFoundation(waste, top(s.foundations[i]!))) {
        return { from: { where: "waste" }, to: { where: "foundation", i } };
      }
    }
  }
  for (let fromCol = 0; fromCol < 7; fromCol++) {
    const pile = s.tableau[fromCol]!;
    const firstUp = pile.findIndex((c) => c.faceUp);
    if (firstUp < 0) continue;
    const reveals = firstUp > 0;
    for (let toCol = 0; toCol < 7; toCol++) {
      if (fromCol === toCol) continue;
      if (!canPlaceOnTableau(pile[firstUp]!, top(s.tableau[toCol]!))) continue;
      if (!reveals && pile[firstUp]!.rank === 13 && s.tableau[toCol]!.length === 0) continue;
      return { from: { where: "tableau", col: fromCol, index: firstUp }, to: { where: "tableau", col: toCol, index: Math.max(0, s.tableau[toCol]!.length - 1) } };
    }
  }
  if (waste) {
    for (let col = 0; col < 7; col++) {
      if (canPlaceOnTableau(waste, top(s.tableau[col]!))) {
        return { from: { where: "waste" }, to: { where: "tableau", col, index: Math.max(0, s.tableau[col]!.length - 1) } };
      }
    }
  }
  if (s.stock.length > 0 || (s.recycle === "unlimited" && s.waste.length > 0)) {
    return { from: { where: "stock" }, to: { where: "waste" } };
  }
  return null;
}

export function locCard(s: KlondikeState, loc: Loc): Card | null {
  if (loc.where === "waste") return top(s.waste);
  if (loc.where === "stock") return top(s.stock);
  if (loc.where === "foundation") return top(s.foundations[loc.i]!);
  return s.tableau[loc.col]![loc.index] ?? null;
}
