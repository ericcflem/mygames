export const HUES = ["red", "yellow", "green", "blue"] as const;
export type Hue = (typeof HUES)[number];
export type NumRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type Rank = NumRank | "wild" | "skip";

export type PhaseCard = {
  id: number;
  color: Hue | null;
  rank: Rank;
};

export type Seat = 0 | 1 | 2 | 3;
export type PlayerCount = 2 | 3 | 4;
export type Stage = "draw" | "play" | "over";

export type MeldKind = "set" | "run" | "color";
export type Meld = {
  kind: MeldKind;
  cards: PhaseCard[];
  rank: number | null;
  hue: Hue | null;
  low: number | null;
  high: number | null;
};

export type Part = { kind: MeldKind; n: number };

export type PhaseTable = {
  players: PlayerCount;
  dealer: Seat;
  toAct: Seat;
  stage: Stage;
  hands: PhaseCard[][];
  laid: Meld[][];
  phase: number[];
  scores: number[];
  skipped: boolean[];
  draw: PhaseCard[];
  discard: PhaseCard[];
  winner: Seat | null;
  matchWinner: Seat | null;
  note: string;
};

export const YOU: Seat = 0;
export const HAND_SIZE = 10;
export const PHASE_COUNT = 10;

export const SEAT_NAMES: Record<PlayerCount, string[]> = {
  2: ["You", "Computer"],
  3: ["You", "Left", "Right"],
  4: ["You", "Left", "Across", "Right"],
};

export const HUE_LABEL: Record<Hue, string> = {
  red: "Red",
  yellow: "Yellow",
  green: "Green",
  blue: "Blue",
};

export const PHASES: { parts: Part[]; label: string; short: string }[] = [
  { parts: [{ kind: "set", n: 3 }, { kind: "set", n: 3 }], label: "Two sets of 3", short: "2 sets of 3" },
  { parts: [{ kind: "set", n: 3 }, { kind: "run", n: 4 }], label: "A set of 3 and a run of 4", short: "set of 3 + run of 4" },
  { parts: [{ kind: "set", n: 4 }, { kind: "run", n: 4 }], label: "A set of 4 and a run of 4", short: "set of 4 + run of 4" },
  { parts: [{ kind: "run", n: 7 }], label: "A run of 7", short: "run of 7" },
  { parts: [{ kind: "run", n: 8 }], label: "A run of 8", short: "run of 8" },
  { parts: [{ kind: "run", n: 9 }], label: "A run of 9", short: "run of 9" },
  { parts: [{ kind: "set", n: 4 }, { kind: "set", n: 4 }], label: "Two sets of 4", short: "2 sets of 4" },
  { parts: [{ kind: "color", n: 7 }], label: "Seven of one color", short: "7 of one color" },
  { parts: [{ kind: "set", n: 5 }, { kind: "set", n: 2 }], label: "A set of 5 and a pair", short: "set of 5 + pair" },
  { parts: [{ kind: "set", n: 5 }, { kind: "set", n: 3 }], label: "A set of 5 and a set of 3", short: "set of 5 + set of 3" },
];

export function seatName(players: PlayerCount, seat: Seat): string {
  return SEAT_NAMES[players][seat] ?? `Seat ${seat + 1}`;
}

export function rankLabel(rank: Rank): string {
  if (rank === "skip") return "Skip";
  if (rank === "wild") return "Wild";
  return String(rank);
}

export function cardLabel(card: PhaseCard): string {
  if (card.rank === "wild") return "Wild";
  if (card.rank === "skip") return card.color ? `${HUE_LABEL[card.color]} skip` : "Skip";
  return `${HUE_LABEL[card.color!]} ${card.rank}`;
}

export function faceKey(card: PhaseCard): string {
  if (card.rank === "wild") return card.color ? `${card.color}-wild` : "wild";
  if (card.rank === "skip") return `${card.color}-skip`;
  return `${card.color}-${card.rank}`;
}

export function phaseInfo(n: number) {
  return PHASES[Math.min(PHASE_COUNT, Math.max(1, n)) - 1]!;
}

