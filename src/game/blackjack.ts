import { SUITS, type Card, type Rank, type Suit } from "./klondike";

export const START_BANK = 1000;
export const MIN_BET = 10;
export const CHIP_VALUES = [10, 25, 50, 100] as const;
export const DECKS = 6;
export const SHUFFLE_AT = 60;

export type BjCard = Card;

export type BjHand = {
  cards: BjCard[];
  bet: number;
  done: boolean;
  doubled: boolean;
  fromSplit: boolean;
};

export type BjPhase = "bet" | "player" | "dealer" | "settle";
export type BjResult = "blackjack" | "win" | "push" | "lose" | "bust";

export type BjTable = {
  shoe: BjCard[];
  dealer: BjCard[];
  holeUp: boolean;
  hands: BjHand[];
  active: number;
  bank: number;
  bet: number;
  phase: BjPhase;
  results: BjResult[];
};

function cloneCard(c: BjCard): BjCard {
  return { ...c };
}

export function cloneTable(t: BjTable): BjTable {
  return {
    ...t,
    shoe: t.shoe.map(cloneCard),
    dealer: t.dealer.map(cloneCard),
    hands: t.hands.map((h) => ({ ...h, cards: h.cards.map(cloneCard) })),
    results: t.results.slice(),
  };
}

function fisherYates(cards: BjCard[], rand: () => number) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = cards[i]!;
    cards[i] = cards[j]!;
    cards[j] = tmp;
  }
}

export function makeShoe(rand: () => number = Math.random, decks = DECKS): BjCard[] {
  const cards: BjCard[] = [];
  let id = 1;
  for (let d = 0; d < decks; d++) {
    for (const suit of SUITS) {
      for (let rank = 1; rank <= 13; rank++) {
        cards.push({ id: id++, suit, rank: rank as Rank, faceUp: true });
      }
    }
  }
  fisherYates(cards, rand);
  return cards;
}

export function pipValue(rank: Rank): number {
  if (rank === 1) return 11;
  if (rank >= 10) return 10;
  return rank;
}

export function isTen(rank: Rank): boolean {
  return rank >= 10;
}

