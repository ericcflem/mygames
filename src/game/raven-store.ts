import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { saveRecords, type RavenRecords, type RavenSnap } from "./persist";
import {
  LEFT,
  MAX_BID,
  MIN_BID,
  PARTNER,
  RIGHT,
  YOU,
  WIN_SCORE,
  bidSettled,
  botBid,
  botDiscard,
  botPlay,
  botTrump,
  canClaimRest,
  deal,
  legalPlays,
  nextBidder,
  nextSeat,
  pilePoints,
  scoreRound,
  sortHand,
  teamOf,
  trickWinner,
  type RavenCard,
  type Seat,
  type Suit,
} from "./raven";
import { useGame } from "./store";

export type Phase = "menu" | "bidding" | "nest" | "trump" | "discard" | "playing" | "round" | "won" | "lost" | "paused";

type Store = {
  phase: Phase;
  hands: RavenCard[][];
  nest: RavenCard[];
  firstBidder: Seat;
  toBid: Seat;
  passed: boolean[];
  calls: (number | "pass" | null)[];
  bid: number;
  bidder: Seat | null;
  trump: Suit | null;
  scores: [number, number];
  captured: [RavenCard[], RavenCard[]];
  trick: { seat: Seat; card: RavenCard }[];
  leadSeat: Seat | null;
  toAct: Seat;
  selected: number[];
  offer: number;
  notice: string;
  roundDelta: { us: number; them: number; made: boolean } | null;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  continueMatch: () => void;
  bidNow: () => void;
  pass: () => void;
  bumpOffer: (d: number) => void;
  takeNest: () => void;
  chooseTrump: (s: Suit) => void;
  toggleDiscard: (id: number) => void;
  confirmDiscard: () => void;
  playCard: (id: number) => void;
  claimRest: () => void;
  nextRound: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): RavenRecords {
  return useGame.getState().records.raven;
}

function write(raven: RavenRecords) {
  const records = { ...useGame.getState().records, raven };
  saveRecords(records);
  useGame.setState({ records });
}

let botTimer = 0;
let prevPhase: Phase = "menu";
let pendingAdvance: { passed: boolean[]; from: Seat } | null = null;

function emptyHands(): RavenCard[][] {
  return [[], [], [], []];
}

function persistSnap(s: {
  phase: Phase;
  hands: RavenCard[][];
  nest: RavenCard[];
  firstBidder: Seat;
  toBid: Seat;
  passed: boolean[];
  bid: number;
  bidder: Seat | null;
  trump: Suit | null;
  scores: [number, number];
  captured: [RavenCard[], RavenCard[]];
  trick: { seat: Seat; card: RavenCard }[];
  leadSeat: Seat | null;
  toAct: Seat;
}) {
  if (s.phase === "menu" || s.phase === "won" || s.phase === "lost" || s.phase === "paused") {
    return;
  }
  const playPhase =
    s.phase === "bidding" || s.phase === "nest" || s.phase === "trump" || s.phase === "discard" || s.phase === "playing" || s.phase === "round"
      ? s.phase
      : "playing";
  const snap: RavenSnap = {
    hands: s.hands,
    nest: s.nest,
    firstBidder: s.firstBidder,
    toBid: s.toBid,
    passed: s.passed,
    bid: s.bid,
    bidder: s.bidder,
    trump: s.trump,
    scores: s.scores,
    captured: s.captured,
    trick: s.trick,
    leadSeat: s.leadSeat,
    toAct: s.toAct,
    phase: playPhase,
    roundUs: 0,
    roundThem: 0,
  };
  write({ ...rec(), continue: snap });
}

