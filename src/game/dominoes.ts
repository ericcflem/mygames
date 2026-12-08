import { shuffle } from "./board";

export type Pip = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Bone = { id: number; a: Pip; b: Pip };
export type Placed = { id: number; a: Pip; b: Pip; left: Pip; right: Pip };
export type Seat = 0 | 1 | 2 | 3;
export type PlayerCount = 2 | 3 | 4;
export type DomSet = 6 | 9;
export type DomRules = "draw" | "block";
export type DomScoring = "pips" | "fives";
export type DomGoal = 50 | 100 | 200;
export type DomFace = "ivory" | "ebony";
export type DomPips = "mono" | "color";

export const YOU: Seat = 0;
export const SETS: DomSet[] = [6, 9];
export const GOALS: DomGoal[] = [50, 100, 200];

export const SEAT_NAMES: Record<PlayerCount, string[]> = {
  2: ["You", "Computer"],
  3: ["You", "Left", "Right"],
  4: ["You", "Left", "Across", "Right"],
};

export function seatName(players: PlayerCount, seat: Seat) {
  return SEAT_NAMES[players][seat] ?? `Seat ${seat + 1}`;
}

export const HAND_SIZE: Record<DomSet, Record<PlayerCount, number>> = {
  6: { 2: 7, 3: 6, 4: 5 },
  9: { 2: 9, 3: 8, 4: 7 },
};

export type DomTable = {
  set: DomSet;
  players: PlayerCount;
  rules: DomRules;
  scoring: DomScoring;
  goal: DomGoal;
  hands: Bone[][];
  boneyard: Bone[];
  chain: Placed[];
  toAct: Seat;
  passes: number;
  roundOver: boolean;
  winner: Seat | null;
  matchScores: number[];
  matchWinner: Seat | null;
  note: string;
  lastFives: number;
  anchorId: number;
};

export function pipsOf(b: Bone | Placed) {
  return b.a + b.b;
}

export function keyOf(a: number, b: number) {
  return a <= b ? `${a}-${b}` : `${b}-${a}`;
}

export function makeDeck(set: DomSet): Bone[] {
  const out: Bone[] = [];
  let id = 1;
  for (let a = 0; a <= set; a++) {
    for (let b = a; b <= set; b++) {
      out.push({ id: id++, a: a as Pip, b: b as Pip });
    }
  }
  return out;
}

export function cloneBone(b: Bone): Bone {
  return { id: b.id, a: b.a, b: b.b };
}

export function cloneTable(t: DomTable): DomTable {
  return {
    ...t,
    hands: t.hands.map((h) => h.map(cloneBone)),
    boneyard: t.boneyard.map(cloneBone),
    chain: t.chain.map((p) => ({ ...p })),
    matchScores: t.matchScores.slice(),
  };
}

export function ends(chain: Placed[]): { left: Pip; right: Pip } | null {
  if (!chain.length) return null;
  return { left: chain[0]!.left, right: chain[chain.length - 1]!.right };
}

export function endsSum(chain: Placed[]) {
  const e = ends(chain);
  if (!e) return 0;
  return e.left + e.right;
}

export function fivesScore(chain: Placed[]) {
  const n = endsSum(chain);
  return n > 0 && n % 5 === 0 ? n : 0;
}

export type Move = { id: number; end: "L" | "R" };

export function legalMoves(t: DomTable, seat: Seat): Move[] {
  const hand = t.hands[seat] ?? [];
  if (!t.chain.length) return hand.map((b) => ({ id: b.id, end: "R" }));
  const e = ends(t.chain)!;
  const out: Move[] = [];
  for (const b of hand) {
    if (b.a === e.left || b.b === e.left) out.push({ id: b.id, end: "L" });
    if (b.a === e.right || b.b === e.right) out.push({ id: b.id, end: "R" });
  }
  return out;
}

export function attach(chain: Placed[], bone: Bone, end: "L" | "R"): Placed[] {
  const placed: Placed = { id: bone.id, a: bone.a, b: bone.b, left: bone.a, right: bone.b };
  if (!chain.length) {
    placed.left = bone.a;
    placed.right = bone.b;
    return [placed];
  }
  const e = ends(chain)!;
  const want = end === "L" ? e.left : e.right;
  if (end === "R") {
    if (bone.a === want) {
      placed.left = bone.a;
      placed.right = bone.b;
    } else {
      placed.left = bone.b;
      placed.right = bone.a;
    }
    return [...chain, placed];
  }
  if (bone.a === want) {
    placed.right = bone.a;
    placed.left = bone.b;
  } else {
    placed.right = bone.b;
    placed.left = bone.a;
  }
  return [placed, ...chain];
}

