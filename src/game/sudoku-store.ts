import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  conflicts,
  generate,
  hintIndex,
  isComplete,
  noteBit,
  type Diff,
  type Grid,
} from "./sudoku";
import { loadRecords, saveRecords, type SudokuRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Snap = { grid: Grid; notes: number[] };

type SStore = {
  phase: Phase;
  grid: Grid;
  given: boolean[];
  notes: number[];
  solution: Grid;
  diff: Diff;
  selected: number | null;
  notesOn: boolean;
  elapsed: number;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: (diff?: Diff) => void;
  continueRun: () => void;
  select: (i: number) => void;
  enter: (d: number) => void;
  erase: () => void;
  toggleNotes: () => void;
  hint: () => void;
  undo: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setDiff: (diff: Diff) => void;
  setCheckErrors: (on: boolean) => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): SudokuRecords {
  return useGame.getState().records.sudoku;
}

function write(sudoku: SudokuRecords) {
  const records = { ...useGame.getState().records, sudoku };
  saveRecords(records);
  useGame.setState({ records });
}

const EMPTY: Grid = Array(81).fill(0);
const EMPTY_B = Array(81).fill(false);
const EMPTY_N = Array(81).fill(0);

let history: Snap[] = [];

function persistPlay(s: { grid: Grid; given: boolean[]; notes: number[]; solution: Grid; diff: Diff; elapsed: number }) {
  write({
    ...rec(),
    continue: {
      grid: s.grid.slice(),
      given: s.given.slice(),
      notes: s.notes.slice(),
      solution: s.solution.slice(),
      diff: s.diff,
      elapsed: s.elapsed,
    },
  });
}

function applyWin(diff: Diff, elapsed: number) {
  const r = rec();
  const prev = r.best[diff];
  write({
    ...r,
    wins: r.wins + 1,
    games: r.games + 1,
    best: { ...r.best, [diff]: prev == null ? elapsed : Math.min(prev, elapsed) },
    continue: null,
  });
}

export const useSudoku = create<SStore>((set, get) => ({
  phase: "menu",
  grid: EMPTY.slice(),
  given: EMPTY_B.slice(),
  notes: EMPTY_N.slice(),
  solution: EMPTY.slice(),
  diff: rec().diff,
  selected: null,
  notesOn: false,
  elapsed: 0,
  helpOpen: false,
  statsOpen: false,

  deal: (diff) => {
    unlockAudio();
    const d = diff ?? rec().diff;
    const { puzzle, solution } = generate(d);
    const given = puzzle.map((n) => n !== 0);
    history = [];
    write({ ...rec(), diff: d, continue: {
      grid: puzzle.slice(),
      given,
      notes: EMPTY_N.slice(),
      solution: solution.slice(),
      diff: d,
      elapsed: 0,
    }});
    set({
      phase: "playing",
      grid: puzzle,
      given,
      notes: EMPTY_N.slice(),
      solution,
      diff: d,
      selected: null,
      notesOn: false,
      elapsed: 0,
      helpOpen: false,
      statsOpen: false,
    });
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    history = [];
    set({
      phase: "playing",
      grid: saved.grid.slice(),
      given: saved.given.slice(),
      notes: saved.notes.slice(),
      solution: saved.solution.slice(),
      diff: saved.diff,
      selected: null,
      notesOn: false,
      elapsed: saved.elapsed,
      helpOpen: false,
    });
  },

  select: (i) => {
    const s = get();
    if (s.phase !== "playing") return;
    sfxSelect();
    set({ selected: s.selected === i ? null : i });
  },

  enter: (d) => {
    const s = get();
    if (s.phase !== "playing" || s.selected == null) return;
    const i = s.selected;
    if (s.given[i]) return;
    if (s.notesOn) {
      history.push({ grid: s.grid.slice(), notes: s.notes.slice() });
      const notes = s.notes.slice();
      notes[i] = notes[i]! & noteBit(d) ? notes[i]! ^ noteBit(d) : notes[i]! | noteBit(d);
      set({ notes });
      persistPlay({ ...s, notes });
      sfxSelect();
      return;
    }
    history.push({ grid: s.grid.slice(), notes: s.notes.slice() });
    const grid = s.grid.slice();
    const notes = s.notes.slice();
    if (grid[i] === d) {
      grid[i] = 0;
      set({ grid });
      persistPlay({ ...s, grid });
      return;
    }
    grid[i] = d;
    notes[i] = 0;
    const next = { ...s, grid, notes };
    if (isComplete(grid, s.solution)) {
      sfxWin();
      haptic("win");
      applyWin(s.diff, s.elapsed);
      set({ grid, notes, phase: "won" });
      return;
    }
    if (s.solution[i] !== d) sfxError();
    else sfxMatch();
    set({ grid, notes });
    persistPlay(next);
  },

  erase: () => {
    const s = get();
    if (s.phase !== "playing" || s.selected == null) return;
    const i = s.selected;
    if (s.given[i]) return;
    if (!s.grid[i] && !s.notes[i]) return;
    history.push({ grid: s.grid.slice(), notes: s.notes.slice() });
    const grid = s.grid.slice();
    const notes = s.notes.slice();
    grid[i] = 0;
    notes[i] = 0;
    set({ grid, notes });
    persistPlay({ ...s, grid, notes });
  },

  toggleNotes: () => set({ notesOn: !get().notesOn }),

  hint: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const i = hintIndex(s.grid, s.solution);
    if (i == null) return;
    history.push({ grid: s.grid.slice(), notes: s.notes.slice() });
    const grid = s.grid.slice();
    const notes = s.notes.slice();
    grid[i] = s.solution[i]!;
    notes[i] = 0;
    sfxHint();
    haptic("match");
    if (isComplete(grid, s.solution)) {
      sfxWin();
      applyWin(s.diff, s.elapsed);
      set({ grid, notes, selected: i, phase: "won" });
      return;
    }
    set({ grid, notes, selected: i });
    persistPlay({ ...s, grid, notes });
  },

  undo: () => {
    const prev = history.pop();
    if (!prev) return;
    const s = get();
    set({ grid: prev.grid, notes: prev.notes });
    persistPlay({ ...s, grid: prev.grid, notes: prev.notes });
  },

  tick: (dt) => {
    if (get().phase !== "playing") return;
    set({ elapsed: get().elapsed + dt });
  },

  pause: () => {
    if (get().phase === "playing") {
      persistPlay(get());
      set({ phase: "paused" });
    }
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    if (get().phase === "playing") persistPlay(get());
    set({ phase: "menu", selected: null, helpOpen: false, statsOpen: false });
  },
  setDiff: (diff) => write({ ...rec(), diff }),
  setCheckErrors: (checkErrors) => write({ ...rec(), checkErrors }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));

export function hydrateSudoku() {
  loadRecords();
}

export function conflictMap(grid: Grid) {
  return conflicts(grid);
}
