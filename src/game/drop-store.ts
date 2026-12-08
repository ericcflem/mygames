import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  COLS,
  GOAL,
  canDrop,
  cascadeFrom,
  cloneBoard,
  dropTile,
  emptyBoard,
  isOver,
  maxTile,
  spawnValue,
  type Board,
} from "./drop";
import { saveRecords, type DropRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "over";

type Snap = { board: Board; incoming: number; next: number; score: number; col: number };

type Store = {
  phase: Phase;
  board: Board;
  incoming: number;
  next: number;
  col: number;
  score: number;
  bestTile: number;
  merged: { r: number; c: number }[];
  busy: boolean;
  hitGoal: boolean;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  setCol: (col: number) => void;
  drop: (col?: number) => void;
  undo: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): DropRecords {
  return useGame.getState().records.drop;
}

function write(drop: DropRecords) {
  const records = { ...useGame.getState().records, drop };
  saveRecords(records);
  useGame.setState({ records });
}

let history: Snap[] = [];
let anim = 0;

function stopAnim() {
  window.clearTimeout(anim);
  anim = 0;
}

function fresh() {
  const incoming = spawnValue(0);
  const next = spawnValue(0);
  return {
    board: emptyBoard(),
    incoming,
    next,
    col: 2,
    score: 0,
    bestTile: 0,
    merged: [] as { r: number; c: number }[],
    busy: false,
    hitGoal: false,
  };
}

function finishGame(score: number, tile: number) {
  const r = rec();
  write({
    games: r.games + 1,
    best: r.best == null ? score : Math.max(r.best, score),
    bestTile: Math.max(r.bestTile, tile),
    reached: r.reached + (tile >= GOAL ? 1 : 0),
  });
}

export const useDrop = create<Store>((set, get) => ({
  phase: "menu",
  ...fresh(),
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    stopAnim();
    history = [];
    set({ phase: "playing", ...fresh(), helpOpen: false, statsOpen: false });
  },

  setCol: (col) => {
    if (get().phase !== "playing" || get().busy) return;
    const c = Math.max(0, Math.min(COLS - 1, col));
    set({ col: c });
  },

  drop: (col) => {
    const s = get();
    if (s.phase !== "playing" || s.busy) return;
    const c = col ?? s.col;
    if (!canDrop(s.board, c)) {
      sfxError();
      haptic("error");
      return;
    }
    unlockAudio();
    history.push({
      board: cloneBoard(s.board),
      incoming: s.incoming,
      next: s.next,
      score: s.score,
      col: s.col,
    });
    if (history.length > 40) history.shift();
    const landed = dropTile(s.board, c, s.incoming);
    if (!landed) {
      sfxError();
      return;
    }
    sfxSelect();
    set({
      board: landed.board,
      incoming: 0,
      col: c,
      merged: [{ r: landed.row, c }],
      busy: true,
    });
    const waves = cascadeFrom(landed.board, landed.row, c);
    const nextIn = s.next;
    const nextNext = spawnValue(Math.max(s.bestTile, maxTile(waves.board)));

    const finish = (board: Board, score: number, tile: number, hit: boolean) => {
      const packed = isOver(board);
      if (packed) finishGame(score, tile);
      set({
        board,
        incoming: nextIn,
        next: nextNext,
        score,
        bestTile: tile,
        merged: [],
        busy: false,
        hitGoal: hit,
        phase: packed ? "over" : "playing",
      });
    };

    const playWave = (i: number, score: number, tile: number, hit: boolean) => {
      if (i >= waves.steps.length) {
        finish(waves.board, score, tile, hit);
        return;
      }
      const step = waves.steps[i]!;
      const nextScore = score + step.score;
      const nextTile = Math.max(tile, maxTile(step.board));
      const reached = nextTile >= GOAL && tile < GOAL;
      sfxMatch();
      haptic("match");
      if (reached) sfxWin();
      set({
        board: step.board,
        score: nextScore,
        bestTile: nextTile,
        merged: step.merged.map((m) => ({ r: m.r, c: m.c })),
        hitGoal: hit || reached,
      });
      anim = window.setTimeout(() => playWave(i + 1, nextScore, nextTile, hit || reached), 260);
    };

    anim = window.setTimeout(() => {
      if (!waves.steps.length) {
        finish(landed.board, s.score, Math.max(s.bestTile, s.incoming), s.hitGoal);
        return;
      }
      playWave(0, s.score, Math.max(s.bestTile, s.incoming), s.hitGoal);
    }, 140);
  },

  undo: () => {
    if (get().busy) return;
    const prev = history.pop();
    if (!prev || get().phase !== "playing") {
      sfxError();
      return;
    }
    sfxSelect();
    set({
      board: prev.board,
      incoming: prev.incoming,
      next: prev.next,
      score: prev.score,
      col: prev.col,
      merged: [],
      busy: false,
    });
  },

  pause: () => {
    if (get().phase === "playing" && !get().busy) set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    stopAnim();
    set({ phase: "menu", busy: false, helpOpen: false, statsOpen: false });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
