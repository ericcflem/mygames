export const SUITS = ["purple", "green", "red", "yellow"] as const;
export type Suit = (typeof SUITS)[number];
export const RANKS = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14] as const;
export type Rank = (typeof RANKS)[number];

export type SuitCard = { id: number; kind: "suit"; suit: Suit; rank: Rank };
export type BirdCard = { id: number; kind: "bird" };
export type RavenCard = SuitCard | BirdCard;

export const YOU = 0;
export const LEFT = 1;
export const PARTNER = 2;
export const RIGHT = 3;
export type Seat = 0 | 1 | 2 | 3;

export const SEAT_LABEL = ["You", "Left", "Partner", "Right"] as const;
export const WIN_SCORE = 300;
export const MIN_BID = 70;
export const MAX_BID = 120;

export function teamOf(seat: Seat): 0 | 1 {
  return seat % 2 === 0 ? 0 : 1;
}

export function nextSeat(seat: Seat): Seat {
  return ((seat + 1) % 4) as Seat;
}

export function nextBidder(passed: boolean[], from: Seat): Seat | null {
  let s = nextSeat(from);
  for (let i = 0; i < 4; i++) {
    if (!passed[s]) return s;
    s = nextSeat(s);
  }
  return null;
}

export function bidSettled(passed: boolean[], bidder: Seat | null, bid: number) {
  if (!bid || bidder == null) return false;
  return ([0, 1, 2, 3] as Seat[]).every((p) => p === bidder || Boolean(passed[p]));
}

export function makeDeck(): RavenCard[] {
  const deck: RavenCard[] = [];
  let id = 0;
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ id: id++, kind: "suit", suit, rank });
    }
  }
  deck.push({ id: id, kind: "bird" });
  return deck;
}

