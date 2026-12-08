export const HUES = ["red", "yellow", "green", "blue"] as const;
export type Hue = (typeof HUES)[number];

export const NUM_RANKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const ACTION_RANKS = ["skip", "reverse", "draw2"] as const;
export type NumRank = (typeof NUM_RANKS)[number];
export type ActionRank = (typeof ACTION_RANKS)[number];
export type WildRank = "wild" | "wild4";
export type Rank = NumRank | ActionRank | WildRank;

export type ColorCard = {
  id: number;
  color: Hue | null;
  rank: Rank;
};

export type Seat = 0 | 1 | 2 | 3;
export type PlayerCount = 2 | 3 | 4;

export type Challenge = {
  from: Seat;
  victim: Seat;
  priorColor: Hue;
};

export type ColorTable = {
  players: PlayerCount;
  hands: ColorCard[][];
  draw: ColorCard[];
  discard: ColorCard[];
  color: Hue;
  toAct: Seat;
  dir: 1 | -1;
  drawnId: number | null;
  choosing: boolean;
  winner: Seat | null;
  scores: number[];
  matchScores: number[];
  matchWinner: Seat | null;
  calledUno: boolean[];
  challenge: Challenge | null;
  note: string;
};

export const YOU: Seat = 0;
export const HAND_SIZE = 7;
export const MATCH_GOAL = 500;

export const SEAT_NAMES: Record<PlayerCount, string[]> = {
  2: ["You", "Computer"],
  3: ["You", "Left", "Right"],
  4: ["You", "Left", "Across", "Right"],
};

export function seatName(players: PlayerCount, seat: Seat): string {
  return SEAT_NAMES[players][seat] ?? `Seat ${seat + 1}`;
}

export const HUE_LABEL: Record<Hue, string> = {
  red: "Red",
  yellow: "Yellow",
  green: "Green",
  blue: "Blue",
};

export function rankLabel(rank: Rank): string {
  if (rank === "skip") return "Skip";
  if (rank === "reverse") return "Reverse";
  if (rank === "draw2") return "Draw two";
  if (rank === "wild") return "Wild";
  if (rank === "wild4") return "Wild draw four";
  return String(rank);
}

export function cardLabel(card: ColorCard): string {
  if (card.rank === "wild" || card.rank === "wild4") return rankLabel(card.rank);
  return `${HUE_LABEL[card.color!]} ${rankLabel(card.rank)}`;
}

export function faceKey(card: ColorCard): string {
  if (card.rank === "wild" || card.rank === "wild4") return card.rank;
  return `${card.color}-${card.rank}`;
}

export function cloneCard(c: ColorCard): ColorCard {
  return { id: c.id, color: c.color, rank: c.rank };
}

function zeros(n: number): number[] {
  return Array.from({ length: n }, () => 0);
}

function flags(n: number, value = false): boolean[] {
  return Array.from({ length: n }, () => value);
}

export function cloneTable(t: ColorTable): ColorTable {
  return {
    players: t.players,
    hands: t.hands.map((h) => h.map(cloneCard)),
    draw: t.draw.map(cloneCard),
    discard: t.discard.map(cloneCard),
    color: t.color,
    toAct: t.toAct,
    dir: t.dir,
    drawnId: t.drawnId,
    choosing: t.choosing,
    winner: t.winner,
    scores: t.scores.slice(),
    matchScores: (t.matchScores ?? zeros(t.players)).slice(),
    matchWinner: t.matchWinner ?? null,
    calledUno: (t.calledUno ?? flags(t.players)).slice(),
    challenge: t.challenge ? { ...t.challenge } : null,
    note: t.note ?? "",
  };
}

function fisherYates<T>(items: T[], rand: () => number): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

export function makeDeck(): ColorCard[] {
  const cards: ColorCard[] = [];
  let id = 1;
  for (const color of HUES) {
    cards.push({ id: id++, color, rank: 0 });
    for (let n = 1; n <= 9; n++) {
      cards.push({ id: id++, color, rank: n as NumRank });
      cards.push({ id: id++, color, rank: n as NumRank });
    }
    for (const rank of ACTION_RANKS) {
      cards.push({ id: id++, color, rank });
      cards.push({ id: id++, color, rank });
    }
  }
  for (let i = 0; i < 4; i++) cards.push({ id: id++, color: null, rank: "wild" });
  for (let i = 0; i < 4; i++) cards.push({ id: id++, color: null, rank: "wild4" });
  return cards;
}