export const useRaven = create<Store>((set, get) => ({
  phase: "menu",
  hands: emptyHands(),
  nest: [],
  firstBidder: YOU,
  toBid: YOU,
  passed: [false, false, false, false],
  calls: [null, null, null, null],
  bid: 0,
  bidder: null,
  trump: null,
  scores: [0, 0],
  captured: [[], []],
  trick: [],
  leadSeat: null,
  toAct: YOU,
  selected: [],
  offer: MIN_BID,
  notice: "",
  roundDelta: null,
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    window.clearTimeout(botTimer);
    const fresh = get().phase === "menu" || get().phase === "won" || get().phase === "lost" || get().phase === "paused";
    const first = fresh ? YOU : nextSeat(get().firstBidder);
    startHand(set, get, first, fresh ? [0, 0] : get().scores);
  },

  continueMatch: () => {
    const snap = rec().continue;
    if (!snap) return;
    unlockAudio();
    set({
      phase: snap.phase,
      hands: snap.hands,
      nest: snap.nest,
      firstBidder: snap.firstBidder,
      toBid: snap.toBid,
      passed: snap.passed,
      bid: snap.bid,
      bidder: snap.bidder,
      trump: snap.trump,
      scores: snap.scores,
      captured: snap.captured,
      trick: snap.trick,
      leadSeat: snap.leadSeat,
      toAct: snap.toAct,
      selected: [],
      offer: Math.min(MAX_BID, Math.max(MIN_BID, snap.bid + 5)),
      notice: "",
      roundDelta: null,
      helpOpen: false,
      statsOpen: false,
    });
    scheduleBots();
  },

  bidNow: () => {
    const s = get();
    if (s.phase !== "bidding" || s.toBid !== YOU || s.passed[YOU]) return;
    applyBid(set, get, YOU, s.offer);
  },

  pass: () => {
    const s = get();
    if (s.phase !== "bidding" || s.toBid !== YOU || s.passed[YOU]) return;
    applyPass(set, get, YOU);
  },

  bumpOffer: (d) => {
    const s = get();
    const min = s.bid ? s.bid + 5 : MIN_BID;
    const next = Math.min(MAX_BID, Math.max(min, s.offer + d));
    set({ offer: next });
  },

  takeNest: () => {
    const s = get();
    if (s.phase !== "nest" || s.bidder !== YOU) return;
    absorbNest(set, get);
  },

  chooseTrump: (suit) => {
    const s = get();
    if (s.phase !== "trump" || s.bidder !== YOU) return;
    set({ trump: suit, phase: "discard", selected: [], notice: "Discard 5 cards" });
  },

  toggleDiscard: (id) => {
    const s = get();
    if (s.phase !== "discard" || s.bidder !== YOU) return;
    sfxSelect();
    const selected = s.selected.includes(id) ? s.selected.filter((x) => x !== id) : s.selected.length < 5 ? [...s.selected, id] : s.selected;
    set({ selected });
  },

  confirmDiscard: () => {
    const s = get();
    if (s.phase !== "discard" || s.bidder !== YOU || s.selected.length !== 5) return;
    finishDiscard(set, get, s.selected);
  },

  playCard: (id) => {
    const s = get();
    if (s.phase !== "playing" || s.toAct !== YOU) return;
    const card = s.hands[YOU]!.find((c) => c.id === id);
    if (!card) return;
    const legal = legalPlays(s.hands[YOU]!, s.trick[0]?.card ?? null, s.trump);
    if (!legal.some((c) => c.id === id)) {
      sfxError();
      haptic("error");
      return;
    }
    applyPlay(set, get, YOU, card);
  },

  claimRest: () => {
    const s = get();
    if (s.phase !== "playing" || !s.trump || s.toAct !== YOU) return;
    if (!canClaimRest({ hands: s.hands, trick: s.trick, trump: s.trump, toAct: s.toAct, bidder: s.bidder })) return;
    const captured: [RavenCard[], RavenCard[]] = [s.captured[0].slice(), s.captured[1].slice()];
    captured[0]!.push(...s.trick.map((t) => t.card));
    for (const h of s.hands) captured[0]!.push(...h);
    captured[0]!.push(...s.nest);
    const scored = scoreRound({ bid: s.bid, bidder: s.bidder ?? YOU, captured });
    const scores: [number, number] = [s.scores[0] + scored.us, s.scores[1] + scored.them];
    window.clearTimeout(botTimer);
    sfxWin();
    set({
      hands: [[], [], [], []],
      captured,
      trick: [],
      scores,
      phase: "round",
      roundDelta: { us: scored.us, them: scored.them, made: scored.made },
      notice: scored.made ? `Made ${s.bid}` : `Set at ${s.bid}`,
    });
    persistSnap(get());
  },

  nextRound: () => {
    const s = get();
    if (s.phase !== "round") return;
    if (s.scores[0] >= WIN_SCORE || s.scores[1] >= WIN_SCORE) {
      const win = s.scores[0] >= WIN_SCORE && s.scores[0] > s.scores[1];
      const r = rec();
      write({
        ...r,
        continue: null,
        games: r.games + 1,
        wins: r.wins + (win ? 1 : 0),
        streak: win ? r.streak + 1 : 0,
        bestStreak: win ? Math.max(r.bestStreak, r.streak + 1) : r.bestStreak,
      });
      if (win) {
        sfxWin();
        haptic("win");
      } else sfxError();
      set({ phase: win ? "won" : "lost", notice: "" });
      return;
    }
    startHand(set, get, nextSeat(s.firstBidder), s.scores);
  },

  pause: () => {
    if (get().phase === "menu" || get().phase === "won" || get().phase === "lost" || get().phase === "paused") return;
    prevPhase = get().phase;
    window.clearTimeout(botTimer);
    persistSnap(get());
    set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase !== "paused") return;
    set({ phase: prevPhase });
    scheduleBots();
  },
  backToMenu: () => {
    window.clearTimeout(botTimer);
    pendingAdvance = null;
    persistSnap(get());
    set({ phase: "menu", helpOpen: false, statsOpen: false });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));