export function cloneCard(c: PhaseCard): PhaseCard {
  return { id: c.id, color: c.color, rank: c.rank };
}

export function cloneMeld(m: Meld): Meld {
  return {
    kind: m.kind,
    cards: m.cards.map(cloneCard),
    rank: m.rank,
    hue: m.hue,
    low: m.low,
    high: m.high,
  };
}

export function cloneTable(t: PhaseTable): PhaseTable {
  return {
    players: t.players,
    dealer: t.dealer,
    toAct: t.toAct,
    stage: t.stage,
    hands: t.hands.map((h) => h.map(cloneCard)),
    laid: t.laid.map((ms) => ms.map(cloneMeld)),
    phase: t.phase.slice(),
    scores: t.scores.slice(),
    skipped: t.skipped.slice(),
    draw: t.draw.map(cloneCard),
    discard: t.discard.map(cloneCard),
    winner: t.winner,
    matchWinner: t.matchWinner,
    note: t.note,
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

export function makeDeck(): PhaseCard[] {
  const cards: PhaseCard[] = [];
  let id = 1;
  for (const hue of HUES) {
    for (let n = 1; n <= 12; n++) {
      cards.push({ id: id++, color: hue, rank: n as NumRank });
      cards.push({ id: id++, color: hue, rank: n as NumRank });
    }
  }
  for (const hue of HUES) cards.push({ id: id++, color: hue, rank: "skip" });
  for (const hue of HUES) {
    cards.push({ id: id++, color: hue, rank: "wild" });
    cards.push({ id: id++, color: hue, rank: "wild" });
  }
  return cards;
}

export function cardPoints(c: PhaseCard): number {
  if (c.rank === "wild") return 25;
  if (c.rank === "skip") return 15;
  if (typeof c.rank === "number" && c.rank >= 10) return 10;
  return 5;
}

export type HandSort = "color" | "rank";

export function sortHand(cards: PhaseCard[], mode: HandSort = "color"): PhaseCard[] {
  const hueOrder: Record<string, number> = { red: 0, yellow: 1, green: 2, blue: 3 };
  const kind = (c: PhaseCard) => (c.rank === "wild" ? 2 : c.rank === "skip" ? 1 : 0);
  const num = (c: PhaseCard) => (typeof c.rank === "number" ? c.rank : 99);
  const hue = (c: PhaseCard) => hueOrder[c.color ?? ""] ?? 9;
  return cards.slice().sort((a, b) => {
    const dk = kind(a) - kind(b);
    if (dk) return dk;
    if (mode === "rank") {
      const dn = num(a) - num(b);
      if (dn) return dn;
      return hue(a) - hue(b) || a.id - b.id;
    }
    const dh = hue(a) - hue(b);
    if (dh) return dh;
    return num(a) - num(b) || a.id - b.id;
  });
}

function isNum(c: PhaseCard): c is PhaseCard & { rank: NumRank; color: Hue } {
  return typeof c.rank === "number" && c.color != null;
}

export function isSet(cards: PhaseCard[]): boolean {
  if (cards.length < 2) return false;
  if (cards.some((c) => c.rank === "skip")) return false;
  const naturals = cards.filter(isNum);
  if (!naturals.length) return false;
  const rank = naturals[0]!.rank;
  return naturals.every((c) => c.rank === rank);
}

export function runWindow(cards: PhaseCard[]): { hue: Hue; low: number; high: number } | null {
  if (cards.length < 2) return null;
  if (cards.some((c) => c.rank === "skip")) return null;
  const naturals = cards.filter(isNum);
  if (!naturals.length) return null;
  const hue = naturals[0]!.color;
  if (!naturals.every((c) => c.color === hue)) return null;
  const ranks = naturals.map((c) => c.rank).sort((a, b) => a - b);
  for (let i = 1; i < ranks.length; i++) if (ranks[i] === ranks[i - 1]) return null;
  const n = cards.length;
  const min = ranks[0]!;
  const max = ranks[ranks.length - 1]!;
  if (max - min + 1 > n) return null;
  const loBound = Math.max(1, max - n + 1);
  const hiBound = Math.min(min, 13 - n);
  if (loBound > hiBound) return null;
  const low = loBound;
  return { hue, low, high: low + n - 1 };
}

export function isRun(cards: PhaseCard[]): boolean {
  return runWindow(cards) != null;
}

export function isColorGroup(cards: PhaseCard[]): boolean {
  if (cards.length < 1) return false;
  if (cards.some((c) => c.rank === "skip")) return false;
  const naturals = cards.filter(isNum);
  if (!naturals.length) return false;
  const hue = naturals[0]!.color;
  return naturals.every((c) => c.color === hue);
}

export function partValid(cards: PhaseCard[], part: Part): boolean {
  if (cards.length !== part.n) return false;
  if (part.kind === "set") return isSet(cards);
  if (part.kind === "run") return isRun(cards);
  return isColorGroup(cards);
}

function eachCombo<T>(arr: T[], k: number, fn: (pick: T[]) => boolean): boolean {
  const n = arr.length;
  if (k === 0) return fn([]);
  if (k > n) return false;
  const idx = Array.from({ length: k }, (_, i) => i);
  const pick = () => idx.map((i) => arr[i]!);
  for (;;) {
    if (fn(pick())) return true;
    let i = k - 1;
    while (i >= 0 && idx[i] === n - k + i) i--;
    if (i < 0) return false;
    idx[i]! += 1;
    for (let j = i + 1; j < k; j++) idx[j] = idx[j - 1]! + 1;
  }
}

function makeMeld(cards: PhaseCard[], kind: MeldKind): Meld | null {
  if (kind === "set") {
    if (!isSet(cards)) return null;
    const nat = cards.find(isNum)!;
    return { kind, cards: cards.map(cloneCard), rank: nat.rank, hue: null, low: null, high: null };
  }
  if (kind === "run") {
    const win = runWindow(cards);
    if (!win) return null;
    return { kind, cards: cards.map(cloneCard), rank: null, hue: win.hue, low: win.low, high: win.high };
  }
  if (!isColorGroup(cards)) return null;
  const nat = cards.find(isNum)!;
  return { kind, cards: cards.map(cloneCard), rank: null, hue: nat.color, low: null, high: null };
}

export function splitPhase(cards: PhaseCard[], parts: Part[]): Meld[] | null {
  if (parts.length === 1) {
    const m = makeMeld(cards, parts[0]!.kind);
    return m && m.cards.length === parts[0]!.n ? [m] : null;
  }
  const [a, b] = parts;
  if (!a || !b) return null;
  if (cards.length !== a.n + b.n) return null;
  let found: Meld[] | null = null;
  eachCombo(cards, a.n, (pick) => {
    const m1 = makeMeld(pick, a.kind);
    if (!m1) return false;
    const ids = new Set(pick.map((c) => c.id));
    const rest = cards.filter((c) => !ids.has(c.id));
    const m2 = makeMeld(rest, b.kind);
    if (!m2) return false;
    found = [m1, m2];
    return true;
  });
  return found;
}

export function findPhase(hand: PhaseCard[], phaseNum: number): Meld[] | null {
  const spec = PHASES[phaseNum - 1];
  if (!spec) return null;
  const need = spec.parts.reduce((s, p) => s + p.n, 0);
  if (hand.length < need) return null;
  const usable = hand.filter((c) => c.rank !== "skip");
  let found: Meld[] | null = null;
  eachCombo(usable, need, (pick) => {
    const split = splitPhase(pick, spec.parts);
    if (!split) return false;
    found = split;
    return true;
  });
  return found;
}

export function canHit(meld: Meld, card: PhaseCard): boolean {
  if (card.rank === "skip") return false;
  if (meld.kind === "set") {
    if (card.rank === "wild") return true;
    return typeof card.rank === "number" && card.rank === meld.rank;
  }
  if (meld.kind === "color") {
    if (card.rank === "wild") return true;
    return card.color === meld.hue;
  }
  if (card.rank === "wild") return (meld.low ?? 1) > 1 || (meld.high ?? 12) < 12;
  if (card.color !== meld.hue || typeof card.rank !== "number") return false;
  return card.rank === (meld.low ?? 0) - 1 || card.rank === (meld.high ?? 0) + 1;
}

function applyHit(meld: Meld, card: PhaseCard): Meld {
  const next = cloneMeld(meld);
  next.cards.push(cloneCard(card));
  if (next.kind === "run") {
    if (card.rank === "wild") {
      if ((next.low ?? 1) > 1) next.low = (next.low ?? 1) - 1;
      else next.high = (next.high ?? 12) + 1;
    } else if (typeof card.rank === "number") {
      if (card.rank === (next.low ?? 0) - 1) next.low = card.rank;
      if (card.rank === (next.high ?? 0) + 1) next.high = card.rank;
    }
  }
  return next;
}

export function topOf(t: PhaseTable): PhaseCard | null {
  return t.discard[t.discard.length - 1] ?? null;
}

export function canTakeDiscard(t: PhaseTable): boolean {
  if (t.stage !== "draw" || t.winner != null) return false;
  const top = topOf(t);
  return Boolean(top && top.rank !== "skip");
}

export function canDrawPile(t: PhaseTable): boolean {
  return t.stage === "draw" && t.winner == null;
}

function takeFromHand(hand: PhaseCard[], ids: number[]): { taken: PhaseCard[]; rest: PhaseCard[] } | null {
  const want = new Set(ids);
  if (want.size !== ids.length) return null;
  const taken: PhaseCard[] = [];
  const rest: PhaseCard[] = [];
  for (const c of hand) {
    if (want.has(c.id)) {
      taken.push(c);
      want.delete(c.id);
    } else rest.push(c);
  }
  if (want.size) return null;
  return { taken, rest };
}

function refillDraw(t: PhaseTable, rand: () => number) {
  if (t.draw.length) return;
  if (t.discard.length <= 1) return;
  const top = t.discard.pop()!;
  t.draw = fisherYates(t.discard, rand);
  t.discard = [top];
}

function who(t: PhaseTable, seat: Seat): string {
  return seatName(t.players, seat);
}

function say(t: PhaseTable, seat: Seat, you: string, they: string): string {
  return seat === YOU ? you : `${who(t, seat)} ${they}`;
}

export function dealPhases(players: PlayerCount = 2, rand: () => number = Math.random, prev?: PhaseTable): PhaseTable {
  const deck = fisherYates(makeDeck(), rand);
  const hands: PhaseCard[][] = Array.from({ length: players }, () => []);
  for (let i = 0; i < HAND_SIZE; i++) {
    for (let s = 0; s < players; s++) hands[s]!.push(deck.pop()!);
  }
  const discard: PhaseCard[] = [deck.pop()!];
  const dealer = (prev ? (prev.dealer + 1) % players : players - 1) as Seat;
  const toAct = ((dealer + 1) % players) as Seat;
  const skipped = Array.from({ length: players }, () => false);
  if (discard[0]!.rank === "skip") skipped[toAct] = true;
  return {
    players,
    dealer,
    toAct,
    stage: "draw",
    hands,
    laid: Array.from({ length: players }, () => []),
    phase: prev ? prev.phase.slice() : Array.from({ length: players }, () => 1),
    scores: prev ? prev.scores.slice() : Array.from({ length: players }, () => 0),
    skipped,
    draw: deck,
    discard,
    winner: null,
    matchWinner: null,
    note: discardedSkipNote(discard[0]!, players, toAct, skipped[toAct]!),
  };
}

function discardedSkipNote(card: PhaseCard, players: PlayerCount, toAct: Seat, skipped: boolean): string {
  if (card.rank === "skip" && skipped) return `${seatName(players, toAct)} is skipped`;
  return "";
}

export function nextRound(t: PhaseTable, rand: () => number = Math.random): PhaseTable {
  return dealPhases(t.players, rand, t);
}

export function resolveSkip(t: PhaseTable): PhaseTable | null {
  if (t.winner != null || !t.skipped[t.toAct]) return null;
  const next = cloneTable(t);
  const seat = next.toAct;
  next.skipped[seat] = false;
  next.note = say(next, seat, "You were skipped", "was skipped");
  next.toAct = ((seat + 1) % next.players) as Seat;
  next.stage = "draw";
  return next;
}

export function drawPile(t: PhaseTable, rand: () => number = Math.random): PhaseTable | null {
  if (!canDrawPile(t)) return null;
  const next = cloneTable(t);
  refillDraw(next, rand);
  const card = next.draw.pop();
  if (!card) return null;
  next.hands[next.toAct]!.push(card);
  next.stage = "play";
  next.note = say(next, next.toAct, "You draw", "draws");
  return next;
}

export function drawDiscard(t: PhaseTable): PhaseTable | null {
  if (!canTakeDiscard(t)) return null;
  const next = cloneTable(t);
  const card = next.discard.pop();
  if (!card) return null;
  next.hands[next.toAct]!.push(card);
  next.stage = "play";
  next.note = say(next, next.toAct, "You take the discard", "takes the discard");
  return next;
}

export function hasLaid(t: PhaseTable, seat: Seat = t.toAct): boolean {
  return t.laid[seat]!.length > 0;
}

export function layPhase(t: PhaseTable, cardIds: number[]): PhaseTable | null {
  if (t.stage !== "play" || t.winner != null) return null;
  const seat = t.toAct;
  if (hasLaid(t, seat)) return null;
  const phaseNum = t.phase[seat]!;
  if (phaseNum > PHASE_COUNT) return null;
  const split = takeFromHand(t.hands[seat]!, cardIds);
  if (!split) return null;
  const spec = PHASES[phaseNum - 1]!;
  const melds = splitPhase(split.taken, spec.parts);
  if (!melds) return null;
  const next = cloneTable(t);
  next.hands[seat] = split.rest;
  next.laid[seat] = melds;
  next.note = say(next, seat, `You lay phase ${phaseNum}`, `lays phase ${phaseNum}`);
  if (next.hands[seat]!.length === 0) return finishRound(next, seat);
  return next;
}

export function hitMeld(t: PhaseTable, cardId: number, owner: Seat, meldIndex: number): PhaseTable | null {
  if (t.stage !== "play" || t.winner != null) return null;
  const seat = t.toAct;
  if (!hasLaid(t, seat)) return null;
  const meld = t.laid[owner]?.[meldIndex];
  if (!meld) return null;
  const split = takeFromHand(t.hands[seat]!, [cardId]);
  if (!split || split.taken.length !== 1) return null;
  const card = split.taken[0]!;
  if (!canHit(meld, card)) return null;
  const next = cloneTable(t);
  next.hands[seat] = split.rest;
  next.laid[owner]![meldIndex] = applyHit(next.laid[owner]![meldIndex]!, card);
  next.note = say(next, seat, "You hit", "hits");
  if (next.hands[seat]!.length === 0) return finishRound(next, seat);
  return next;
}

export function discardCard(t: PhaseTable, cardId: number): PhaseTable | null {
  if (t.stage !== "play" || t.winner != null) return null;
  const seat = t.toAct;
  const split = takeFromHand(t.hands[seat]!, [cardId]);
  if (!split || split.taken.length !== 1) return null;
  const card = split.taken[0]!;
  const next = cloneTable(t);
  next.hands[seat] = split.rest;
  next.discard.push(card);
  if (next.hands[seat]!.length === 0) return finishRound(next, seat);
  const nxt = ((seat + 1) % next.players) as Seat;
  if (card.rank === "skip") {
    next.skipped[nxt] = true;
    next.note = seat === YOU ? `You skip ${who(next, nxt)}` : `${who(next, seat)} skips ${who(next, nxt)}`;
  } else {
    next.note = say(next, seat, "You discard", "discards");
  }
  next.toAct = nxt;
  next.stage = "draw";
  return next;
}

function finishRound(t: PhaseTable, winner: Seat): PhaseTable {
  const next = cloneTable(t);
  next.winner = winner;
  next.stage = "over";
  for (let s = 0; s < next.players; s++) {
    if (s === winner) continue;
    let add = 0;
    for (const c of next.hands[s]!) add += cardPoints(c);
    next.scores[s]! += add;
  }
  for (let s = 0; s < next.players; s++) {
    if (next.laid[s]!.length && next.phase[s]! <= PHASE_COUNT) next.phase[s]! += 1;
  }
  const done: Seat[] = [];
  for (let s = 0; s < next.players; s++) if (next.phase[s]! > PHASE_COUNT) done.push(s as Seat);
  if (done.length) {
    done.sort((a, b) => next.scores[a]! - next.scores[b]! || (a === winner ? -1 : b === winner ? 1 : a - b));
    next.matchWinner = done[0]!;
    next.note = say(next, next.matchWinner, "You finish Ten Phases", "finishes Ten Phases");
  } else {
    next.note = say(next, winner, "You go out", "goes out");
  }
  return next;
}

export function hitTargets(t: PhaseTable, card: PhaseCard): { owner: Seat; meldIndex: number }[] {
  const out: { owner: Seat; meldIndex: number }[] = [];
  for (let s = 0; s < t.players; s++) {
    const melds = t.laid[s]!;
    for (let i = 0; i < melds.length; i++) {
      if (canHit(melds[i]!, card)) out.push({ owner: s as Seat, meldIndex: i });
    }
  }
  return out;
}

function usefulDiscard(t: PhaseTable, seat: Seat): PhaseCard {
  const hand = t.hands[seat]!;
  const laid = hasLaid(t, seat);
  const skip = hand.find((c) => c.rank === "skip");
  const threat = t.hands.some((h, i) => i !== seat && h.length <= 2 && t.laid[i]!.length);
  if (skip && threat) return skip;
  if (!laid) {
    const found = findPhase(hand, t.phase[seat]!);
    if (found) {
      const keep = new Set(found.flatMap((m) => m.cards.map((c) => c.id)));
      const extra = hand.filter((c) => !keep.has(c.id));
      if (extra.length) return extra.slice().sort((a, b) => cardPoints(b) - cardPoints(a) || (a.rank === "skip" ? -1 : 1))[0]!;
    }
  }
  const ranked = hand.slice().sort((a, b) => {
    const ua = a.rank === "wild" ? 100 : a.rank === "skip" ? (threat ? 40 : 5) : 30 - cardPoints(a);
    const ub = b.rank === "wild" ? 100 : b.rank === "skip" ? (threat ? 40 : 5) : 30 - cardPoints(b);
    return ua - ub;
  });
  return ranked[0]!;
}

function wantDiscard(t: PhaseTable, seat: Seat): boolean {
  const top = topOf(t);
  if (!top || top.rank === "skip") return false;
  const hand = t.hands[seat]!;
  if (!hasLaid(t, seat)) {
    const now = findPhase(hand, t.phase[seat]!);
    const withTop = findPhase([...hand, top], t.phase[seat]!);
    if (withTop && !now) return true;
    return top.rank === "wild";
  }
  return hitTargets(t, top).length > 0;
}

export function cpuTurn(t: PhaseTable, rand: () => number = Math.random): PhaseTable {
  if (t.winner != null) return t;
  if (t.skipped[t.toAct]) return resolveSkip(t) ?? t;
  const me = t.toAct;
  if (t.stage === "draw") {
    if (wantDiscard(t, me)) return drawDiscard(t) ?? drawPile(t, rand) ?? t;
    return drawPile(t, rand) ?? t;
  }
  if (t.stage !== "play") return t;
  if (!hasLaid(t, me)) {
    const found = findPhase(t.hands[me]!, t.phase[me]!);
    if (found) {
      const ids = found.flatMap((m) => m.cards.map((c) => c.id));
      return layPhase(t, ids) ?? t;
    }
  }
  if (hasLaid(t, me)) {
    for (const card of t.hands[me]!) {
      const hits = hitTargets(t, card);
      if (!hits.length) continue;
      const next = hitMeld(t, card.id, hits[0]!.owner, hits[0]!.meldIndex);
      if (next) return next;
    }
  }
  if (!t.hands[me]!.length) return t;
  const dump = usefulDiscard(t, me);
  return discardCard(t, dump.id) ?? t;
}

export function dealPhasesFixed(players: PlayerCount, seed: number): PhaseTable {
  let s = seed >>> 0;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
  return dealPhases(players, rand);
}