export function cardPoints(card: ColorCard): number {
  if (typeof card.rank === "number") return card.rank;
  if (card.rank === "wild" || card.rank === "wild4") return 50;
  return 20;
}

export function handPoints(hand: ColorCard[]): number {
  return hand.reduce((sum, c) => sum + cardPoints(c), 0);
}

export function topOf(t: ColorTable): ColorCard {
  return t.discard[t.discard.length - 1]!;
}

export function nextSeat(t: ColorTable, from: Seat = t.toAct): Seat {
  const n = t.players;
  return ((((from + t.dir) % n) + n) % n) as Seat;
}

function skipSeat(t: ColorTable, from: Seat = t.toAct): Seat {
  return nextSeat(t, nextSeat(t, from));
}

function hasColor(hand: ColorCard[], color: Hue, exceptId?: number): boolean {
  return hand.some((c) => c.id !== exceptId && c.color === color);
}

/** True when a Wild Draw Four would be legal (no card of the current color). */
export function wild4Honest(hand: ColorCard[], color: Hue, exceptId?: number): boolean {
  return !hasColor(hand, color, exceptId);
}

export function isLegal(card: ColorCard, t: ColorTable, hand: ColorCard[]): boolean {
  if (t.winner != null || t.choosing || t.challenge) return false;
  if (t.drawnId != null && card.id !== t.drawnId) return false;
  if (card.rank === "wild" || card.rank === "wild4") return true;
  if (card.color === t.color) return true;
  return card.rank === topOf(t).rank;
}

export function legalCards(hand: ColorCard[], t: ColorTable): ColorCard[] {
  return hand.filter((c) => isLegal(c, t, hand));
}

export function sortHand(hand: ColorCard[]): ColorCard[] {
  const hueAt = (c: ColorCard) => (c.color == null ? 4 : HUES.indexOf(c.color));
  const rankAt = (c: ColorCard) => {
    if (typeof c.rank === "number") return c.rank;
    if (c.rank === "skip") return 10;
    if (c.rank === "reverse") return 11;
    if (c.rank === "draw2") return 12;
    if (c.rank === "wild") return 13;
    return 14;
  };
  return hand.slice().sort((a, b) => hueAt(a) - hueAt(b) || rankAt(a) - rankAt(b) || a.id - b.id);
}

function refillDraw(t: ColorTable, rand: () => number) {
  if (t.draw.length > 0) return;
  if (t.discard.length <= 1) return;
  const top = t.discard[t.discard.length - 1]!;
  t.draw = fisherYates(t.discard.slice(0, -1), rand);
  t.discard = [top];
}

function takeOne(t: ColorTable, rand: () => number): ColorCard | null {
  refillDraw(t, rand);
  const card = t.draw.pop();
  return card ?? null;
}

function give(t: ColorTable, seat: Seat, n: number, rand: () => number) {
  for (let i = 0; i < n; i++) {
    const card = takeOne(t, rand);
    if (!card) break;
    t.hands[seat]!.push(card);
  }
  if (t.hands[seat]!.length !== 1) t.calledUno[seat] = false;
}

function who(t: ColorTable, seat: Seat): string {
  return seatName(t.players, seat);
}

function tallyWin(t: ColorTable, winner: Seat) {
  t.winner = winner;
  t.choosing = false;
  t.drawnId = null;
  t.challenge = null;
  t.scores = t.hands.map((h, i) => (i === winner ? 0 : handPoints(h)));
  const earned = t.scores.reduce((a, b) => a + b, 0);
  const match = (t.matchScores ?? zeros(t.players)).slice();
  match[winner] = (match[winner] ?? 0) + earned;
  t.matchScores = match;
  t.matchWinner = match[winner]! >= MATCH_GOAL ? winner : null;
  t.note = t.matchWinner != null ? `${who(t, winner)} wins the match` : `${who(t, winner)} wins the round`;
}