export function shuffle<T>(items: T[], rand = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function deal(rand = Math.random) {
  const deck = shuffle(makeDeck(), rand);
  const hands: RavenCard[][] = [[], [], [], []];
  let i = 0;
  for (let r = 0; r < 9; r++) {
    for (let p = 0; p < 4; p++) hands[p]!.push(deck[i++]!);
  }
  const nest = deck.slice(i);
  return { hands, nest };
}

export function cardPoints(c: RavenCard) {
  if (c.kind === "bird") return 20;
  if (c.rank === 14 || c.rank === 10) return 10;
  if (c.rank === 5) return 5;
  return 0;
}

export function pilePoints(cards: RavenCard[]) {
  return cards.reduce((s, c) => s + cardPoints(c), 0);
}

export function suitOf(c: RavenCard, trump: Suit): Suit {
  return c.kind === "bird" ? trump : c.suit;
}

export function isTrump(c: RavenCard, trump: Suit) {
  return c.kind === "bird" || c.suit === trump;
}

export function sortHand(cards: RavenCard[], trump: Suit | null) {
  const order: Record<Suit, number> = { green: 0, purple: 1, red: 2, yellow: 3 };
  if (trump) {
    order[trump] = -1;
  }
  return cards.slice().sort((a, b) => {
    if (a.kind === "bird") return -1;
    if (b.kind === "bird") return 1;
    const sa = order[a.suit] ?? 0;
    const sb = order[b.suit] ?? 0;
    if (sa !== sb) return sa - sb;
    return a.rank - b.rank;
  });
}

export function leadSuit(lead: RavenCard, trump: Suit): Suit {
  return lead.kind === "bird" ? trump : lead.suit;
}

export function power(c: RavenCard, trump: Suit, led: Suit) {
  if (c.kind === "bird") return 1000;
  if (c.suit === trump) return 100 + c.rank;
  if (c.suit === led) return c.rank;
  return 0;
}

export function legalPlays(hand: RavenCard[], lead: RavenCard | null, trump: Suit | null): RavenCard[] {
  if (!lead || !trump) return hand.slice();
  const bird = hand.find((c) => c.kind === "bird") ?? null;
  const led = leadSuit(lead, trump);
  const follow = hand.filter((c) => c.kind === "suit" && c.suit === led);
  const otherTrump = hand.filter((c) => c.kind === "suit" && c.suit === trump);
  if (led === trump) {
    if (otherTrump.length) return bird ? [...otherTrump, bird] : otherTrump;
    if (bird) return [bird];
    return hand.slice();
  }
  if (follow.length) return bird ? [...follow, bird] : follow;
  return hand.slice();
}

export function trickWinner(plays: { seat: Seat; card: RavenCard }[], trump: Suit) {
  const led = leadSuit(plays[0]!.card, trump);
  let best = plays[0]!;
  let bestP = power(best.card, trump, led);
  for (let i = 1; i < plays.length; i++) {
    const p = power(plays[i]!.card, trump, led);
    if (p > bestP) {
      best = plays[i]!;
      bestP = p;
    }
  }
  return best.seat;
}

function lowestLegal(hand: RavenCard[], lead: RavenCard | null, trump: Suit): RavenCard {
  const legal = legalPlays(hand, lead, trump);
  const led = lead ? leadSuit(lead, trump) : trump;
  return legal.slice().sort((a, b) => power(a, trump, led) - power(b, trump, led))[0]!;
}

function pickForClaim(
  seat: Seat,
  hand: RavenCard[],
  trick: { seat: Seat; card: RavenCard }[],
  trump: Suit,
): RavenCard {
  const lead = trick[0]?.card ?? null;
  const legal = legalPlays(hand, lead, trump);
  const led = lead ? leadSuit(lead, trump) : trump;
  const ranked = legal.slice().sort((a, b) => power(b, trump, led) - power(a, trump, led));
  if (seat === YOU) return lowestLegal(hand, lead, trump);
  const us = teamOf(seat) === 0;
  if (trick.length) {
    const now = trickWinner(trick, trump);
    const weWin = teamOf(now) === 0;
    if (us) {
      if (weWin) return ranked[ranked.length - 1]!;
      for (const c of ranked) {
        if (teamOf(trickWinner([...trick, { seat, card: c }], trump)) === 0) return c;
      }
      return ranked[ranked.length - 1]!;
    }
    if (!weWin) return ranked[ranked.length - 1]!;
    for (const c of ranked) {
      if (teamOf(trickWinner([...trick, { seat, card: c }], trump)) === 1) return c;
    }
    return ranked[ranked.length - 1]!;
  }
  if (us) return ranked[0]!;
  return ranked[0]!;
}

function playOutClaim(
  hands: RavenCard[][],
  trick: { seat: Seat; card: RavenCard }[],
  trump: Suit,
  toAct: Seat,
  first: RavenCard | null,
): boolean {
  const h = hands.map((x) => x.slice());
  let t = trick.map((x) => ({ ...x }));
  let act = toAct;
  let used = false;
  let guard = 48;
  while (guard-- > 0) {
    if (h.every((x) => x.length === 0) && t.length === 0) return true;
    if (h[act]!.length === 0) return false;
    let card: RavenCard;
    if (!used && act === YOU && first) {
      card = first;
      used = true;
    } else {
      card = pickForClaim(act, h[act]!, t, trump);
    }
    h[act] = h[act]!.filter((c) => c.id !== card.id);
    t = [...t, { seat: act, card }];
    act = nextSeat(act);
    if (t.length === 4) {
      const w = trickWinner(t, trump);
      if (teamOf(w) !== 0) return false;
      t = [];
      act = w;
    }
  }
  return false;
}

/** True when you won the bid and every remaining trick is ours no matter which legal card you play now. */
export function canClaimRest(opts: {
  hands: RavenCard[][];
  trick: { seat: Seat; card: RavenCard }[];
  trump: Suit | null;
  toAct: Seat;
  bidder: Seat | null;
}): boolean {
  const { hands, trick, trump, toAct, bidder } = opts;
  if (bidder !== YOU || toAct !== YOU || !trump) return false;
  if (!hands[YOU]?.length) return false;
  const legal = legalPlays(hands[YOU]!, trick[0]?.card ?? null, trump);
  if (!legal.length) return false;
  return legal.every((c) => playOutClaim(hands, trick, trump, toAct, c));
}

export function scoreRound(opts: {
  bid: number;
  bidder: Seat;
  captured: [RavenCard[], RavenCard[]];
}): { us: number; them: number; made: boolean; raw: [number, number] } {
  const raw: [number, number] = [pilePoints(opts.captured[0]), pilePoints(opts.captured[1])];
  const bidTeam = teamOf(opts.bidder);
  const made = raw[bidTeam] >= opts.bid;
  const us = bidTeam === 0 ? (made ? raw[0] : -opts.bid) : raw[0];
  const them = bidTeam === 1 ? (made ? raw[1] : -opts.bid) : raw[1];
  return { us, them, made, raw };
}

function suitLen(hand: RavenCard[], suit: Suit) {
  return hand.filter((c) => c.kind === "suit" && c.suit === suit).length;
}

function hasRank(hand: RavenCard[], suit: Suit, rank: Rank) {
  return hand.some((c) => c.kind === "suit" && c.suit === suit && c.rank === rank);
}

function trumpShape(hand: RavenCard[], suit: Suit) {
  const len = suitLen(hand, suit);
  const bird = hand.some((c) => c.kind === "bird");
  const top = ([14, 13, 12] as Rank[]).filter((r) => hasRank(hand, suit, r)).length;
  const high = top + (bird ? 1 : 0);
  return { len, bird, top, high };
}

export function estimateBid(hand: RavenCard[]): { suit: Suit; value: number } {
  let best: Suit = "green";
  let bestV = -Infinity;
  for (const suit of SUITS) {
    const { len, bird, high } = trumpShape(hand, suit);
    let v = len * 10;
    if (bird) v += 30;
    for (const c of hand) {
      if (c.kind !== "suit") continue;
      if (c.suit === suit) {
        if (c.rank === 14) v += 22;
        else if (c.rank === 13) v += 16;
        else if (c.rank === 12) v += 10;
        else if (c.rank === 11) v += 6;
        else v += Math.max(0, c.rank - 8);
        if (c.rank === 10) v += 8;
        if (c.rank === 5) v += 4;
      } else if (c.rank === 14) v += 6;
    }
    if (len >= 5 && high >= 2) v += 12;
    if (len >= 6) v += 16;
    if (len >= 7) v += 22;
    const maxOffTop = hand
      .filter((c): c is SuitCard => c.kind === "suit" && c.suit === suit)
      .reduce((m, c) => Math.max(m, c.rank), 0);
    if (len <= 4 && maxOffTop <= 10) v -= 18;
    if (v > bestV) {
      bestV = v;
      best = suit;
    }
  }
  return { suit: best, value: bestV };
}

function biddingFeatures(hand: RavenCard[]) {
  const { suit } = estimateBid(hand);
  const { len, bird, high } = trumpShape(hand, suit);
  const aces = hand.filter((c) => c.kind === "suit" && c.rank === 14).length;
  const goodTrump = (len >= 5 && high >= 2) || len >= 6;
  const voidish = SUITS.filter((s) => {
    if (s === suit) return false;
    const n = suitLen(hand, s);
    if (n > 2) return false;
    return !hand.some((c) => c.kind === "suit" && c.suit === s && (c.rank === 14 || c.rank === 10 || c.rank === 5));
  }).length;
  let n = 0;
  if (goodTrump) n += 1;
  if (bird) n += 1;
  if (aces >= 2) n += 1;
  if (voidish >= 1) n += 1;
  if (len >= 7) n += 1;
  return { n, suit, len, high, bird };
}

export function botBid(hand: RavenCard[], current: number, partnerHigh: boolean, partnerPassed = false): number | 0 {
  const { n, len, high } = biddingFeatures(hand);
  let want = 0;
  if (n >= 2) want = 70 + (n - 2) * 5;
  if (n >= 4) want = Math.max(want, 85);
  if (n >= 5) want = Math.max(want, 95);

  if (partnerHigh) {
    if (current <= 100 && n >= 3) want = Math.max(want, current + 5);
    else if (current > 100 && len >= 7 && high >= 3) want = Math.max(want, current + 5);
    else return 0;
  }

  if (want <= current) {
    if (partnerPassed && current > 0 && current < 100 && n >= 1) want = current + 5;
    else return 0;
  }

  const next = current ? current + 5 : MIN_BID;
  if (next > MAX_BID) return 0;
  return next;
}

export function botTrump(hand: RavenCard[]): Suit {
  return estimateBid(hand).suit;
}

export function botDiscard(hand: RavenCard[], trump: Suit): RavenCard[] {
  const scored = hand.map((c, i) => {
    if (c.kind === "bird") return { c, i, keep: 10000 };
    if (c.suit === trump) return { c, i, keep: 800 + c.rank + (cardPoints(c) ? 40 : 0) };
    const len = suitLen(hand, c.suit);
    let keep = c.rank;
    if (len <= 2) keep -= 50;
    if (len === 1) keep -= 20;
    if (len <= 2 && cardPoints(c)) keep -= 30;
    if (len === 1 && c.rank === 14) keep -= 18;
    if (len >= 3 && c.rank === 14) keep += 45;
    if (len >= 3 && c.rank >= 12) keep += 22;
    if (len >= 4) keep += 10;
    return { c, i, keep };
  });
  scored.sort((a, b) => a.keep - b.keep || a.i - b.i);
  return scored.slice(0, 5).map((s) => s.c);
}

function holdBird(cards: RavenCard[]) {
  const rest = cards.filter((c) => c.kind !== "bird");
  return rest.length ? rest : cards;
}

function lowest(cards: RavenCard[]) {
  const pool = holdBird(cards);
  return pool.slice().sort((a, b) => {
    const pa = a.kind === "bird" ? 10000 : cardPoints(a) * 10 + a.rank;
    const pb = b.kind === "bird" ? 10000 : cardPoints(b) * 10 + b.rank;
    return pa - pb;
  })[0]!;
}

function cheapestWin(cards: RavenCard[], trump: Suit, led: Suit, toBeat: number) {
  const winners = holdBird(cards)
    .filter((c) => power(c, trump, led) > toBeat)
    .sort((a, b) => power(a, trump, led) - power(b, trump, led));
  return winners[0] ?? null;
}

export function botPlay(
  hand: RavenCard[],
  lead: RavenCard | null,
  trick: { seat: Seat; card: RavenCard }[],
  trump: Suit,
  seat: Seat,
  weBid: boolean,
  extra?: { isBidder?: boolean; bid?: number; ourTaken?: number },
): RavenCard {
  const legal = legalPlays(hand, lead, trump);
  if (legal.length === 1) return legal[0]!;
  const isBidder = extra?.isBidder ?? weBid;
  const bid = extra?.bid ?? 0;
  const ourTaken = extra?.ourTaken ?? 0;
  const madeEnough = weBid && bid > 0 && ourTaken >= bid;

  if (!lead) {
    const trumpCards = legal.filter((c): c is SuitCard => c.kind === "suit" && c.suit === trump);
    if (isBidder && trumpCards.length && hand.length > 1) {
      return trumpCards.slice().sort((a, b) => b.rank - a.rank)[0]!;
    }
    const off = legal.filter((c) => !isTrump(c, trump));
    if (weBid && !isBidder) {
      const ace = off.find((c) => c.kind === "suit" && c.rank === 14);
      if (ace) return ace;
    }
    if (off.length) {
      if (weBid) {
        const ace = off.find((c) => c.kind === "suit" && c.rank === 14);
        if (ace) return ace;
      }
      return lowest(off);
    }
    return lowest(legal);
  }

  const led = leadSuit(lead, trump);
  let bestP = -1;
  let winnerSeat: Seat = trick[0]!.seat;
  for (const p of trick) {
    const v = power(p.card, trump, led);
    if (v > bestP) {
      bestP = v;
      winnerSeat = p.seat;
    }
  }
  const partnerWinning = teamOf(winnerSeat) === teamOf(seat);
  const remaining = 4 - trick.length - 1;
  const trickPts = trick.reduce((s, p) => s + cardPoints(p.card), 0);
  const locked = partnerWinning && (bestP >= 1000 || remaining === 0);

  if (locked) {
    const counters = legal
      .filter((c): c is SuitCard => c.kind === "suit" && cardPoints(c) > 0)
      .sort((a, b) => cardPoints(a) - cardPoints(b) || a.rank - b.rank);
    if (counters.length) return counters[0]!;
    return lowest(legal);
  }

  if (partnerWinning) {
    const dump = legal.filter((c) => c.kind !== "bird" && cardPoints(c) === 0);
    if (dump.length) return lowest(dump);
    return lowest(legal);
  }

  if (madeEnough && trickPts < 10) {
    const dump = legal.filter((c) => c.kind !== "bird" && !isTrump(c, trump));
    if (dump.length) return lowest(dump);
  }

  if (isBidder && hand.length <= 2 && trickPts < 10) {
    const save = legal.filter((c) => c.kind !== "bird" && !isTrump(c, trump));
    if (save.length) return lowest(save);
  }

  const win = cheapestWin(legal, trump, led, bestP);
  if (win) return win;
  if (remaining === 0 && !partnerWinning) {
    const birdCard = legal.find((c) => c.kind === "bird");
    if (birdCard && power(birdCard, trump, led) > bestP && (trickPts >= 5 || hand.length === 1)) return birdCard;
  }
  const dump = legal.filter((c) => c.kind !== "bird" && cardPoints(c) === 0);
  return lowest(dump.length ? dump : legal);
}