export function handValue(cards: BjCard[]): { total: number; soft: boolean } {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    if (c.rank === 1) {
      aces += 1;
      total += 11;
    } else {
      total += pipValue(c.rank);
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return { total, soft: aces > 0 && total <= 21 };
}

export function isBlackjack(cards: BjCard[]): boolean {
  return cards.length === 2 && handValue(cards).total === 21;
}

export function isBust(cards: BjCard[]): boolean {
  return handValue(cards).total > 21;
}

export function dealerShouldHit(dealer: BjCard[]): boolean {
  return handValue(dealer).total < 17;
}

export function formatTotal(cards: BjCard[], hideHole = false): string {
  const shown = hideHole ? cards.filter((c) => c.faceUp) : cards;
  if (shown.length === 0) return "";
  const { total, soft } = handValue(shown);
  if (hideHole && cards.some((c) => !c.faceUp)) return String(total);
  if (isBlackjack(cards) && !hideHole) return "Blackjack";
  if (total > 21) return "Bust";
  if (soft && total < 21) return `Soft ${total}`;
  return String(total);
}

export function freshTable(bank = START_BANK): BjTable {
  const stack = Math.max(0, bank);
  return {
    shoe: [],
    dealer: [],
    holeUp: false,
    hands: [],
    active: 0,
    bank: stack,
    bet: Math.min(MIN_BET, stack) || MIN_BET,
    phase: "bet",
    results: [],
  };
}

function draw(t: BjTable, faceUp: boolean, rand: () => number): BjCard {
  if (t.shoe.length === 0) t.shoe = makeShoe(rand);
  const card = t.shoe.pop()!;
  card.faceUp = faceUp;
  return card;
}

function clampBet(bank: number, bet: number): number {
  if (bank < MIN_BET) return 0;
  const stepped = Math.max(MIN_BET, Math.floor(bet / MIN_BET) * MIN_BET);
  return Math.min(bank, stepped);
}

export function setBet(t: BjTable, bet: number): BjTable {
  if (t.phase !== "bet") return t;
  const next = cloneTable(t);
  next.bet = clampBet(next.bank, bet);
  return next;
}

export function addChip(t: BjTable, chip: number): BjTable {
  if (t.phase !== "bet") return t;
  return setBet(t, t.bet + chip);
}

export function broke(t: BjTable): boolean {
  return t.bank < MIN_BET && t.phase === "bet";
}

function emptyHand(bet: number, fromSplit = false): BjHand {
  return { cards: [], bet, done: false, doubled: false, fromSplit };
}

function peekDealer(dealer: BjCard[]): boolean {
  const up = dealer[1];
  if (!up) return false;
  return up.rank === 1 || isTen(up.rank);
}

function payoutFor(hand: BjHand, dealer: BjCard[]): { result: BjResult; credit: number } {
  const bet = hand.bet;
  const playerBJ = !hand.fromSplit && !hand.doubled && isBlackjack(hand.cards);
  const dealerBJ = isBlackjack(dealer);
  if (isBust(hand.cards)) return { result: "bust", credit: 0 };
  if (playerBJ && dealerBJ) return { result: "push", credit: bet };
  if (playerBJ) return { result: "blackjack", credit: bet + Math.floor((bet * 3) / 2) };
  if (dealerBJ) return { result: "lose", credit: 0 };
  const pv = handValue(hand.cards).total;
  const dv = handValue(dealer).total;
  if (dv > 21 || pv > dv) return { result: "win", credit: bet * 2 };
  if (pv === dv) return { result: "push", credit: bet };
  return { result: "lose", credit: 0 };
}

export function settleTable(t: BjTable): BjTable {
  const next = cloneTable(t);
  next.holeUp = true;
  for (const c of next.dealer) c.faceUp = true;
  next.results = next.hands.map((h) => {
    const { result, credit } = payoutFor(h, next.dealer);
    next.bank += credit;
    return result;
  });
  next.phase = "settle";
  next.active = 0;
  return next;
}

function finishHand(t: BjTable): BjTable {
  const next = cloneTable(t);
  const hand = next.hands[next.active];
  if (hand) hand.done = true;
  return advance(next);
}

function advance(t: BjTable): BjTable {
  const next = cloneTable(t);
  const nxt = next.hands.findIndex((h, i) => i > next.active && !h.done);
  if (nxt >= 0) {
    next.active = nxt;
    next.phase = "player";
    return next;
  }
  const anyLive = next.hands.some((h) => !isBust(h.cards));
  next.phase = anyLive ? "dealer" : "dealer";
  return next;
}

export function dealRound(t: BjTable, rand: () => number = Math.random): BjTable {
  if (t.phase !== "bet" && t.phase !== "settle") return t;
  if (t.bank < MIN_BET) return t;
  const next = cloneTable(t);
  if (next.phase === "settle") {
    next.hands = [];
    next.dealer = [];
    next.results = [];
    next.holeUp = false;
    next.phase = "bet";
  }
  next.bet = clampBet(next.bank, next.bet || MIN_BET);
  if (next.bet < MIN_BET) return t;
  if (next.shoe.length < SHUFFLE_AT) next.shoe = makeShoe(rand);
  next.bank -= next.bet;
  next.hands = [emptyHand(next.bet)];
  next.active = 0;
  next.results = [];
  next.holeUp = false;
  next.dealer = [];
  next.hands[0]!.cards.push(draw(next, true, rand));
  next.dealer.push(draw(next, false, rand));
  next.hands[0]!.cards.push(draw(next, true, rand));
  next.dealer.push(draw(next, true, rand));

  const playerBJ = isBlackjack(next.hands[0]!.cards);
  if (playerBJ || (peekDealer(next.dealer) && isBlackjack(next.dealer))) {
    return settleTable(next);
  }
  next.phase = "player";
  return next;
}

export function canHit(t: BjTable): boolean {
  if (t.phase !== "player") return false;
  const h = t.hands[t.active];
  if (!h || h.done) return false;
  if (h.fromSplit && h.cards[0]?.rank === 1) return false;
  return !isBust(h.cards) && handValue(h.cards).total < 21;
}

export function canStand(t: BjTable): boolean {
  if (t.phase !== "player") return false;
  const h = t.hands[t.active];
  return Boolean(h && !h.done);
}

export function canDouble(t: BjTable): boolean {
  if (t.phase !== "player") return false;
  const h = t.hands[t.active];
  if (!h || h.done || h.cards.length !== 2) return false;
  if (h.fromSplit && h.cards[0]?.rank === 1) return false;
  return t.bank >= h.bet;
}

export function canSplit(t: BjTable): boolean {
  if (t.phase !== "player") return false;
  if (t.hands.length !== 1) return false;
  const h = t.hands[0];
  if (!h || h.done || h.cards.length !== 2) return false;
  if (h.cards[0]!.rank !== h.cards[1]!.rank) return false;
  return t.bank >= h.bet;
}

export function hit(t: BjTable, rand: () => number = Math.random): BjTable {
  if (!canHit(t)) return t;
  const next = cloneTable(t);
  const h = next.hands[next.active]!;
  h.cards.push(draw(next, true, rand));
  if (isBust(h.cards) || handValue(h.cards).total === 21) return finishHand(next);
  return next;
}

export function stand(t: BjTable): BjTable {
  if (!canStand(t)) return t;
  return finishHand(t);
}

export function doubleDown(t: BjTable, rand: () => number = Math.random): BjTable {
  if (!canDouble(t)) return t;
  const next = cloneTable(t);
  const h = next.hands[next.active]!;
  next.bank -= h.bet;
  h.bet *= 2;
  h.doubled = true;
  h.cards.push(draw(next, true, rand));
  return finishHand(next);
}

export function split(t: BjTable, rand: () => number = Math.random): BjTable {
  if (!canSplit(t)) return t;
  const next = cloneTable(t);
  const first = next.hands[0]!;
  const a = first.cards[0]!;
  const b = first.cards[1]!;
  next.bank -= first.bet;
  const left = emptyHand(first.bet, true);
  const right = emptyHand(first.bet, true);
  left.cards = [a];
  right.cards = [b];
  const aces = a.rank === 1 && b.rank === 1;
  left.cards.push(draw(next, true, rand));
  right.cards.push(draw(next, true, rand));
  if (aces) {
    left.done = true;
    right.done = true;
  }
  next.hands = [left, right];
  next.active = 0;
  if (aces) {
    next.phase = "dealer";
    return next;
  }
  if (handValue(left.cards).total === 21) return finishHand(next);
  next.phase = "player";
  return next;
}

export function dealerHit(t: BjTable, rand: () => number = Math.random): BjTable {
  if (t.phase !== "dealer") return t;
  const next = cloneTable(t);
  if (!next.holeUp) {
    next.holeUp = true;
    for (const c of next.dealer) c.faceUp = true;
    const anyLive = next.hands.some((h) => !isBust(h.cards));
    if (!anyLive) return settleTable(next);
    if (!dealerShouldHit(next.dealer)) return settleTable(next);
    return next;
  }
  if (dealerShouldHit(next.dealer)) {
    next.dealer.push(draw(next, true, rand));
    if (!dealerShouldHit(next.dealer)) return settleTable(next);
    return next;
  }
  return settleTable(next);
}

export function nextRound(t: BjTable): BjTable {
  if (t.phase !== "settle") return t;
  const next = cloneTable(t);
  next.hands = [];
  next.dealer = [];
  next.results = [];
  next.holeUp = false;
  next.phase = "bet";
  next.bet = clampBet(next.bank, next.bet || MIN_BET);
  return next;
}

export function resultLabel(r: BjResult): string {
  if (r === "blackjack") return "Blackjack";
  if (r === "win") return "You win";
  if (r === "push") return "Push";
  if (r === "bust") return "Bust";
  return "Dealer wins";
}

export function netOf(results: BjResult[], hands: BjHand[]): number {
  let net = 0;
  for (let i = 0; i < results.length; i++) {
    const r = results[i]!;
    const bet = hands[i]?.bet ?? 0;
    if (r === "blackjack") net += Math.floor((bet * 3) / 2);
    else if (r === "win") net += bet;
    else if (r === "push") net += 0;
    else net -= bet;
  }
  return net;
}

export function cardLabel(card: BjCard): string {
  const rank = card.rank === 1 ? "Ace" : card.rank === 11 ? "Jack" : card.rank === 12 ? "Queen" : card.rank === 13 ? "King" : String(card.rank);
  return `${rank} of ${card.suit}`;
}