function applyAction(t: ColorTable, card: ColorCard, from: Seat, rand: () => number, priorColor?: Hue) {
  if (card.rank === "skip") {
    const victim = nextSeat(t, from);
    t.toAct = skipSeat(t, from);
    t.note = `${who(t, from)} skips ${who(t, victim)}`;
    return;
  }
  if (card.rank === "reverse") {
    t.dir = t.dir === 1 ? -1 : 1;
    t.toAct = t.players === 2 ? skipSeat(t, from) : nextSeat(t, from);
    t.note = t.players === 2 ? `${who(t, from)} reverses — extra turn` : `${who(t, from)} reverses`;
    return;
  }
  if (card.rank === "draw2") {
    const victim = nextSeat(t, from);
    give(t, victim, 2, rand);
    t.toAct = skipSeat(t, from);
    t.note = `${who(t, victim)} draws two`;
    return;
  }
  if (card.rank === "wild4") {
    const victim = nextSeat(t, from);
    t.challenge = { from, victim, priorColor: priorColor ?? t.color };
    t.toAct = victim;
    t.note = `${who(t, from)} plays Wild Draw Four`;
    return;
  }
  t.toAct = nextSeat(t, from);
}

function pullFromHand(t: ColorTable, seat: Seat, cardId: number): ColorCard | null {
  const hand = t.hands[seat]!;
  const idx = hand.findIndex((c) => c.id === cardId);
  if (idx < 0) return null;
  return hand.splice(idx, 1)[0] ?? null;
}

function afterPlay(t: ColorTable, seat: Seat, played: ColorCard, rand: () => number) {
  if (t.hands[seat]!.length !== 1) t.calledUno[seat] = false;
  if (t.hands[seat]!.length === 0) {
    if (played.rank === "draw2") give(t, nextSeat(t, seat), 2, rand);
    if (played.rank === "wild4") give(t, nextSeat(t, seat), 4, rand);
    tallyWin(t, seat);
    return;
  }
  applyAction(t, played, seat, rand);
}

export function playCard(t: ColorTable, cardId: number, rand: () => number = Math.random, chosen?: Hue): ColorTable | null {
  if (t.winner != null || t.choosing || t.challenge) return null;
  const seat = t.toAct;
  const hand = t.hands[seat]!;
  const card = hand.find((c) => c.id === cardId);
  if (!card || !isLegal(card, t, hand)) return null;
  const wild = card.rank === "wild" || card.rank === "wild4";
  if (wild && chosen == null && hand.length > 1) {
    const next = cloneTable(t);
    const played = pullFromHand(next, seat, cardId)!;
    next.discard.push(played);
    next.drawnId = null;
    next.choosing = true;
    next.note = `${who(next, seat)} plays ${rankLabel(played.rank)}`;
    if (next.hands[seat]!.length !== 1) next.calledUno[seat] = false;
    return next;
  }
  if (wild && chosen == null && hand.length === 1) {
    const next = cloneTable(t);
    const played = pullFromHand(next, seat, cardId)!;
    next.discard.push(played);
    if (played.rank === "wild4") give(next, nextSeat(next, seat), 4, rand);
    tallyWin(next, seat);
    return next;
  }
  if (wild && chosen && !HUES.includes(chosen)) return null;
  const next = cloneTable(t);
  const priorColor = next.color;
  const played = pullFromHand(next, seat, cardId)!;
  next.discard.push(played);
  next.drawnId = null;
  if (played.color) next.color = played.color;
  else if (chosen) next.color = chosen;
  if (played.rank === "wild4") {
    next.color = chosen ?? next.color;
    if (next.hands[seat]!.length === 0) {
      give(next, nextSeat(next, seat), 4, rand);
      tallyWin(next, seat);
      return next;
    }
    next.challenge = { from: seat, victim: nextSeat(next, seat), priorColor };
    next.toAct = next.challenge.victim;
    next.calledUno[seat] = next.hands[seat]!.length === 1 ? next.calledUno[seat] : false;
    next.note = `${who(next, seat)} plays Wild Draw Four`;
    return next;
  }
  afterPlay(next, seat, played, rand);
  return next;
}

