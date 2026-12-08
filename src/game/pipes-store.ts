import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  applyHint,
  cloneTiles,
  dealPipes,
  isWon,
  matchedEdges,
  rotateCW,
  type PipesDiff,
  type PipesPuzzle,
} from "./pipes";
import { saveRecords, type PipesRecords, type SavedPipes } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  diff: PipesDiff;
  puzzle: PipesPuzzle | null;
  tiles: number[];
  hinted: number | null;
  elapsed: number;
  helpOpen: boolean;
  deal: (diff?: PipesDiff) => void;
  continueRun: () => void;
  tap: (i: number) => void;
  hint: () => void;
  undo: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setDiff: (diff: PipesDiff) => void;
  setHelpOpen: (open: boolean) => void;
};

function rec(): PipesRecords {
  return useGame.getState().records.pipes;
}

function write(pipes: PipesRecords) {
  const records = { ...useGame.getState().records, pipes };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(s: { diff: PipesDiff; puzzle: PipesPuzzle; tiles: number[]; elapsed: number }): SavedPipes {
  return {
    diff: s.diff,
    rows: s.puzzle.rows,
    cols: s.puzzle.cols,
    tiles: cloneTiles(s.tiles),
    solution: cloneTiles(s.puzzle.solution),
    elapsed: s.elapsed,
  };
}

function persistPlay(s: { diff: PipesDiff; puzzle: PipesPuzzle | null; tiles: number[]; elapsed: number }) {
  if (!s.puzzle) return;
  write({ ...rec(), continue: snapshot({ ...s, puzzle: s.puzzle }) });
}

let history: number[][] = [];

function finishWin(diff: PipesDiff, elapsed: number) {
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

export const usePipes = create<Store>((set, get) => ({
  phase: "menu",
  diff: rec().diff,
  puzzle: null,
  tiles: [],
  hinted: null,
  elapsed: 0,
  helpOpen: false,

  deal: (diff) => {
    unlockAudio();
    const next = diff ?? get().diff;
    write({ ...rec(), diff: next });
    const puzzle = dealPipes(next);
    history = [];
    set({
      phase: "playing",
      diff: next,
      puzzle,
      tiles: cloneTiles(puzzle.tiles),
      hinted: null,
      elapsed: 0,
      helpOpen: false,
    });
    persistPlay(get());
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    history = [];
    set({
      phase: "playing",
      diff: saved.diff,
      puzzle: {
        rows: saved.rows,
        cols: saved.cols,
        tiles: cloneTiles(saved.tiles),
        solution: cloneTiles(saved.solution),
      },
      tiles: cloneTiles(saved.tiles),
      hinted: null,
      elapsed: saved.elapsed,
      helpOpen: false,
    });
  },

  tap: (i) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    if (i < 0 || i >= s.tiles.length) return;
    history.push(cloneTiles(s.tiles));
    if (history.length > 80) history.shift();
    const tiles = cloneTiles(s.tiles);
    tiles[i] = rotateCW(tiles[i]!);
    const { rows, cols } = s.puzzle;
    if (isWon(tiles, rows, cols)) {
      sfxWin();
      haptic("win");
      finishWin(s.diff, s.elapsed);
      set({ tiles, hinted: null, phase: "won" });
      return;
    }
    sfxSelect();
    set({ tiles, hinted: null });
    persistPlay({ ...get(), tiles, puzzle: s.puzzle });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const hinted = applyHint(s.tiles, s.puzzle.solution);
    if (!hinted) {
      sfxError();
      return;
    }
    history.push(cloneTiles(s.tiles));
    if (history.length > 80) history.shift();
    const { rows, cols } = s.puzzle;
    sfxHint();
    haptic("match");
    if (isWon(hinted.next, rows, cols)) {
      sfxWin();
      haptic("win");
      finishWin(s.diff, s.elapsed);
      set({ tiles: hinted.next, hinted: hinted.index, phase: "won" });
      return;
    }
    set({ tiles: hinted.next, hinted: hinted.index });
    persistPlay({ ...get(), tiles: hinted.next, puzzle: s.puzzle });
  },

  undo: () => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const prev = history.pop();
    if (!prev) {
      sfxError();
      return;
    }
    sfxMatch();
    set({ tiles: prev, hinted: null });
    persistPlay({ ...get(), tiles: prev, puzzle: s.puzzle });
  },

  tick: (dt) => {
    const s = get();
    if (s.phase !== "playing") return;
    set({ elapsed: s.elapsed + dt });
  },

  pause: () => {
    const s = get();
    if (s.phase !== "playing") return;
    persistPlay(s);
    set({ phase: "paused" });
  },

  resume: () => {
    if (get().phase !== "paused") return;
    set({ phase: "playing" });
  },

  backToMenu: () => {
    const s = get();
    if (s.phase === "playing" && s.puzzle) persistPlay(s);
    set({ phase: "menu", helpOpen: false });
  },

  setDiff: (diff) => {
    write({ ...rec(), diff });
    set({ diff });
  },

  setHelpOpen: (open) => set({ helpOpen: open }),
}));

export function joinCount(tiles: number[], rows: number, cols: number) {
  return matchedEdges(tiles, rows, cols);
}
