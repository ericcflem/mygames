import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  MINES_LEVELS,
  autoFlagMines,
  chordAt,
  emptyBoard,
  flagCount,
  isCleared,
  openAt,
  placeMines,
  revealMines,
  toggleFlag,
  type MinesBoard,
  type MinesLevel,
} from "./mines";
import { saveRecords, type MinesRecords, type SavedMines } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "lost";

type Store = {
  phase: Phase;
  level: MinesLevel;
  board: MinesBoard;
  started: boolean;
  boom: [number, number] | null;
  flagMode: boolean;
  elapsed: number;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: (level?: MinesLevel) => void;
  continueRun: () => void;
  open: (r: number, c: number) => void;
  flag: (r: number, c: number) => void;
  chord: (r: number, c: number) => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setLevel: (level: MinesLevel) => void;
  setFlagMode: (on: boolean) => void;
  toggleFlagMode: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): MinesRecords {
  return useGame.getState().records.mines;
}

function write(mines: MinesRecords) {
  const records = { ...useGame.getState().records, mines };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(s: Store): SavedMines {
  return {
    level: s.level,
    board: s.board,
    elapsed: s.elapsed,
    started: s.started,
  };
}

function persistBoard(s: Store) {
  write({ ...rec(), continue: snapshot(s) });
}

function finish(won: boolean, level: MinesLevel, elapsed: number) {
  const r = rec();
  const games = r.games + 1;
  if (won) {
    const prev = r.best[level];
    write({
      ...r,
      games,
      wins: r.wins + 1,
      best: { ...r.best, [level]: prev == null ? elapsed : Math.min(prev, elapsed) },
      continue: null,
    });
    return;
  }
  write({ ...r, games, continue: null });
}

export const useMines = create<Store>((set, get) => ({
  phase: "menu",
  level: rec().level,
  board: emptyBoard(MINES_LEVELS.easy.rows, MINES_LEVELS.easy.cols),
  started: false,
  boom: null,
  flagMode: false,
  elapsed: 0,
  helpOpen: false,
  statsOpen: false,

  deal: (level = get().level) => {
    unlockAudio();
    const spec = MINES_LEVELS[level];
    write({ ...rec(), level });
    set({
      phase: "playing",
      level,
      board: emptyBoard(spec.rows, spec.cols),
      started: false,
      boom: null,
      elapsed: 0,
      helpOpen: false,
      statsOpen: false,
    });
    persistBoard(get());
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    set({
      phase: "playing",
      level: saved.level,
      board: saved.board,
      started: saved.started,
      boom: null,
      elapsed: saved.elapsed,
      helpOpen: false,
      statsOpen: false,
    });
  },

  open: (r, c) => {
    const s = get();
    if (s.phase !== "playing") return;
    const cell = s.board[r]?.[c];
    if (!cell || cell.open || cell.flag) return;
    let board = s.board;
    if (!s.started) {
      board = placeMines(board, MINES_LEVELS[s.level].mines, r, c);
    }
    const res = openAt(board, r, c);
    if (res.hit) {
      sfxError();
      haptic("error");
      finish(false, s.level, s.elapsed);
      set({
        phase: "lost",
        board: revealMines(res.board),
        started: true,
        boom: [r, c],
      });
      return;
    }
    if (isCleared(res.board)) {
      sfxWin();
      haptic("win");
      finish(true, s.level, s.elapsed);
      set({ phase: "won", board: autoFlagMines(res.board), started: true });
      return;
    }
    sfxSelect();
    set({ board: res.board, started: true });
    persistBoard(get());
  },

  flag: (r, c) => {
    const s = get();
    if (s.phase !== "playing") return;
    const cell = s.board[r]?.[c];
    if (!cell || cell.open) return;
    sfxMatch();
    haptic("match");
    set({ board: toggleFlag(s.board, r, c), started: s.started });
    persistBoard(get());
  },

  chord: (r, c) => {
    const s = get();
    if (s.phase !== "playing") return;
    const cell = s.board[r]?.[c];
    if (!cell?.open || cell.adj === 0) return;
    const res = chordAt(s.board, r, c);
    if (res.board === s.board) return;
    if (res.hit) {
      sfxError();
      haptic("error");
      finish(false, s.level, s.elapsed);
      set({
        phase: "lost",
        board: revealMines(res.board),
        boom: (function findBoom(): [number, number] | null {
          for (let rr = 0; rr < res.board.length; rr++) {
            for (let cc = 0; cc < res.board[rr]!.length; cc++) {
              const here = res.board[rr]![cc]!;
              if (here.mine && here.open && !s.board[rr]![cc]!.open) return [rr, cc];
            }
          }
          return null;
        })(),
      });
      return;
    }
    if (isCleared(res.board)) {
      sfxWin();
      haptic("win");
      finish(true, s.level, s.elapsed);
      set({ phase: "won", board: autoFlagMines(res.board) });
      return;
    }
    sfxSelect();
    set({ board: res.board });
    persistBoard(get());
  },

  tick: (dt) => {
    const s = get();
    if (s.phase !== "playing" || !s.started) return;
    set({ elapsed: s.elapsed + dt });
  },

  pause: () => {
    if (get().phase === "playing") {
      persistBoard(get());
      set({ phase: "paused" });
    }
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    const s = get();
    if (s.phase === "playing" || s.phase === "paused") persistBoard(s);
    set({ phase: "menu", helpOpen: false, statsOpen: false, flagMode: false });
  },
  setLevel: (level) => {
    write({ ...rec(), level });
    set({ level });
  },
  setFlagMode: (flagMode) => set({ flagMode }),
  toggleFlagMode: () => set({ flagMode: !get().flagMode }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
