import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  conflictCells,
  cycleCell,
  emptyMarks,
  generatePuzzle,
  hintMove,
  isWon,
  markXs,
  setCrownAt,
  type CrownsDiff,
  type CrownsPuzzle,
  type Mark,
} from "./crowns";
import { saveRecords, type CrownsRecords, type SavedCrowns } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Snap = { marks: Mark[] };

type Store = {
  phase: Phase;
  diff: CrownsDiff;
  puzzle: CrownsPuzzle;
  marks: Mark[];
  elapsed: number;
  autoClear: boolean;
  helpOpen: boolean;
  statsOpen: boolean;
  hinted: number | null;
  deal: (diff?: CrownsDiff) => void;
  continueRun: () => void;
  tap: (i: number) => void;
  plant: (i: number) => void;
  beginStroke: () => void;
  paintEmpty: (i: number) => void;
  endStroke: () => void;
  undo: () => void;
  hint: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setDiff: (diff: CrownsDiff) => void;
  setAutoClear: (on: boolean) => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): CrownsRecords {
  return useGame.getState().records.crowns;
}

function write(crowns: CrownsRecords) {
  const records = { ...useGame.getState().records, crowns };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(s: Store): SavedCrowns {
  return {
    diff: s.diff,
    n: s.puzzle.n,
    regions: s.puzzle.regions,
    marks: s.marks,
    elapsed: s.elapsed,
    autoClear: s.autoClear,
  };
}

function persistBoard(s: Store) {
  write({ ...rec(), continue: snapshot(s) });
}

function finish(diff: CrownsDiff, elapsed: number) {
  const r = rec();
  const prev = r.best[diff];
  write({
    ...r,
    games: r.games + 1,
    wins: r.wins + 1,
    best: { ...r.best, [diff]: prev == null ? elapsed : Math.min(prev, elapsed) },
    continue: null,
  });
}

const blank: CrownsPuzzle = { n: 6, regions: Array.from({ length: 36 }, (_, i) => i % 6), solution: [0, 2, 4, 1, 3, 5] };

let undoStack: Snap[] = [];
let stroke: { origin: Mark[]; used: boolean } | null = null;

export const useCrowns = create<Store>((set, get) => ({
  phase: "menu",
  diff: rec().diff,
  puzzle: blank,
  marks: emptyMarks(6),
  elapsed: 0,
  autoClear: rec().autoClear,
  helpOpen: false,
  statsOpen: false,
  hinted: null,

  deal: (diff = get().diff) => {
    const level: CrownsDiff = diff === "easy" || diff === "medium" || diff === "hard" ? diff : get().diff;
    unlockAudio();
    const puzzle = generatePuzzle(level);
    write({ ...rec(), diff: level, autoClear: get().autoClear });
    undoStack = [];
    stroke = null;
    set({
      phase: "playing",
      diff: level,
      puzzle,
      marks: emptyMarks(puzzle.n),
      elapsed: 0,
      helpOpen: false,
      statsOpen: false,
      hinted: null,
    });
    persistBoard(get());
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    undoStack = [];
    stroke = null;
    set({
      phase: "playing",
      diff: saved.diff,
      puzzle: { n: saved.n, regions: saved.regions, solution: [] },
      marks: saved.marks,
      elapsed: saved.elapsed,
      autoClear: saved.autoClear,
      helpOpen: false,
      statsOpen: false,
      hinted: null,
    });
  },

  tap: (i) => {
    const s = get();
    if (s.phase !== "playing") return;
    undoStack.push({ marks: s.marks });
    if (undoStack.length > 80) undoStack.shift();
    const marks = cycleCell(s.puzzle.n, s.puzzle.regions, s.marks, i, s.autoClear);
    sfxSelect();
    haptic("match");
    if (isWon(s.puzzle.n, s.puzzle.regions, marks)) {
      sfxWin();
      haptic("win");
      finish(s.diff, s.elapsed);
      set({ marks, phase: "won", hinted: null });
      return;
    }
    set({ marks, hinted: null });
    persistBoard({ ...get(), marks });
  },

  plant: (i) => {
    const s = get();
    if (s.phase !== "playing") return;
    undoStack.push({ marks: s.marks });
    if (undoStack.length > 80) undoStack.shift();
    const marks = setCrownAt(s.puzzle.n, s.puzzle.regions, s.marks, i, s.autoClear);
    sfxSelect();
    haptic("match");
    if (isWon(s.puzzle.n, s.puzzle.regions, marks)) {
      sfxWin();
      haptic("win");
      finish(s.diff, s.elapsed);
      set({ marks, phase: "won", hinted: null });
      return;
    }
    set({ marks, hinted: null });
    persistBoard({ ...get(), marks });
  },

  beginStroke: () => {
    const s = get();
    if (s.phase !== "playing") return;
    stroke = { origin: s.marks.slice() as Mark[], used: false };
  },

  paintEmpty: (i) => {
    const s = get();
    if (s.phase !== "playing") return;
    if (s.marks[i] !== 0) return;
    if (!stroke) stroke = { origin: s.marks.slice() as Mark[], used: false };
    if (!stroke.used) {
      undoStack.push({ marks: stroke.origin });
      if (undoStack.length > 80) undoStack.shift();
      stroke.used = true;
      sfxSelect();
      haptic("match");
    }
    const marks = markXs(s.marks, [i]);
    set({ marks, hinted: null });
  },

  endStroke: () => {
    if (stroke?.used) persistBoard(get());
    stroke = null;
  },

  undo: () => {
    const prev = undoStack.pop();
    if (!prev) return;
    const s = get();
    if (s.phase !== "playing") return;
    set({ marks: prev.marks, hinted: null });
    persistBoard({ ...get(), marks: prev.marks });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const move = hintMove(s.puzzle.n, s.puzzle.regions, s.marks);
    if (!move) {
      sfxError();
      return;
    }
    undoStack.push({ marks: s.marks });
    const next =
      move.mark === 2
        ? setCrownAt(s.puzzle.n, s.puzzle.regions, s.marks, move.i, s.autoClear)
        : (() => {
            const m = s.marks.slice() as Mark[];
            m[move.i] = 1;
            return m;
          })();
    sfxHint();
    if (isWon(s.puzzle.n, s.puzzle.regions, next)) {
      sfxWin();
      finish(s.diff, s.elapsed);
      set({ marks: next, phase: "won", hinted: move.i });
      return;
    }
    set({ marks: next, hinted: move.i });
    persistBoard({ ...get(), marks: next });
  },

  tick: (dt) => {
    const s = get();
    if (s.phase !== "playing") return;
    set({ elapsed: s.elapsed + dt });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },

  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },

  backToMenu: () => {
    undoStack = [];
    stroke = null;
    set({ phase: "menu", helpOpen: false, statsOpen: false });
  },

  setDiff: (diff) => {
    write({ ...rec(), diff });
    set({ diff });
  },

  setAutoClear: (on) => {
    write({ ...rec(), autoClear: on });
    set({ autoClear: on });
  },

  setHelpOpen: (open) => set({ helpOpen: open }),
  setStatsOpen: (open) => set({ statsOpen: open }),
}));

export function crownsConflicts() {
  const s = useCrowns.getState();
  return conflictCells(s.puzzle.n, s.puzzle.regions, s.marks);
}
