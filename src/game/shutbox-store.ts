import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  combinations,
  diceTotal,
  dieCount,
  hasMove,
  newOpen,
  remainingSum,
  rollDice,
  selectionOk,
  shutTiles,
  type BoxSize,
} from "./shutbox";
import { saveRecords, type ShutBoxRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "stuck";

type Snap = { open: boolean[]; selected: number[]; dice: number[] };

type Store = {
  phase: Phase;
  size: BoxSize;
  open: boolean[];
  dice: number[];
  selected: number[];
  hinted: number[];
  rolling: boolean;
  deal: (size?: BoxSize) => void;
  roll: () => void;
  toggle: (n: number) => void;
  shut: () => void;
  hint: () => void;
  undo: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  helpOpen: boolean;
  statsOpen: boolean;
};

function rec(): ShutBoxRecords {
  return useGame.getState().records.shutbox;
}

function write(shutbox: ShutBoxRecords) {
  const records = { ...useGame.getState().records, shutbox };
  saveRecords(records);
  useGame.setState({ records });
}

function finish(open: boolean[], perfect: boolean) {
  const r = rec();
  const score = remainingSum(open);
  const best = r.best == null || score < r.best ? score : r.best;
  write({
    ...r,
    games: r.games + 1,
    wins: r.wins + (perfect ? 1 : 0),
    streak: perfect ? r.streak + 1 : 0,
    bestStreak: perfect ? Math.max(r.bestStreak, r.streak + 1) : r.bestStreak,
    best,
  });
}

let history: Snap[] = [];
let rollTimer = 0;

export const useShutBox = create<Store>((set, get) => ({
  phase: "menu",
  size: 9,
  open: newOpen(9),
  dice: [],
  selected: [],
  hinted: [],
  rolling: false,
  helpOpen: false,
  statsOpen: false,

  deal: (size) => {
    unlockAudio();
    history = [];
    const next = size ?? get().size;
    set({
      phase: "playing",
      size: next,
      open: newOpen(next),
      dice: [],
      selected: [],
      hinted: [],
      rolling: false,
      helpOpen: false,
      statsOpen: false,
    });
  },

  roll: () => {
    const s = get();
    if (s.phase !== "playing" || s.rolling) return;
    if (s.dice.length && remainingSum(s.open) > 0 && hasMove(s.open, diceTotal(s.dice))) return;
    const n = dieCount(s.open, s.size);
    sfxSelect();
    set({ rolling: true, selected: [], hinted: [], dice: rollDice(n) });
    window.clearTimeout(rollTimer);
    rollTimer = window.setTimeout(() => {
      const cur = useShutBox.getState();
      if (cur.phase !== "playing") {
        useShutBox.setState({ rolling: false });
        return;
      }
      const dice = rollDice(n);
      const total = diceTotal(dice);
      if (!hasMove(cur.open, total)) {
        const perfect = remainingSum(cur.open) === 0;
        if (perfect) {
          sfxWin();
          haptic("win");
          finish(cur.open, true);
          useShutBox.setState({ dice, rolling: false, phase: "won" });
          return;
        }
        sfxError();
        haptic("error");
        finish(cur.open, false);
        useShutBox.setState({ dice, rolling: false, phase: "stuck" });
        return;
      }
      useShutBox.setState({ dice, rolling: false });
    }, 420);
  },

  toggle: (n) => {
    const s = get();
    if (s.phase !== "playing" || s.rolling || !s.dice.length) return;
    if (!s.open[n]) return;
    sfxSelect();
    const selected = s.selected.includes(n) ? s.selected.filter((x) => x !== n) : [...s.selected, n].sort((a, b) => a - b);
    set({ selected, hinted: [] });
    if (selectionOk(s.open, selected, diceTotal(s.dice))) {
      queueMicrotask(() => {
        if (useShutBox.getState().selected === selected) useShutBox.getState().shut();
      });
    }
  },

  shut: () => {
    const s = get();
    if (s.phase !== "playing" || s.rolling || !s.dice.length) return;
    const total = diceTotal(s.dice);
    if (!selectionOk(s.open, s.selected, total)) {
      sfxError();
      haptic("error");
      return;
    }
    history.push({ open: s.open.slice(), selected: s.selected.slice(), dice: s.dice.slice() });
    const next = shutTiles(s.open, s.selected);
    if (!next) return;
    sfxMatch();
    haptic("match");
    if (remainingSum(next) === 0) {
      sfxWin();
      haptic("win");
      finish(next, true);
      set({ open: next, selected: [], hinted: [], dice: [], phase: "won" });
      return;
    }
    set({ open: next, selected: [], hinted: [], dice: [] });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing" || !s.dice.length) return;
    const combos = combinations(s.open, diceTotal(s.dice));
    if (!combos.length) {
      sfxError();
      return;
    }
    sfxHint();
    set({ hinted: combos[0]!, selected: [] });
  },

  undo: () => {
    const prev = history.pop();
    if (!prev) return;
    set({
      open: prev.open,
      selected: [],
      dice: prev.dice,
      hinted: [],
      rolling: false,
      phase: "playing",
    });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => set({ phase: "menu", helpOpen: false, statsOpen: false, rolling: false }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
