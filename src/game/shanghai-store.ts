import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  cloneTiles,
  dealShanghai,
  isFree,
  listMatches,
  remainingCount,
  removePair,
  shuffleRemaining,
  type ShanLayoutId,
  type ShanTile,
} from "./shanghai";
import { saveRecords, type SavedShanghai, type ShanghaiRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  layout: ShanLayoutId;
  tiles: ShanTile[];
  selected: number | null;
  hinted: [number, number] | null;
  remaining: number;
  playable: number;
  elapsed: number;
  helpOpen: boolean;
  deal: (layout?: ShanLayoutId) => void;
  continueRun: () => void;
  tap: (id: number) => void;
  hint: () => void;
  undo: () => void;
  shuffle: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setLayout: (layout: ShanLayoutId) => void;
  setHelpOpen: (open: boolean) => void;
};

function rec(): ShanghaiRecords {
  return useGame.getState().records.shanghai;
}

function write(shanghai: ShanghaiRecords) {
  const records = { ...useGame.getState().records, shanghai };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(s: { layout: ShanLayoutId; tiles: ShanTile[]; elapsed: number }): SavedShanghai {
  return { layout: s.layout, tiles: cloneTiles(s.tiles), elapsed: s.elapsed };
}

function persistPlay(s: { layout: ShanLayoutId; tiles: ShanTile[]; elapsed: number }) {
  write({ ...rec(), continue: snapshot(s) });
}

let history: ShanTile[][] = [];

function playableCount(tiles: ShanTile[]): number {
  return listMatches(tiles).length;
}

export const useShanghai = create<Store>((set, get) => ({
  phase: "menu",
  layout: "turtle",
  tiles: [],
  selected: null,
  hinted: null,
  remaining: 144,
  playable: 0,
  elapsed: 0,
  helpOpen: false,

  deal: (layout) => {
    unlockAudio();
    const nextLayout = layout ?? get().layout;
    const tiles = dealShanghai(nextLayout);
    history = [];
    write({ ...rec(), layout: nextLayout, continue: { layout: nextLayout, tiles: cloneTiles(tiles), elapsed: 0 } });
    set({
      phase: "playing",
      layout: nextLayout,
      tiles,
      selected: null,
      hinted: null,
      remaining: 144,
      playable: playableCount(tiles),
      elapsed: 0,
      helpOpen: false,
    });
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    history = [];
    set({
      phase: "playing",
      layout: saved.layout,
      tiles: cloneTiles(saved.tiles),
      selected: null,
      hinted: null,
      remaining: remainingCount(saved.tiles),
      playable: playableCount(saved.tiles),
      elapsed: saved.elapsed,
      helpOpen: false,
    });
  },

  tap: (id) => {
    const s = get();
    if (s.phase !== "playing") return;
    const tile = s.tiles.find((t) => t.id === id);
    if (!tile || tile.gone) return;
    if (!isFree(tile, s.tiles)) {
      sfxError();
      return;
    }
    if (s.selected == null) {
      sfxSelect();
      set({ selected: id, hinted: null });
      return;
    }
    if (s.selected === id) {
      set({ selected: null });
      return;
    }
    history.push(cloneTiles(s.tiles));
    const next = removePair(s.tiles, s.selected, id);
    if (!next) {
      history.pop();
      sfxSelect();
      set({ selected: id, hinted: null });
      return;
    }
    sfxMatch();
    haptic("match");
    const left = remainingCount(next);
    const playable = playableCount(next);
    if (left === 0) {
      const r = rec();
      const prev = r.best[s.layout];
      write({
        ...r,
        games: r.games + 1,
        wins: r.wins + 1,
        best: { ...r.best, [s.layout]: prev == null ? s.elapsed : Math.min(prev, s.elapsed) },
        continue: null,
      });
      sfxWin();
      set({ tiles: next, selected: null, hinted: null, remaining: 0, playable: 0, phase: "won" });
      return;
    }
    persistPlay({ layout: s.layout, tiles: next, elapsed: s.elapsed });
    set({ tiles: next, selected: null, hinted: null, remaining: left, playable });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const matches = listMatches(s.tiles);
    if (!matches.length) {
      sfxError();
      return;
    }
    sfxHint();
    const [a, b] = matches[0]!;
    set({ hinted: [a.id, b.id], selected: null });
  },

  undo: () => {
    const prev = history.pop();
    if (!prev) return;
    const s = get();
    persistPlay({ layout: s.layout, tiles: prev, elapsed: s.elapsed });
    set({
      tiles: prev,
      selected: null,
      hinted: null,
      remaining: remainingCount(prev),
      playable: playableCount(prev),
      phase: "playing",
    });
  },

  shuffle: () => {
    const s = get();
    if (s.phase !== "playing") return;
    history.push(cloneTiles(s.tiles));
    const tiles = shuffleRemaining(s.tiles);
    persistPlay({ layout: s.layout, tiles, elapsed: s.elapsed });
    sfxSelect();
    set({ tiles, selected: null, hinted: null, playable: playableCount(tiles) });
  },

  tick: (dt) => {
    const s = get();
    if (s.phase !== "playing") return;
    set({ elapsed: s.elapsed + dt });
  },

  pause: () => {
    const s = get();
    if (s.phase === "playing") {
      persistPlay(s);
      set({ phase: "paused" });
    }
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    const s = get();
    if (s.phase === "playing" || s.phase === "paused") persistPlay(s);
    set({ phase: "menu", helpOpen: false, selected: null, hinted: null });
  },
  setLayout: (layout) => {
    write({ ...rec(), layout });
    set({ layout });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
}));

