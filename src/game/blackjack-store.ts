import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  MIN_BET,
  START_BANK,
  addChip,
  broke,
  canDouble,
  canHit,
  canSplit,
  canStand,
  cloneTable,
  dealRound,
  dealerHit,
  doubleDown,
  freshTable,
  hit,
  nextRound,
  setBet,
  split,
  stand,
  type BjResult,
  type BjTable,
} from "./blackjack";
import { saveRecords, type BlackjackRecords, type SavedBlackjack } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "broke";

type Store = {
  phase: Phase;
  table: BjTable;
  helpOpen: boolean;
  statsOpen: boolean;
  wait: number;
  deal: () => void;
  continueRun: () => void;
  addChip: (n: number) => void;
  setBet: (n: number) => void;
  dealHand: () => void;
  hit: () => void;
  stand: () => void;
  double: () => void;
  split: () => void;
  next: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): BlackjackRecords {
  return useGame.getState().records.blackjack;
}

function write(blackjack: BlackjackRecords) {
  const records = { ...useGame.getState().records, blackjack };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(table: BjTable): SavedBlackjack {
  return cloneTable(table);
}

function persist(table: BjTable) {
  const r = rec();
  write({
    ...r,
    bank: table.bank,
    bestBank: Math.max(r.bestBank, table.bank),
    continue: snapshot(table),
  });
}

function tally(table: BjTable, results: BjResult[]) {
  const r = rec();
  let wins = r.wins;
  let blackjacks = r.blackjacks;
  for (const res of results) {
    if (res === "win" || res === "blackjack") wins += 1;
    if (res === "blackjack") blackjacks += 1;
  }
  write({
    ...r,
    games: r.games + results.length,
    wins,
    blackjacks,
    bank: table.bank,
    bestBank: Math.max(r.bestBank, table.bank),
    continue: snapshot(table),
  });
}

function applySettle(prev: BjTable, next: BjTable): Partial<Store> {
  if (prev.phase === "settle" || next.phase !== "settle") return { table: next, wait: 0 };
  tally(next, next.results);
  if (broke(nextRound(next))) {
    write({ ...rec(), bank: next.bank, continue: null });
    return { table: next, phase: "broke", wait: 0 };
  }
  return { table: next, wait: 0 };
}

export const useBlackjack = create<Store>((set, get) => ({
  phase: "menu",
  table: freshTable(),
  helpOpen: false,
  statsOpen: false,
  wait: 0,

  deal: () => {
    unlockAudio();
    const bank = rec().bank >= MIN_BET ? rec().bank : START_BANK;
    const table = freshTable(bank);
    persist(table);
    set({ phase: "playing", table, helpOpen: false, statsOpen: false, wait: 0 });
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    set({ phase: "playing", table: cloneTable(saved), helpOpen: false, statsOpen: false, wait: 0 });
  },

  addChip: (n) => {
    const s = get();
    if (s.phase !== "playing") return;
    const table = addChip(s.table, n);
    persist(table);
    set({ table });
  },

  setBet: (n) => {
    const s = get();
    if (s.phase !== "playing") return;
    const table = setBet(s.table, n);
    persist(table);
    set({ table });
  },

  dealHand: () => {
    const s = get();
    if (s.phase !== "playing") return;
    if (s.table.phase !== "bet" && s.table.phase !== "settle") return;
    sfxSelect();
    const from = s.table.phase === "settle" ? nextRound(s.table) : s.table;
    const table = dealRound(from);
    if (table.phase === "settle") {
      haptic("match");
      const res = table.results[0];
      if (res === "blackjack") sfxWin();
      else if (res === "win") sfxMatch();
      else if (res === "push") sfxSelect();
      else sfxError();
      set({ ...applySettle(s.table, table), wait: 0 });
      return;
    }
    persist(table);
    set({ table, wait: 0 });
  },

  hit: () => {
    const s = get();
    if (s.phase !== "playing" || !canHit(s.table)) return;
    sfxSelect();
    const table = hit(s.table);
    if (table.phase === "dealer") {
      persist(table);
      set({ table, wait: 0.15 });
      return;
    }
    persist(table);
    set({ table });
  },

  stand: () => {
    const s = get();
    if (s.phase !== "playing" || !canStand(s.table)) return;
    sfxSelect();
    const table = stand(s.table);
    persist(table);
    set({ table, wait: table.phase === "dealer" ? 0.15 : 0 });
  },

  double: () => {
    const s = get();
    if (s.phase !== "playing" || !canDouble(s.table)) return;
    sfxSelect();
    const table = doubleDown(s.table);
    persist(table);
    set({ table, wait: table.phase === "dealer" ? 0.15 : 0 });
  },

  split: () => {
    const s = get();
    if (s.phase !== "playing" || !canSplit(s.table)) return;
    sfxSelect();
    const table = split(s.table);
    persist(table);
    set({ table, wait: table.phase === "dealer" ? 0.15 : 0 });
  },

  next: () => {
    const s = get();
    if (s.phase !== "playing" || s.table.phase !== "settle") return;
    const table = nextRound(s.table);
    persist(table);
    set({ table, wait: 0 });
  },

  tick: (dt) => {
    const s = get();
    if (s.phase !== "playing" || s.table.phase !== "dealer") return;
    const wait = s.wait + dt;
    if (wait < 0.5) {
      set({ wait });
      return;
    }
    const prev = s.table;
    const table = dealerHit(prev);
    if (table.phase === "settle") {
      const netWin = table.results.some((r) => r === "blackjack" || r === "win");
      const netLose = table.results.every((r) => r === "lose" || r === "bust");
      if (table.results.includes("blackjack")) sfxWin();
      else if (netWin) sfxMatch();
      else if (netLose) sfxError();
      else sfxSelect();
      set(applySettle(prev, table));
      return;
    }
    persist(table);
    set({ table, wait: 0 });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    const s = get();
    if (s.phase === "playing" || s.phase === "paused") persist(s.table);
    set({ phase: "menu", helpOpen: false, statsOpen: false, wait: 0 });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