export function chooseColor(t: ColorTable, hue: Hue, rand: () => number = Math.random): ColorTable | null {
  if (!t.choosing || t.winner != null) return null;
  const next = cloneTable(t);
  const priorColor = next.color;
  next.choosing = false;
  next.color = hue;
  const opening = next.discard.length === 1 && next.hands.every((h) => h.length === HAND_SIZE);
  if (opening) {
    next.toAct = YOU;
    next.note = `Color is ${HUE_LABEL[hue]}`;
    return next;
  }
  const seat = next.toAct;
  if (next.hands[seat]!.length === 0) {
    if (topOf(next).rank === "wild4") give(next, nextSeat(next, seat), 4, rand);
    tallyWin(next, seat);
    return next;
  }
  applyAction(next, topOf(next), seat, rand, priorColor);
  return next;
}

export function drawCard(t: ColorTable, rand: () => number = Math.random): ColorTable | null {
  if (t.winner != null || t.choosing || t.challenge) return null;
  if (t.drawnId != null) return null;
  const seat = t.toAct;
  const next = cloneTable(t);
  const card = takeOne(next, rand);
  if (!card) {
    next.toAct = nextSeat(next);
    next.note = "Draw pile is empty";
    return next;
  }
  next.hands[seat]!.push(card);
  next.calledUno[seat] = false;
  if (isLegal(card, next, next.hands[seat]!)) {
    next.drawnId = card.id;
    next.note = `${who(next, seat)} draws`;
    return next;
  }
  next.drawnId = null;
  next.toAct = nextSeat(next);
  next.note = `${who(next, seat)} draws`;
  return next;
}

export function keepDrawn(t: ColorTable): ColorTable | null {
  if (t.drawnId == null || t.winner != null || t.choosing) return null;
  const next = cloneTable(t);
  next.drawnId = null;
  next.toAct = nextSeat(next);
  return next;
}

export function canCallUno(t: ColorTable, seat: Seat = YOU): boolean {
  if (t.winner != null) return false;
  const n = t.hands[seat]?.length ?? 0;
  if (n !== 1 && n !== 2) return false;
  return !t.calledUno[seat];
}

export function callUno(t: ColorTable, seat: Seat): ColorTable | null {
  if (t.winner != null) return null;
  const n = t.hands[seat]?.length ?? 0;
  if (n !== 1 && n !== 2) return null;
  const next = cloneTable(t);
  next.calledUno[seat] = true;
  next.note = `${who(next, seat)} says One`;
  return next;
}

export function catchableSeats(t: ColorTable, catcher: Seat): Seat[] {
  if (t.winner != null) return [];
  const out: Seat[] = [];
  for (let i = 0; i < t.players; i++) {
    const seat = i as Seat;
    if (seat === catcher) continue;
    if (t.hands[seat]!.length === 1 && !t.calledUno[seat]) out.push(seat);
  }
  return out;
}

export function catchUno(t: ColorTable, catcher: Seat, target: Seat, rand: () => number = Math.random): ColorTable | null {
  if (catcher === target || t.winner != null) return null;
  if (t.hands[target]!.length !== 1 || t.calledUno[target]) return null;
  const next = cloneTable(t);
  give(next, target, 2, rand);
  next.calledUno[target] = false;
  next.note = `${who(next, catcher)} caught ${who(next, target)}`;
  return next;
}

export function canChallenge(t: ColorTable, seat: Seat = YOU): boolean {
  return t.challenge != null && t.challenge.victim === seat && t.winner == null && !t.choosing;
}

export function takeDrawFour(t: ColorTable, rand: () => number = Math.random): ColorTable | null {
  if (!t.challenge || t.winner != null) return null;
  const next = cloneTable(t);
  const { victim } = next.challenge!;
  give(next, victim, 4, rand);
  next.challenge = null;
  next.toAct = nextSeat(next, victim);
  next.note = `${who(next, victim)} draws four`;
  return next;
}

