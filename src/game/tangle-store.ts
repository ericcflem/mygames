import { create } from "zustand";
import { sfxError, sfxSelect, sfxShuffle, sfxWin, unlockAudio } from "@/game/audio";
import {
  defaultTangle,
  saveRecords,
  type SavedTangle,
  type TangleRecords,
} from "@/game/persist";
import { useGame } from "@/game/store";
import {
  TILE_QUEUE,
  generateTile,
  generateTileQueue,
  initialTrace,
  keyOf,
  placementScore,
  rotateTile,
  swapTiles,
  traceBoard,
  type HexCoord,
  type PlacedTile,
  type TangleBoard,
  type TangleTile,
  type TraceResult,
} from "./tangle";

type TanglePhase = "menu" | "playing" | "over";

type TangleStore = {
  phase: TanglePhase;
  board: TangleBoard;
  queue: TangleTile[];
  queueIndex: number;
  current: TangleTile | null;
  spare: TangleTile | null;
  trace: TraceResult;
  score: number;
  longestPath: number;
  placements: number;
  priorBest: number | null;
  helpOpen: boolean;
  start: () => void;
  resume: () => void;
  rotate: (delta: number) => void;
  swap: () => void;
  place: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  dismissTouchHint: () => void;
};

function freshCurrent(queue: TangleTile[], index: number, rotation = 0): TangleTile | null {
  const tile = queue[index];
  if (!tile) return null;
  return rotateTile({ endpoints: tile.endpoints.slice(), rotation: 0 }, rotation);
}

function rec(): TangleRecords {
  return useGame.getState().records.tangle ?? defaultTangle;
}

function write(tangle: TangleRecords) {
  const records = { ...useGame.getState().records, tangle };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(s: {
  board: TangleBoard;
  queue: TangleTile[];
  queueIndex: number;
  current: TangleTile | null;
  spare: TangleTile | null;
  trace: TraceResult;
  score: number;
  longestPath: number;
  placements: number;
}): SavedTangle | null {
  if (!s.current || !s.spare || s.trace.ended !== "open") return null;
  const board: SavedTangle["board"] = Object.entries(s.board).map(([key, tile]) => ({
    key,
    endpoints: tile.endpoints.slice(),
    rotation: tile.rotation,
    id: tile.id,
  }));
  return {
    board,
    queue: s.queue.map((tile) => tile.endpoints.slice()),
    queueIndex: s.queueIndex,
    rotation: s.current.rotation,
    swap: s.spare.endpoints.slice(),
    swapRotation: s.spare.rotation,
    score: s.score,
    longestPath: s.longestPath,
    placements: s.placements,
  };
}

function persistPlay(s: TangleStore) {
  write({ ...rec(), continue: snapshot(s) });
}

export const useTangle = create<TangleStore>((set, get) => ({
  phase: "menu",
  board: {},
  queue: [],
  queueIndex: 0,
  current: null,
  spare: null,
  trace: initialTrace(),
  score: 0,
  longestPath: 0,
  placements: 0,
  priorBest: null,
  helpOpen: false,

  start: () => {
    unlockAudio();
    const queue = generateTileQueue(TILE_QUEUE);
    const spare = generateTile();
    const next = {
      phase: "playing" as const,
      board: {} as TangleBoard,
      queue,
      queueIndex: 0,
      current: freshCurrent(queue, 0),
      spare,
      trace: initialTrace(),
      score: 0,
      longestPath: 0,
      placements: 0,
      priorBest: rec().best,
      helpOpen: false,
    };
    set(next);
    persistPlay(get());
  },

  resume: () => {
    unlockAudio();
    const saved = rec().continue;
    if (!saved) {
      get().start();
      return;
    }
    const board: Record<string, PlacedTile> = {};
    for (const tile of saved.board) {
      board[tile.key] = {
        endpoints: tile.endpoints.slice(),
        rotation: tile.rotation,
        id: tile.id,
      };
    }
    const queue = saved.queue.map((endpoints) => ({ endpoints: endpoints.slice(), rotation: 0 }));
    const current = freshCurrent(queue, saved.queueIndex, saved.rotation);
    const spare = saved.swap
      ? rotateTile({ endpoints: saved.swap.slice(), rotation: 0 }, saved.swapRotation ?? 0)
      : generateTile();
    const trace = traceBoard(board);
    if (!current || trace.ended !== "open") {
      write({ ...rec(), continue: null });
      get().start();
      return;
    }
    set({
      phase: "playing",
      board,
      queue,
      queueIndex: saved.queueIndex,
      current,
      spare,
      trace,
      score: saved.score,
      longestPath: saved.longestPath,
      placements: saved.placements,
      priorBest: rec().best,
      helpOpen: false,
    });
  },

  rotate: (delta) => {
    const s = get();
    if (s.phase !== "playing" || !s.current) return;
    unlockAudio();
    sfxSelect();
    const current = rotateTile(s.current, delta);
    set({ current });
    persistPlay({ ...s, current });
  },

  swap: () => {
    const s = get();
    if (s.phase !== "playing" || !s.current || !s.spare) return;
    unlockAudio();
    sfxShuffle();
    const traded = swapTiles(s.current, s.spare);
    set({ current: traded.current, spare: traded.spare });
    persistPlay({ ...s, current: traded.current, spare: traded.spare });
  },

  place: () => {
    const s = get();
    if (s.phase !== "playing" || !s.current || !s.trace.required) return;
    unlockAudio();
    const target: HexCoord = s.trace.required;
    const board = {
      ...s.board,
      [keyOf(target)]: { ...s.current, endpoints: s.current.endpoints.slice(), id: s.queueIndex },
    };
    const trace = traceBoard(board);
    const gain = placementScore(s.trace.steps.length, trace.steps.length);
    const score = s.score + gain;
    const nextIndex = s.queueIndex + 1;
    const over = trace.ended !== "open" || nextIndex >= s.queue.length;
    const next = {
      board,
      trace,
      score,
      longestPath: Math.max(s.longestPath, gain),
      placements: s.placements + 1,
      queueIndex: nextIndex,
      current: over ? null : freshCurrent(s.queue, nextIndex),
      phase: over ? "over" as const : "playing" as const,
    };
    set(next);
    if (over) {
      if (trace.ended === "wall") sfxError();
      else sfxWin();
      const prevRec = rec();
      write({
        ...prevRec,
        games: prevRec.games + 1,
        best: prevRec.best == null ? score : Math.max(prevRec.best, score),
        continue: null,
      });
    } else {
      sfxSelect();
      persistPlay({ ...s, ...next });
    }
  },

  backToMenu: () => set({ phase: "menu", helpOpen: false }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  dismissTouchHint: () => {
    write({ ...rec(), touchSeen: true, boardTap: true });
  },
}));
