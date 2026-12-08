import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  cloneCars,
  dealLock,
  heroOf,
  hintMove,
  isWon,
  moveCar,
  type Car,
  type LockDiff,
  type LockPuzzle,
} from "./gridlock";
import { saveRecords, type GridlockRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "cleared" | "won";

type Store = {
  phase: Phase;
  diff: LockDiff;
  puzzle: LockPuzzle | null;
  cars: Car[];
  moves: number;
  hintId: number | null;
  helpOpen: boolean;
  statsOpen: boolean;
  setDiff: (diff: LockDiff) => void;
  deal: (diff?: LockDiff) => void;
  beginDrag: (id: number) => void;
  dragTo: (pos: number) => void;
  endDrag: () => void;
  hint: () => void;
  undo: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): GridlockRecords {
  return useGame.getState().records.gridlock;
}

function write(gridlock: GridlockRecords) {
  const records = { ...useGame.getState().records, gridlock };
  saveRecords(records);
  useGame.setState({ records });
}

let history: Car[][] = [];
let dragStart: Car[] | null = null;
let dragId = -1;
let winTimer = 0;

function finishWin(set: (p: Partial<Store>) => void, cars: Car[]) {
  const r = rec();
  write({
    ...r,
    games: r.games + 1,
    wins: r.wins + 1,
    streak: r.streak + 1,
    bestStreak: Math.max(r.bestStreak, r.streak + 1),
  });
  set({ cars, phase: "cleared", hintId: null });
  window.clearTimeout(winTimer);
  winTimer = window.setTimeout(() => {
    sfxWin();
    haptic("win");
    useGridlock.setState({ phase: "won" });
  }, 520);
}

export const useGridlock = create<Store>((set, get) => ({
  phase: "menu",
  diff: rec().diff,
  puzzle: null,
  cars: [],
  moves: 0,
  hintId: null,
  helpOpen: false,
  statsOpen: false,

  setDiff: (diff) => {
    write({ ...rec(), diff });
    set({ diff });
  },

  deal: (nextDiff) => {
    window.clearTimeout(winTimer);
    history = [];
    dragStart = null;
    const diff = nextDiff ?? get().diff;
    write({ ...rec(), diff });
    const puzzle = dealLock(diff);
    set({
      phase: "playing",
      diff,
      puzzle,
      cars: cloneCars(puzzle.cars),
      moves: 0,
      hintId: null,
      helpOpen: false,
      statsOpen: false,
    });
  },

  beginDrag: (id) => {
    if (get().phase !== "playing") return;
    dragStart = cloneCars(get().cars);
    dragId = id;
  },

  dragTo: (pos) => {
    if (!dragStart || get().phase !== "playing") return;
    const next = moveCar(dragStart, dragId, pos);
    if (next) set({ cars: next, hintId: null });
  },

  endDrag: () => {
    const start = dragStart;
    dragStart = null;
    if (!start || get().phase !== "playing") return;
    const cars = get().cars;
    const a = start.map((c) => (c.dir === "h" ? c.c : c.r)).join("");
    const b = cars.map((c) => (c.dir === "h" ? c.c : c.r)).join("");
    if (a === b) return;
    history.push(start);
    if (history.length > 80) history.shift();
    unlockAudio();
    sfxSelect();
    const moves = get().moves + 1;
    if (isWon(cars)) {
      set({ moves });
      finishWin(set, cars);
      return;
    }
    set({ moves });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const step = hintMove(s.cars);
    if (!step) {
      sfxError();
      return;
    }
    sfxHint();
    set({ hintId: step.id });
  },

  undo: () => {
    if (get().phase !== "playing") return;
    const prev = history.pop();
    if (!prev) {
      sfxError();
      return;
    }
    sfxSelect();
    set({ cars: prev, moves: Math.max(0, get().moves - 1), hintId: null });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    window.clearTimeout(winTimer);
    set({ phase: "menu", helpOpen: false, statsOpen: false, hintId: null });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));

export { heroOf };