export function challengeDrawFour(t: ColorTable, rand: () => number = Math.random): ColorTable | null {
  if (!t.challenge || t.winner != null) return null;
  const next = cloneTable(t);
  const { from, victim, priorColor } = next.challenge!;
  next.challenge = null;
  const guilty = hasColor(next.hands[from]!, priorColor);
  if (guilty) {
    give(next, from, 4, rand);
    next.toAct = victim;
    next.note = `${who(next, from)} had ${HUE_LABEL[priorColor]} — draws four`;
    return next;
  }
  give(next, victim, 6, rand);
  next.toAct = nextSeat(next, victim);
  next.note = `Challenge lost — ${who(next, victim)} draws six`;
  return next;
}

function majorityColor(hand: ColorCard[], avoid?: Hue): Hue {
  const counts: Record<Hue, number> = { red: 0, yellow: 0, green: 0, blue: 0 };
  for (const c of hand) {
    if (c.color) counts[c.color] += 1;
  }
  let best: Hue = "red";
  let n = -1;
  for (const hue of HUES) {
    if (hue === avoid && hand.some((c) => c.color && c.color !== avoid)) continue;
    if (counts[hue] > n) {
      best = hue;
      n = counts[hue];
    }
  }
  return best;
}

function playValue(card: ColorCard, t: ColorTable): number {
  const me = t.toAct;
  const next = nextSeat(t);
  const after = nextSeat(t, next);
  const nextLen = t.hands[next]!.length;
  const afterLen = t.hands[after]!.length;
  const mine = t.hands[me]!.length;
  const threat = Math.min(...t.hands.filter((_, i) => i !== me).map((h) => h.length));

  if (mine === 1) return 200;

  if (threat <= 2) {
    if (card.rank === "wild4") return 96;
    if (card.rank === "draw2") return 94;
    if (card.rank === "skip") return nextLen <= 2 ? 90 : 55;
    if (card.rank === "reverse") {
      if (t.players > 2 && afterLen <= 1 && nextLen > 1) return 92;
      return nextLen <= 2 ? 88 : 52;
    }
    if (card.rank === "wild") return 78;
  }

  if (card.rank === "wild4") return mine <= 2 ? 42 : 7;
  if (card.rank === "wild") return mine <= 2 ? 36 : 8;
  if (card.rank === "draw2") return 30 + (nextLen <= 3 ? 22 : 0);
  if (card.rank === "skip") return 26 + (nextLen <= 3 ? 16 : 0);
  if (card.rank === "reverse") return 25 + (nextLen <= 3 ? 14 : 0);

  let v = 10 + (card.rank as number);
  if (card.color !== t.color) v += nextLen <= 3 ? 10 : 4;
  if (card.color === t.color && nextLen > 3) v += 3;
  return v;
}

function cpuColor(t: ColorTable, exceptId?: number): Hue {
  const hand = t.hands[t.toAct]!.filter((c) => c.id !== exceptId);
  const next = nextSeat(t);
  const nextLen = t.hands[next]!.length;
  const avoid = nextLen <= 3 ? t.color : undefined;
  return majorityColor(hand, avoid);
}

export function cpuPick(t: ColorTable): { cardId: number; color?: Hue } | { draw: true } {
  const hand = t.hands[t.toAct]!;
  if (t.drawnId != null) {
    const drawn = hand.find((c) => c.id === t.drawnId);
    if (drawn && isLegal(drawn, t, hand)) {
      const color = drawn.color ? undefined : cpuColor(t, drawn.id);
      return { cardId: drawn.id, color };
    }
    return { draw: true };
  }
  const legal = legalCards(hand, t);
  if (legal.length === 0) return { draw: true };
  let best = legal[0]!;
  let score = -Infinity;
  for (const c of legal) {
    let v = playValue(c, t);
    if (c.rank === "wild4" && !wild4Honest(hand, t.color, c.id) && t.hands[nextSeat(t)]!.length > 3) {
      v -= 12;
    }
    if (v > score) {
      best = c;
      score = v;
    }
  }
  const color = best.color ? undefined : cpuColor(t, best.id);
  return { cardId: best.id, color };
}

function cpuShouldChallenge(t: ColorTable): boolean {
  if (!t.challenge) return false;
  const { from, priorColor } = t.challenge;
  const n = t.hands[from]!.length;
  if (n >= 5) return true;
  if (n <= 1) return false;
  const seen = t.discard.filter((c) => c.color === priorColor).length;
  if (seen >= 14) return false;
  if (seen <= 5 && n >= 3) return true;
  return n >= 4;
}