type SetFn = typeof useRaven.setState;
type GetFn = typeof useRaven.getState;

function startHand(set: SetFn, get: GetFn, first: Seat, scores: [number, number]) {
  window.clearTimeout(botTimer);
  pendingAdvance = null;
  const { hands, nest } = deal();
  for (let i = 0; i < 4; i++) hands[i] = sortHand(hands[i]!, null);
  set({
    phase: "bidding",
    hands,
    nest,
    firstBidder: first,
    toBid: first,
    passed: [false, false, false, false],
    bid: 0,
    bidder: null,
    trump: null,
    scores,
    captured: [[], []],
    trick: [],
    leadSeat: null,
    toAct: first,
    selected: [],
    offer: MIN_BID,
    notice: `${seatWord(first)} to bid`,
    calls: [null, null, null, null],
    roundDelta: null,
    helpOpen: false,
    statsOpen: false,
  });
  persistSnap(get());
  scheduleBots();
}

function seatWord(seat: Seat) {
  return seat === YOU ? "You" : seat === PARTNER ? "Partner" : seat === LEFT ? "Left" : "Right";
}

function applyBid(set: SetFn, get: GetFn, seat: Seat, amount: number) {
  const s = get();
  if (s.phase !== "bidding" || s.passed[seat]) return;
  if (amount < MIN_BID || amount > MAX_BID || amount % 5 || (s.bid && amount <= s.bid)) {
    sfxError();
    return;
  }
  sfxSelect();
  const passed = s.passed.slice();
  const calls = s.calls.slice() as (number | "pass" | null)[];
  calls[seat] = amount;
  set({
    bid: amount,
    bidder: seat,
    offer: Math.min(MAX_BID, amount + 5),
    calls,
    notice: `${seatWord(seat)} bids ${amount}`,
  });
  queueAdvance(passed, seat);
}

function applyPass(set: SetFn, get: GetFn, seat: Seat) {
  const s = get();
  if (s.phase !== "bidding" || s.passed[seat]) return;
  sfxSelect();
  const passed = s.passed.slice();
  passed[seat] = true;
  const calls = s.calls.slice() as (number | "pass" | null)[];
  calls[seat] = "pass";
  set({ passed, calls, notice: `${seatWord(seat)} passes` });
  queueAdvance(passed, seat);
}

function queueAdvance(passed: boolean[], from: Seat) {
  pendingAdvance = { passed, from };
  window.clearTimeout(botTimer);
  botTimer = window.setTimeout(flushAdvance, 750);
}

function flushAdvance() {
  const job = pendingAdvance;
  pendingAdvance = null;
  if (!job) return;
  const set = useRaven.setState;
  const get = useRaven.getState;
  if (get().phase === "paused" || get().phase === "menu") return;
  advanceBid(set, get, job.passed, job.from);
}

function advanceBid(set: SetFn, get: GetFn, passed: boolean[], from: Seat) {
  const s = get();
  if (bidSettled(passed, s.bidder, s.bid)) {
    takeBid(set, get);
    return;
  }
  const next = nextBidder(passed, from);
  if (next == null) {
    startHand(set, get, nextSeat(s.firstBidder), s.scores);
    return;
  }
  set({ toBid: next });
  scheduleBots();
}

function takeBid(set: SetFn, get: GetFn) {
  const s = get();
  if (s.bidder == null) return;
  persistSnap(get());
  if (s.bidder === YOU) {
    set({ phase: "nest", toBid: YOU, notice: `You take the bid at ${s.bid}` });
    return;
  }
  set({ notice: `${seatWord(s.bidder)} takes the bid at ${s.bid}` });
  absorbNest(set, get);
}

function absorbNest(set: SetFn, get: GetFn) {
  const s = get();
  if (s.bidder == null) return;
  const hands = s.hands.map((h) => h.slice());
  hands[s.bidder] = sortHand([...hands[s.bidder]!, ...s.nest], null);
  set({
    hands,
    phase: "trump",
    notice: s.bidder === YOU ? "Choose trump" : `${seatWord(s.bidder)} takes the bid at ${s.bid}`,
  });
  persistSnap(get());
  scheduleBots();
}

function finishDiscard(set: SetFn, get: GetFn, ids: number[]) {
  const s = get();
  if (s.bidder == null || !s.trump) return;
  const hands = s.hands.map((h) => h.slice());
  const nest = hands[s.bidder]!.filter((c) => ids.includes(c.id));
  hands[s.bidder] = sortHand(
    hands[s.bidder]!.filter((c) => !ids.includes(c.id)),
    s.trump,
  );
  const lead = nextSeat(s.bidder);
  for (let i = 0; i < 4; i++) hands[i] = sortHand(hands[i]!, s.trump);
  sfxMatch();
  set({
    hands,
    nest,
    selected: [],
    phase: "playing",
    toAct: lead,
    leadSeat: lead,
    trick: [],
    notice: `${seatWord(lead)} leads`,
  });
  persistSnap(get());
  scheduleBots();
}