function nextSeat(t: DomTable, seat: Seat): Seat {
  return ((seat + 1) % t.players) as Seat;
}

function handPips(hand: Bone[]) {
  return hand.reduce((s, b) => s + pipsOf(b), 0);
}

function applyRoundScores(t: DomTable, gone: Seat | null): DomTable {
  const scores = t.matchScores.slice();
  if (t.scoring === "pips") {
    for (let i = 0; i < t.players; i++) scores[i] += handPips(t.hands[i]!);
  } else if (gone != null) {
    let add = 0;
    for (let i = 0; i < t.players; i++) if (i !== gone) add += handPips(t.hands[i]!);
    scores[gone] += add;
  }
  let matchWinner: Seat | null = null;
  const hit = scores.some((n) => n >= t.goal);
  if (hit) {
    if (t.scoring === "pips") {
      let best = Infinity;
      for (let i = 0; i < t.players; i++) if (scores[i]! < best) best = scores[i]!;
      const tied = scores.filter((n, i) => i < t.players && n === best);
      if (tied.length === 1) matchWinner = scores.indexOf(best) as Seat;
    } else {
      let best = -1;
      for (let i = 0; i < t.players; i++) if (scores[i]! > best) best = scores[i]!;
      const tied = scores.filter((n, i) => i < t.players && n === best);
      if (tied.length === 1) matchWinner = scores.indexOf(best) as Seat;
    }
  }
  return { ...t, matchScores: scores, matchWinner, roundOver: true, winner: gone };
}

function pickLead(hands: Bone[][]): { seat: Seat; bone: Bone } | null {
  let best: { seat: Seat; bone: Bone; double: boolean; pips: number; hi: number } | null = null;
  for (let s = 0; s < hands.length; s++) {
    for (const b of hands[s]!) {
      const double = b.a === b.b;
      const pips = pipsOf(b);
      const hi = Math.max(b.a, b.b);
      if (
        !best ||
        (double && !best.double) ||
        (double === best.double && (pips > best.pips || (pips === best.pips && hi > best.hi)))
      ) {
        best = { seat: s as Seat, bone: b, double, pips, hi };
      }
    }
  }
  return best ? { seat: best.seat, bone: best.bone } : null;
}

export function dealDominoes(opts: {
  set: DomSet;
  players: PlayerCount;
  rules: DomRules;
  scoring: DomScoring;
  goal: DomGoal;
  matchScores?: number[];
  rand?: () => number;
}): DomTable {
  const rand = opts.rand ?? Math.random;
  const n = opts.players;
  const deck = shuffle(makeDeck(opts.set), rand);
  const need = HAND_SIZE[opts.set][n];
  const hands: Bone[][] = Array.from({ length: n }, () => []);
  for (let i = 0; i < need; i++) {
    for (let s = 0; s < n; s++) {
      const b = deck.pop();
      if (b) hands[s]!.push(b);
    }
  }
  const lead = pickLead(hands);
  let chain: Placed[] = [];
  let toAct: Seat = 0;
  let note = "Play a matching tile on either end.";
  if (lead) {
    hands[lead.seat] = hands[lead.seat]!.filter((b) => b.id !== lead.bone.id);
    chain = attach([], lead.bone, "R");
    toAct = nextSeat({ players: n } as DomTable, lead.seat);
    const who = seatName(n, lead.seat);
    const verb = who === "You" ? "lead" : "leads";
    note = `${who} ${verb} with ${lead.bone.a}–${lead.bone.b}.`;
  }
  return {
    set: opts.set,
    players: n,
    rules: opts.rules,
    scoring: opts.scoring,
    goal: opts.goal,
    hands,
    boneyard: deck,
    chain,
    toAct,
    passes: 0,
    roundOver: false,
    winner: null,
    matchScores: opts.matchScores ?? Array.from({ length: n }, () => 0),
    matchWinner: null,
    note,
    lastFives: 0,
    anchorId: chain[0]?.id ?? 0,
  };
}

