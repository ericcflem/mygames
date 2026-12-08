import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  emptyFill,
  filledCount,
  firstWhite,
  isSolved,
  isWhite,
  nextClue,
  nextOpen,
  pickPuzzle,
  preferDir,
  puzzleById,
  stepCell,
  wordAt,
  type XwDiff,
  type XwDir,
  type XwPuzzle,
  type XwSize,
  type XwTheme,
} from "./crossword";
import { defaultCrossword, saveRecords, type CrosswordRecords, type SavedCrossword } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  puzzle: XwPuzzle | null;
  fill: string[][];
  dir: XwDir;
  r: number;
  c: number;
  elapsed: number;
  helpOpen: boolean;
  cluesOpen: boolean;
  statsOpen: boolean;
  checkErrors: boolean;
  deal: () => void;
  continueRun: () => void;
  select: (r: number, c: number) => void;
  selectClue: (dir: XwDir, number: number) => void;
  toggleDir: () => void;
  type: (ch: string) => void;
  erase: () => void;
  hint: () => void;
  undo: () => void;
  move: (dr: number, dc: number) => void;
  nextWord: (back?: boolean) => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setSize: (size: XwSize) => void;
  setDiff: (diff: XwDiff) => void;
  setTheme: (theme: XwTheme | "any") => void;
  setHelpOpen: (open: boolean) => void;
  setCluesOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  setCheckErrors: (on: boolean) => void;
};

type Snap = { fill: string[][]; r: number; c: number; dir: XwDir };

function rec(): CrosswordRecords {
  return useGame.getState().records.crossword ?? defaultCrossword;
}