function applyPlay(set: SetFn, get: GetFn, seat: Seat, card: RavenCard) {
  const s = get();
  const hands = s.hands.map((h) => h.slice());
  hands[seat] = hands[seat]!.filter((c) => c.id !== card.id);
  const trick = [...s.trick, { seat, card }];
  sfxSelect();
  set({ hands, trick, toAct: nextSeat(seat) });
  if (trick.length < 4) {
    scheduleBots();
    return;
  }
  window.clearTimeout(botTimer);
  botTimer = window.setTimeout(() => resolveTrick(set, get), 720);
}

function resolveTrick(set: SetFn, get: GetFn) {
  const s = get();
  if (!s.trump || s.trick.length !== 4) return;
  const winner = trickWinner(s.trick, s.trump);
  const cards = s.trick.map((t) => t.card);
  const captured: [RavenCard[], RavenCard[]] = [s.captured[0].slice(), s.captured[1].slice()];
  captured[teamOf(winner)]!.push(...cards);
  const empty = s.hands.every((h) => h.length === 0);
  if (empty) {
    captured[teamOf(winner)]!.push(...s.nest);
    const scored = scoreRound({ bid: s.bid, bidder: s.bidder ?? YOU, captured });
    const scores: [number, number] = [s.scores[0] + scored.us, s.scores[1] + scored.them];
    sfxMatch();
    haptic("match");
    set({
      captured,
      trick: [],
      scores,
      phase: "round",
      roundDelta: { us: scored.us, them: scored.them, made: scored.made },
      notice: scored.made ? `Made ${s.bid}` : `Set at ${s.bid}`,
    });
    persistSnap(get());
    return;
  }
  sfxMatch();
  set({
    captured,
    trick: [],
    toAct: winner,
    leadSeat: winner,
    notice: `${seatWord(winner)} takes the trick`,
  });
  persistSnap(get());
  scheduleBots();
}

function scheduleBots() {
  window.clearTimeout(botTimer);
  const s = useRaven.getState();
  if (s.phase === "paused" || s.phase === "menu") return;
  if (pendingAdvance) {
    botTimer = window.setTimeout(flushAdvance, 750);
    return;
  }
  if (s.phase === "bidding") {
    if (s.toBid === YOU || s.passed[s.toBid]) return;
    botTimer = window.setTimeout(runBot, 80);
    return;
  }
  botTimer = window.setTimeout(runBot, 620);
}

function runBot() {
  const s = useRaven.getState();
  const set = useRaven.setState;
  const get = useRaven.getState;
  if (s.phase === "paused" || s.phase === "menu") return;

  if (s.phase === "bidding" && s.toBid !== YOU && !s.passed[s.toBid]) {
    const partnerHigh = s.bidder != null && teamOf(s.bidder) === teamOf(s.toBid) && s.bidder !== s.toBid;
    const partnerSeat = ((s.toBid + 2) % 4) as Seat;
    const amount = botBid(s.hands[s.toBid]!, s.bid, partnerHigh, s.passed[partnerSeat]);
    if (amount) applyBid(set, get, s.toBid, amount);
    else applyPass(set, get, s.toBid);
    return;
  }

  if (s.phase === "nest" && s.bidder != null && s.bidder !== YOU) {
    absorbNest(set, get);
    return;
  }

  if (s.phase === "trump" && s.bidder != null && s.bidder !== YOU) {
    const trump = botTrump(s.hands[s.bidder]!);
    set({ trump, phase: "discard", notice: `${seatWord(s.bidder)} names ${trump}` });
    scheduleBots();
    return;
  }

  if (s.phase === "discard" && s.bidder != null && s.bidder !== YOU && s.trump) {
    const throwAway = botDiscard(s.hands[s.bidder]!, s.trump);
    finishDiscard(set, get, throwAway.map((c) => c.id));
    return;
  }

  if (s.phase === "playing" && s.toAct !== YOU && s.trump) {
    const weBid = s.bidder != null && teamOf(s.bidder) === teamOf(s.toAct);
    const card = botPlay(s.hands[s.toAct]!, s.trick[0]?.card ?? null, s.trick, s.trump, s.toAct, weBid, {
      isBidder: s.bidder === s.toAct,
      bid: s.bid,
      ourTaken: pilePoints(s.captured[teamOf(s.toAct)]),
    });
    applyPlay(set, get, s.toAct, card);
  }
}
