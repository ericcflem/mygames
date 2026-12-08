import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  applyHint,
  beginAt,
  dealFlow,
  emptyPaths,
  flowsDone,
  isDot,
  isWon,
  stepTo,
  type FlowPuzzle,
  type FlowSize,
  type Pt,
} from "./flow";
import { saveRecords, type FlowRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "cleared" | "won";

type Snap = Pt[][];

type Store = {
  phase: Phase;
  size: FlowSize;
  puzzle: FlowPuzzle | null;
  paths: Pt[][];
  drawing: number | null;
  pulseColor: number | null;
  pulseTick: number;
  helpOpen: boolean;
  statsOpen: boolean;
  setSize: (size: FlowSize) => void;
  deal: (size?: FlowSize) => void;
  down: (r: number, c: number) => void;
  move: (r: number, c: number) => void;
  up: () => void;
  hint: () => void;
  undo: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): FlowRecords {
  return useGame.getState().records.flow;
}

function write(flow: FlowRecords) {
  const records = { ...useGame.getState().records, flow };
  saveRecords(records);
  useGame.setState({ records });
}

let history: Snap[] = [];
let winTimer = 0;
let pendingMatch = false;

function clonePaths(paths: Pt[][]) {
  return paths.map((p) => p.map((c) => ({ ...c })));
}

function finishIfWon(puzzle: FlowPuzzle, paths: Pt[][], set: (p: Partial<Store>) => void) {
  if (!isWon(puzzle, paths)) return false;
  pendingMatch = false;
  haptic("match");
  const r = rec();
  write({
    ...r,
    games: r.games + 1,
    wins: r.wins + 1,
    streak: r.streak + 1,
    bestStreak: Math.max(r.bestStreak, r.streak + 1),
  });
  set({ paths, drawing: null, phase: "cleared" });
  window.clearTimeout(winTimer);
  winTimer = window.setTimeout(() => {
    sfxWin();
    haptic("win");
    useFlow.setState({ phase: "won" });
  }, 920);
  return true;
}

export const useFlow = create<Store>((set, get) => ({
  phase: "menu",
  size: rec().size,
  puzzle: null,
  paths: [],
  drawing: null,
  pulseColor: null,
  pulseTick: 0,
  helpOpen: false,
  statsOpen: false,

  setSize: (size) => {
    write({ ...rec(), size });
    set({ size });
  },

  deal: (size) => {
    unlockAudio();
    window.clearTimeout(winTimer);
    const next = size ?? get().size;
    write({ ...rec(), size: next });
    const puzzle = dealFlow(next);
    history = [];
    pendingMatch = false;
    set({
      phase: "playing",
      size: next,
      puzzle,
      paths: emptyPaths(puzzle),
      drawing: null,
      pulseColor: null,
      helpOpen: false,
      statsOpen: false,
    });
  },

  down: (r, c) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const started = beginAt(s.puzzle, s.paths, r, c);
    if (!started) return;
    sfxSelect();
    history.push(clonePaths(s.paths));
    if (history.length > 80) history.shift();
    const tappedDot = isDot(s.puzzle.pairs, r, c) === started.color;
    set({
      paths: started.paths,
      drawing: started.color,
      pulseColor: tappedDot ? started.color : null,
      pulseTick: tappedDot ? s.pulseTick + 1 : s.pulseTick,
    });
  },

  move: (r, c) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle || s.drawing === null) return;
    const next = stepTo(s.puzzle, s.paths, s.drawing, r, c);
    if (!next) return;
    const before = s.paths[s.drawing]?.length ?? 0;
    const after = next[s.drawing]?.length ?? 0;
    if (after === before) return;
    if (finishIfWon(s.puzzle, next, set)) return;
    if (after > before) {
      const pair = s.puzzle.pairs[s.drawing];
      const end = next[s.drawing]![after - 1]!;
      if (pair && (ptEqSafe(end, pair.a) || ptEqSafe(end, pair.b)) && after > 1) {
        const start = next[s.drawing]![0]!;
        if ((ptEqSafe(start, pair.a) && ptEqSafe(end, pair.b)) || (ptEqSafe(start, pair.b) && ptEqSafe(end, pair.a))) {
          pendingMatch = true;
          haptic("match");
        }
      }
    }
    set({ paths: next });
  },

  up: () => {
    if (pendingMatch) {
      pendingMatch = false;
      if (get().phase === "playing") sfxMatch();
    }
    set({ drawing: null });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const next = applyHint(s.puzzle, s.paths);
    if (!next) return;
    history.push(clonePaths(s.paths));
    sfxHint();
    if (finishIfWon(s.puzzle, next, set)) return;
    set({ paths: next, drawing: null });
  },

  undo: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const prev = history.pop();
    if (!prev) {
      sfxError();
      return;
    }
    set({ paths: prev, drawing: null });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused", drawing: null });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    window.clearTimeout(winTimer);
    set({ phase: "menu", helpOpen: false, statsOpen: false, drawing: null });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));

function ptEqSafe(a: Pt, b: Pt) {
  return a.r === b.r && a.c === b.c;
}

export { flowsDone };