function write(crossword: CrosswordRecords) {
  const records = { ...useGame.getState().records, crossword };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(s: Store): SavedCrossword | null {
  if (!s.puzzle) return null;
  return {
    id: s.puzzle.id,
    fill: s.fill.map((row) => row.slice()),
    dir: s.dir,
    r: s.r,
    c: s.c,
    elapsed: s.elapsed,
  };
}

function persistPlay(s: Store) {
  const saved = snapshot(s);
  write({ ...rec(), continue: s.phase === "playing" ? saved : rec().continue });
}

function finish(puzzle: XwPuzzle, elapsed: number) {
  const r = rec();
  const key = puzzle.size === 10 ? "mini" : "standard";
  const prev = r.best[key];
  const seen = r.seen.includes(puzzle.id) ? r.seen : [...r.seen, puzzle.id];
  write({
    ...r,
    wins: r.wins + 1,
    games: r.games + 1,
    seen,
    best: { ...r.best, [key]: prev == null ? elapsed : Math.min(prev, elapsed) },
    continue: null,
  });
}

let undoStack: Snap[] = [];
const blankFill: string[][] = [];

export const useCrossword = create<Store>((set, get) => ({
  phase: "menu",
  puzzle: null,
  fill: blankFill,
  dir: "across",
  r: 0,
  c: 0,
  elapsed: 0,
  helpOpen: false,
  cluesOpen: false,
  statsOpen: false,
  checkErrors: rec().checkErrors,

  deal: () => {
    unlockAudio();
    const r = rec();
    const puzzle = pickPuzzle(r.size, r.diff, r.theme, r.seen);
    const [rr, cc] = firstWhite(puzzle);
    undoStack = [];
    set({
      phase: "playing",
      puzzle,
      fill: emptyFill(puzzle),
      dir: preferDir(puzzle, rr, cc, "across"),
      r: rr,
      c: cc,
      elapsed: 0,
      helpOpen: false,
      cluesOpen: false,
      statsOpen: false,
    });
    persistPlay(get());
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    const puzzle = puzzleById(saved.id);
    if (!puzzle) return;
    unlockAudio();
    undoStack = [];
    set({
      phase: "playing",
      puzzle,
      fill: saved.fill.map((row) => row.slice()),
      dir: saved.dir,
      r: saved.r,
      c: saved.c,
      elapsed: saved.elapsed,
      helpOpen: false,
      cluesOpen: false,
      statsOpen: false,
    });
  },

  select: (r, c) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    if (!isWhite(s.puzzle, r, c)) return;
    const same = s.r === r && s.c === c;
    const dir = same ? (s.dir === "across" ? "down" : "across") : preferDir(s.puzzle, r, c, s.dir);
    const usable = wordAt(s.puzzle, r, c, dir) ? dir : preferDir(s.puzzle, r, c, dir);
    set({ r, c, dir: usable });
  },

  selectClue: (dir, number) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const list = dir === "across" ? s.puzzle.across : s.puzzle.down;
    const w = list.find((clue) => clue.number === number);
    if (!w) return;
    set({ r: w.row, c: w.col, dir, cluesOpen: false });
  },

  toggleDir: () => {
    const s = get();
    if (!s.puzzle) return;
    const next = s.dir === "across" ? "down" : "across";
    if (wordAt(s.puzzle, s.r, s.c, next)) set({ dir: next });
  },

  type: (ch) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const letter = ch.toUpperCase().replace(/[^A-Z]/g, "");
    if (!letter) return;
    undoStack.push({ fill: s.fill.map((row) => row.slice()), r: s.r, c: s.c, dir: s.dir });
    if (undoStack.length > 80) undoStack.shift();
    const fill = s.fill.map((row) => row.slice());
    fill[s.r]![s.c] = letter;
    sfxSelect();
    haptic("match");
    if (isSolved(s.puzzle, fill)) {
      sfxWin();
      haptic("win");
      finish(s.puzzle, s.elapsed);
      set({ fill, phase: "won", cluesOpen: false });
      return;
    }
    const [nr, nc] = nextOpen(s.puzzle, fill, s.r, s.c, s.dir);
    set({ fill, r: nr, c: nc });
    persistPlay({ ...get(), fill, r: nr, c: nc });
  },

  erase: () => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    undoStack.push({ fill: s.fill.map((row) => row.slice()), r: s.r, c: s.c, dir: s.dir });
    if (undoStack.length > 80) undoStack.shift();
    const fill = s.fill.map((row) => row.slice());
    if (fill[s.r]![s.c]) {
      fill[s.r]![s.c] = "";
      set({ fill });
      persistPlay({ ...get(), fill });
      return;
    }
    const [nr, nc] = nextOpen(s.puzzle, fill, s.r, s.c, s.dir, true);
    fill[nr]![nc] = "";
    set({ fill, r: nr, c: nc });
    persistPlay({ ...get(), fill, r: nr, c: nc });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const puzzle = s.puzzle;
    let r = s.r;
    let c = s.c;
    if (s.fill[r]![c] === puzzle.grid[r]![c]) {
      const { tot } = filledCount(puzzle, s.fill);
      let found = false;
      for (let i = 0; i < tot; i++) {
        const [nr, nc] = nextOpen(puzzle, s.fill, r, c, s.dir);
        if (nr === r && nc === c) break;
        r = nr;
        c = nc;
        if (!s.fill[r]![c]) {
          found = true;
          break;
        }
      }
      if (!found) {
        outer: for (let rr = 0; rr < puzzle.size; rr++) {
          for (let cc = 0; cc < puzzle.size; cc++) {
            if (puzzle.grid[rr]![cc] && !s.fill[rr]![cc]) {
              r = rr;
              c = cc;
              found = true;
              break outer;
            }
          }
        }
      }
      if (!found) {
        sfxError();
        return;
      }
    }
    const ans = puzzle.grid[r]![c];
    if (!ans) {
      sfxError();
      return;
    }
    undoStack.push({ fill: s.fill.map((row) => row.slice()), r: s.r, c: s.c, dir: s.dir });
    const fill = s.fill.map((row) => row.slice());
    fill[r]![c] = ans;
    sfxHint();
    if (isSolved(puzzle, fill)) {
      sfxWin();
      haptic("win");
      finish(puzzle, s.elapsed);
      set({ fill, r, c, phase: "won", cluesOpen: false });
      return;
    }
    const [nr, nc] = nextOpen(puzzle, fill, r, c, s.dir);
    set({ fill, r: nr, c: nc });
    persistPlay({ ...get(), fill, r: nr, c: nc });
  },

  undo: () => {
    const prev = undoStack.pop();
    if (!prev) return;
    const s = get();
    if (s.phase !== "playing") return;
    set({ fill: prev.fill, r: prev.r, c: prev.c, dir: prev.dir });
    persistPlay({ ...get(), fill: prev.fill, r: prev.r, c: prev.c, dir: prev.dir });
  },

  move: (dr, dc) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const [r, c] = stepCell(s.puzzle, s.r, s.c, dr, dc);
    if (r === s.r && c === s.c) return;
    const want: XwDir = dr !== 0 ? "down" : dc !== 0 ? "across" : s.dir;
    const dir = wordAt(s.puzzle, r, c, want) ? want : preferDir(s.puzzle, r, c, s.dir);
    set({ r, c, dir });
  },

  nextWord: (back = false) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const cur = wordAt(s.puzzle, s.r, s.c, s.dir);
    const number = cur?.number ?? s.puzzle.across[0]?.number ?? s.puzzle.down[0]?.number;
    if (number == null) return;
    const next = nextClue(s.puzzle, s.dir, number, back);
    set({ r: next.clue.row, c: next.clue.col, dir: next.dir });
  },

  tick: (dt) => {
    if (get().phase !== "playing") return;
    set({ elapsed: get().elapsed + dt });
  },

  pause: () => {
    if (get().phase === "playing") {
      persistPlay(get());
      set({ phase: "paused", cluesOpen: false });
    }
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    const s = get();
    if (s.phase === "playing") persistPlay(s);
    undoStack = [];
    set({ phase: "menu", helpOpen: false, cluesOpen: false, statsOpen: false });
  },
  setSize: (size) => {
    write({ ...rec(), size });
  },
  setDiff: (diff) => {
    write({ ...rec(), diff });
  },
  setTheme: (theme) => {
    write({ ...rec(), theme });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setCluesOpen: (cluesOpen) => set({ cluesOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
  setCheckErrors: (checkErrors) => {
    write({ ...rec(), checkErrors });
    set({ checkErrors });
  },
}));
