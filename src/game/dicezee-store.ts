import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  applyScore,
  emptyCard,
  gameOver,
  grandTotal,
  holdsFor,
  pickCat,
  rollDice,
  scoreOptions,
  type Card,
  type Cat,
  type Dice,
} from "./dicezee";
import { loadRecords, saveRecords, type DicezeeRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "over";
export type Seat = "you" | "cpu";

type DStore = {
  phase: Phase;
  you: Card;
  cpu: Card;
  turn: Seat;
  dice: Dice;
  held: boolean[];
  rollsLeft: number;
  rolled: boolean;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  roll: () => void;
  toggleHold: (i: number) => void;
  score: (cat: Cat) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  cpuTick: () => void;
};

function rec(): DicezeeRecords {
  return useGame.getState().records.dicezee;
}

function write(dicezee: DicezeeRecords) {
  const records = { ...useGame.getState().records, dicezee };
  saveRecords(records);
  useGame.setState({ records });
}

const BLANK: Dice = [1, 1, 1, 1, 1];

function fresh() {
  return {
    you: emptyCard(),
    cpu: emptyCard(),
    turn: "you" as Seat,
    dice: BLANK,
    held: [false, false, false, false, false],
    rollsLeft: 3,
    rolled: false,
  };
}

function finishIfOver(you: Card, cpu: Card) {
  if (!gameOver(you, cpu)) return false;
  const y = grandTotal(you);
  const c = grandTotal(cpu);
  const r = rec();
  write({
    wins: r.wins + (y > c ? 1 : 0),
    games: r.games + 1,
    best: r.best == null ? y : Math.max(r.best, y),
  });
  return true;
}

let cpuTimer: ReturnType<typeof setTimeout> | null = null;

function armCpu() {
  if (cpuTimer) clearTimeout(cpuTimer);
  cpuTimer = setTimeout(() => {
    cpuTimer = null;
    useDicezee.getState().cpuTick();
  }, 650);
}

export const useDicezee = create<DStore>((set, get) => ({
  phase: "menu",
  ...fresh(),
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    if (cpuTimer) clearTimeout(cpuTimer);
    set({ phase: "playing", ...fresh(), helpOpen: false, statsOpen: false });
  },

  roll: () => {
    const s = get();
    if (s.phase !== "playing" || s.turn !== "you") return;
    if (s.rollsLeft <= 0) return;
    sfxSelect();
    const dice = rollDice(s.rolled ? s.held : [false, false, false, false, false], s.dice);
    set({
      dice,
      rollsLeft: s.rollsLeft - 1,
      rolled: true,
      held: s.rolled ? s.held : [false, false, false, false, false],
    });
  },

  toggleHold: (i) => {
    const s = get();
    if (s.phase !== "playing" || s.turn !== "you" || !s.rolled) return;
    sfxSelect();
    const held = [...s.held];
    held[i] = !held[i];
    set({ held });
  },

  score: (cat) => {
    const s = get();
    if (s.phase !== "playing" || s.turn !== "you" || !s.rolled) return;
    const opts = scoreOptions(s.dice, s.you);
    if (!opts.some((o) => o.cat === cat)) {
      sfxError();
      return;
    }
    haptic("match");
    sfxMatch();
    const you = applyScore(s.you, s.dice, cat);
    if (finishIfOver(you, s.cpu)) {
      set({ you, phase: "over", rolled: false, rollsLeft: 0, held: [false, false, false, false, false] });
      sfxWin();
      return;
    }
    set({
      you,
      turn: "cpu",
      rolled: false,
      rollsLeft: 3,
      held: [false, false, false, false, false],
      dice: BLANK,
    });
    armCpu();
  },

  cpuTick: () => {
    const s = get();
    if (s.phase !== "playing" || s.turn !== "cpu") return;

    if (s.rollsLeft > 0) {
      const held = s.rolled ? s.held : [false, false, false, false, false];
      const dice = rollDice(held, s.dice);
      let rollsLeft = s.rollsLeft - 1;
      const holdNext = holdsFor(dice, rollsLeft, s.cpu);
      if (holdNext.every(Boolean)) rollsLeft = 0;
      set({ dice, held: holdNext, rollsLeft, rolled: true });
      armCpu();
      return;
    }

    const cat = pickCat(s.dice, s.cpu);
    const cpu = applyScore(s.cpu, s.dice, cat);
    sfxMatch();
    if (finishIfOver(s.you, cpu)) {
      if (grandTotal(s.you) > grandTotal(cpu)) sfxWin();
      else sfxError();
      set({ cpu, phase: "over", rolled: false, rollsLeft: 0 });
      return;
    }
    set({
      cpu,
      turn: "you",
      rolled: false,
      rollsLeft: 3,
      held: [false, false, false, false, false],
      dice: BLANK,
    });
  },

  pause: () => {
    if (get().phase === "playing") {
      if (cpuTimer) clearTimeout(cpuTimer);
      set({ phase: "paused" });
    }
  },
  resume: () => {
    if (get().phase !== "paused") return;
    set({ phase: "playing" });
    if (get().turn === "cpu") armCpu();
  },
  backToMenu: () => {
    if (cpuTimer) clearTimeout(cpuTimer);
    set({ phase: "menu", ...fresh(), helpOpen: false, statsOpen: false });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));

export function hydrateDicezee() {
  loadRecords();
}