export function cpuTurn(t: ColorTable, rand: () => number = Math.random): ColorTable {
  if (t.winner != null) return t;
  const catcher: Seat = t.toAct === YOU ? 1 : t.toAct;
  const caught = catchableSeats(t, catcher);
  if (caught.length) {
    const target = caught.includes(YOU) ? YOU : caught[0]!;
    return catchUno(t, catcher, target, rand) ?? t;
  }
  if (t.toAct === YOU) return t;
  const me = t.toAct;
  if (t.challenge && t.challenge.victim === me) {
    return cpuShouldChallenge(t) ? (challengeDrawFour(t, rand) ?? t) : (takeDrawFour(t, rand) ?? t);
  }
  if (t.choosing) {
    const hue = cpuColor(t);
    return chooseColor(t, hue, rand) ?? t;
  }
  const pick = cpuPick(t);
  if ("draw" in pick) {
    if (t.drawnId != null) return keepDrawn(t) ?? t;
    return drawCard(t, rand) ?? t;
  }
  const hand = t.hands[me]!;
  if (hand.length === 2 && rand() > 0.18) {
    const called = callUno(t, me);
    if (called) t = called;
  }
  return playCard(t, pick.cardId, rand, pick.color) ?? t;
}

function flipStart(t: ColorTable, rand: () => number) {
  let guard = 0;
  while (topOf(t).rank === "wild4" && guard++ < 16) {
    const extra = t.discard.pop()!;
    const at = Math.floor(rand() * (t.draw.length + 1));
    t.draw.splice(at, 0, extra);
    const next = takeOne(t, rand);
    if (!next) break;
    t.discard.push(next);
  }
  const top = topOf(t);
  if (top.rank === "wild") {
    t.choosing = true;
    t.toAct = YOU;
    t.note = "Opening wild — pick a color";
    return;
  }
  if (top.color) t.color = top.color;
  if (top.rank === "skip" || (top.rank === "reverse" && t.players === 2)) {
    t.toAct = 1;
    t.note = top.rank === "skip" ? "Opening skip" : "Opening reverse";
    return;
  }
  if (top.rank === "reverse") {
    t.dir = -1;
    t.toAct = YOU;
    t.note = "Opening reverse";
    return;
  }
  if (top.rank === "draw2") {
    give(t, YOU, 2, rand);
    t.toAct = 1;
    t.note = "Opening draw two";
    return;
  }
  t.toAct = YOU;
}

export function dealColors(
  players: PlayerCount = 2,
  rand: () => number = Math.random,
  matchScores?: number[],
): ColorTable {
  const n: PlayerCount = players < 3 ? 2 : players > 4 ? 4 : players;
  const deck = fisherYates(makeDeck(), rand);
  const hands: ColorCard[][] = Array.from({ length: n }, () => []);
  for (let r = 0; r < HAND_SIZE; r++) {
    for (let p = 0; p < n; p++) hands[p]!.push(deck.pop()!);
  }
  const discard: ColorCard[] = [deck.pop()!];
  const kept = matchScores && matchScores.length === n ? matchScores.slice() : zeros(n);
  const table: ColorTable = {
    players: n,
    hands,
    draw: deck,
    discard,
    color: discard[0]!.color ?? "red",
    toAct: YOU,
    dir: 1,
    drawnId: null,
    choosing: false,
    winner: null,
    scores: zeros(n),
    matchScores: kept,
    matchWinner: null,
    calledUno: flags(n),
    challenge: null,
    note: "",
  };
  flipStart(table, rand);
  return table;
}

export function nextRound(t: ColorTable, rand: () => number = Math.random): ColorTable {
  if (t.matchWinner != null) return dealColors(t.players, rand);
  return dealColors(t.players, rand, t.matchScores);
}

export function canDraw(t: ColorTable): boolean {
  if (t.winner != null || t.choosing || t.challenge || t.toAct !== YOU) return false;
  if (t.drawnId != null) return false;
  return true;
}

export function canKeep(t: ColorTable): boolean {
  return t.toAct === YOU && t.drawnId != null && t.winner == null && !t.choosing && !t.challenge;
}