export function canDraw(t: DomTable, seat: Seat) {
  if (t.roundOver || t.toAct !== seat || t.rules !== "draw") return false;
  if (legalMoves(t, seat).length) return false;
  return t.boneyard.length > 2;
}

export function canPass(t: DomTable, seat: Seat) {
  if (t.roundOver || t.toAct !== seat) return false;
  if (legalMoves(t, seat).length) return false;
  if (t.rules === "draw" && t.boneyard.length > 2) return false;
  return true;
}

export function drawBone(t: DomTable, seat: Seat): DomTable | null {
  if (!canDraw(t, seat)) return null;
  const next = cloneTable(t);
  const bone = next.boneyard.pop()!;
  next.hands[seat]!.push(bone);
  next.passes = 0;
  next.lastFives = 0;
  const who = seatName(next.players, seat);
  const verb = who === "You" ? "draw" : "draws";
  next.note = `${who} ${verb} ${bone.a}–${bone.b}.`;
  return next;
}

export function passTurn(t: DomTable, seat: Seat): DomTable | null {
  if (!canPass(t, seat)) return null;
  const next = cloneTable(t);
  next.passes += 1;
  next.lastFives = 0;
  const who = seatName(next.players, seat);
  const verb = who === "You" ? "pass" : "passes";
  next.note = `${who} ${verb}.`;
  if (next.passes >= next.players) {
    next.note = "The board is blocked.";
    return applyRoundScores(next, null);
  }
  next.toAct = nextSeat(next, seat);
  return next;
}

export function playBone(t: DomTable, seat: Seat, id: number, end: "L" | "R"): DomTable | null {
  if (t.roundOver || t.toAct !== seat) return null;
  if (!legalMoves(t, seat).some((m) => m.id === id && m.end === end)) return null;
  const next = cloneTable(t);
  const hand = next.hands[seat]!;
  const idx = hand.findIndex((b) => b.id === id);
  if (idx < 0) return null;
  const bone = hand.splice(idx, 1)[0]!;
  next.chain = attach(next.chain, bone, end);
  next.passes = 0;
  const who = seatName(next.players, seat);
  const verb = who === "You" ? "play" : "plays";
  next.note = `${who} ${verb} ${bone.a}–${bone.b}.`;
  let fives = 0;
  if (next.scoring === "fives") {
    fives = fivesScore(next.chain);
    if (fives) {
      next.matchScores[seat] += fives;
      next.note = `${next.note} +${fives}.`;
    }
  }
  next.lastFives = fives;
  if (!hand.length) {
    next.note = `${who === "You" ? "You" : who} went out.`;
    const scored = applyRoundScores(next, seat);
    if (scored.matchWinner != null && scored.scoring === "fives" && scored.matchScores[seat]! >= scored.goal) {
      // keep
    }
    return scored;
  }
  if (next.scoring === "fives" && next.matchScores[seat]! >= next.goal) {
    return { ...next, roundOver: true, winner: seat, matchWinner: seat };
  }
  next.toAct = nextSeat(next, seat);
  return next;
}

export function cpuPick(t: DomTable, seat: Seat): { kind: "play"; id: number; end: "L" | "R" } | { kind: "draw" } | { kind: "pass" } {
  const moves = legalMoves(t, seat);
  if (moves.length) {
    let best = moves[0]!;
    let score = -1;
    for (const m of moves) {
      const bone = t.hands[seat]!.find((b) => b.id === m.id)!;
      const nextChain = attach(t.chain, bone, m.end);
      const five = t.scoring === "fives" ? fivesScore(nextChain) : 0;
      const dump = pipsOf(bone);
      const rank = five * 100 + dump;
      if (rank > score) {
        score = rank;
        best = m;
      }
    }
    return { kind: "play", id: best.id, end: best.end };
  }
  if (canDraw(t, seat)) return { kind: "draw" };
  return { kind: "pass" };
}

export function nextRound(t: DomTable, rand: () => number = Math.random): DomTable {
  return dealDominoes({
    set: t.set,
    players: t.players,
    rules: t.rules,
    scoring: t.scoring,
    goal: t.goal,
    matchScores: t.matchScores.slice(),
    rand,
  });
}

export function sayEnd(t: DomTable) {
  const e = ends(t.chain);
  if (!e) return "";
  if (e.left === e.right) return `Ends ${e.left} and ${e.right}`;
  return `Ends ${e.left} and ${e.right}`;
}
