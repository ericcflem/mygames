import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxWin, unlockAudio } from "./audio";
import {
  HEARTS,
  canSlide,
  flyable,
  generate,
  remaining,
  slideHit,
  tapPiece,
  type ArrowDiff,
  type Board,
  type BumpAnim,
  type FlyAnim,
} from "./arrows";
import { saveRecords, type ArrowsRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "lost";

type Snap = { board: Board; hearts: number; armed: number[] };

type AStore = {
  phase: Phase;
  board: Board;
  hearts: number;
  hinted: number | null;
  flying: FlyAnim | null;
  bumping: BumpAnim | null;
  armed: number[];
  helpOpen: boolean;
  statsOpen: boolean;
  deal: (diff?: ArrowDiff) => void;
  tap: (id: number) => void;
  finishFly: (id: number) => void;
  finishBump: (id: number) => void;
  hint: () => void;
  undo: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setDiff: (diff: ArrowDiff) => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): ArrowsRecords {
  return useGame.getState().records.arrows;
}

function write(arrows: ArrowsRecords) {
  const records = { ...useGame.getState().records, arrows };
  saveRecords(records);
  useGame.setState({ records });
}

let history: Snap[] = [];
const emptyBoard: Board = { rows: 6, cols: 6, pieces: [] };

function startFly(board: Board, id: number): FlyAnim | null {
  const piece = board.pieces.find((p) => p.id === id);
  if (!piece) return null;
  return { id, cells: piece.cells.map((c) => ({ ...c })), dir: piece.dir };
}

function nextArmed(board: Board, armed: number[]) {
  return armed.find((id) => canSlide(board, id)) ?? null;
}

export const useArrows = create<AStore>((set, get) => ({
  phase: "menu",
  board: emptyBoard,
  hearts: HEARTS,
  hinted: null,
  flying: null,
  bumping: null,
  armed: [],
  helpOpen: false,
  statsOpen: false,

  deal: (diff) => {
    unlockAudio();
    const d = diff ?? rec().diff;
    const board = generate(d);
    history = [];
    write({ ...rec(), diff: d });
    set({
      phase: "playing",
      board,
      hearts: HEARTS,
      hinted: null,
      flying: null,
      bumping: null,
      armed: [],
      helpOpen: false,
      statsOpen: false,
    });
  },

  tap: (id) => {
    const s = get();
    if (s.phase !== "playing" || s.flying != null || s.bumping != null) return;
    const result = tapPiece(s.board, id);
    if (result.kind === "empty") return;
    if (result.kind === "bump") {
      const piece = s.board.pieces.find((p) => p.id === id);
      if (!piece) return;
      const hit = slideHit(s.board, id);
      const already = s.armed.includes(id);
      if (!already) {
        history.push({ board: s.board, hearts: s.hearts, armed: s.armed });
        const hearts = s.hearts - 1;
        sfxError();
        haptic("error");
        if (hearts <= 0) {
          set({
            hearts: 0,
            hinted: null,
            bumping: {
              id,
              cells: piece.cells.map((c) => ({ ...c })),
              dir: piece.dir,
              steps: hit.kind === "empty" || hit.kind === "clear" ? 0 : hit.steps,
            },
          });
          return;
        }
        set({
          hearts,
          hinted: null,
          bumping: { id, cells: piece.cells.map((c) => ({ ...c })), dir: piece.dir, steps: hit.kind === "empty" || hit.kind === "clear" ? 0 : hit.steps },
        });
        return;
      }
      set({
        hinted: null,
        bumping: { id, cells: piece.cells.map((c) => ({ ...c })), dir: piece.dir, steps: hit.kind === "empty" || hit.kind === "clear" ? 0 : hit.steps },
      });
      return;
    }
    history.push({ board: s.board, hearts: s.hearts, armed: s.armed });
    sfxMatch();
    haptic("match");
    const fly = startFly(s.board, id);
    if (!fly) return;
    set({ flying: fly, hinted: null });
  },

  finishFly: (id) => {
    const s = get();
    if (s.flying?.id !== id) return;
    const next = tapPiece(s.board, id);
    const armed = s.armed.filter((a) => a !== id);
    if (remaining(next.board) === 0) {
      sfxWin();
      haptic("win");
      const r = rec();
      write({
        ...r,
        games: r.games + 1,
        wins: r.wins + 1,
        streak: r.streak + 1,
        bestStreak: Math.max(r.bestStreak, r.streak + 1),
      });
      set({ board: next.board, flying: null, armed, phase: "won" });
      return;
    }
    const auto = nextArmed(next.board, armed);
    if (auto != null) {
      const fly = startFly(next.board, auto);
      if (fly) {
        sfxMatch();
        set({ board: next.board, flying: fly, armed, hinted: null });
        return;
      }
    }
    set({ board: next.board, flying: null, armed });
  },

  finishBump: (id) => {
    const s = get();
    if (s.bumping?.id !== id) return;
    const hit = slideHit(s.board, id);
    const arm = hit.kind === "block" && !s.armed.includes(id);
    const armed = arm ? [...s.armed, id] : s.armed;
    if (s.hearts <= 0) {
      write({ ...rec(), games: rec().games + 1, streak: 0 });
      set({ bumping: null, armed, phase: "lost" });
      return;
    }
    set({ bumping: null, armed });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const opts = flyable(s.board);
    if (!opts.length) {
      sfxError();
      return;
    }
    sfxHint();
    set({ hinted: opts[0]! });
  },

  undo: () => {
    const prev = history.pop();
    if (!prev) return;
    set({
      board: prev.board,
      hearts: prev.hearts,
      armed: prev.armed,
      hinted: null,
      flying: null,
      bumping: null,
      phase: "playing",
    });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () =>
    set({ phase: "menu", helpOpen: false, statsOpen: false, hinted: null, flying: null, bumping: null, armed: [] }),
  setDiff: (diff) => write({ ...rec(), diff }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
