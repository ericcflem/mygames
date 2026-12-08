import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { saveRecords, type SavedSort, type SortRecords } from "./persist";
import {
  asSortDiff,
  cloneTubes,
  dealSort,
  hintPour,
  isComplete,
  isWon,
  pour,
  type SortDiff,
  type Tube,
} from "./sort";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  diff: SortDiff;
  tubes: Tube[];
  selected: number | null;
  hinted: number | null;
  elapsed: number;
  moves: number;
  helpOpen: boolean;
  deal: (diff?: SortDiff) => void;
  continueRun: () => void;
  tap: (i: number) => void;
  hint: () => void;
  undo: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setDiff: (diff: SortDiff) => void;
  setHelpOpen: (open: boolean) => void;
};

function rec(): SortRecords {
  return useGame.getState().records.sort;
}

function write(sort: SortRecords) {
  const records = { ...useGame.getState().records, sort };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(s: { diff: SortDiff; tubes: Tube[]; elapsed: number; moves: number }): SavedSort {
  return { diff: s.diff, tubes: cloneTubes(s.tubes), elapsed: s.elapsed, moves: s.moves };
}

function persistPlay(s: { diff: SortDiff; tubes: Tube[]; elapsed: number; moves: number; phase: Phase }) {
  if (s.phase !== "playing") return;
  write({ ...rec(), continue: snapshot(s) });
}

let history: Tube[][] = [];

function finishWin(diff: SortDiff, elapsed: number) {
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

export const useSort = create<Store>((set, get) => ({
  phase: "menu",
  diff: rec().diff,
  tubes: [],
  selected: null,
  hinted: null,
  elapsed: 0,
  moves: 0,
  helpOpen: false,

  deal: (d) => {
    unlockAudio();
    const diff = asSortDiff(d, get().diff);
    const puzzle = dealSort(diff);
    history = [];
    write({ ...rec(), diff, continue: { diff, tubes: cloneTubes(puzzle.tubes), elapsed: 0, moves: 0 } });
    set({
      phase: "playing",
      diff,
      tubes: puzzle.tubes,
      selected: null,
      hinted: null,
      elapsed: 0,
      moves: 0,
      helpOpen: false,
    });
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    history = [];
    set({
      phase: "playing",
      diff: saved.diff,
      tubes: cloneTubes(saved.tubes),
      selected: null,
      hinted: null,
      elapsed: saved.elapsed,
      moves: saved.moves,
      helpOpen: false,
    });
  },

  tap: (i) => {
    const s = get();
    if (s.phase !== "playing") return;
    if (isComplete(s.tubes[i] ?? [])) {
      if (s.selected == null) {
        sfxSelect();
        return;
      }
    }
    if (s.selected == null) {
      if (!s.tubes[i]?.length || isComplete(s.tubes[i]!)) {
        sfxError();
        return;
      }
      sfxSelect();
      set({ selected: i, hinted: null });
      return;
    }
    if (s.selected === i) {
      set({ selected: null });
      return;
    }
    const next = pour(s.tubes, s.selected, i);
    if (!next) {
      if (s.tubes[i]?.length && !isComplete(s.tubes[i]!)) {
        set({ selected: i, hinted: null });
        sfxSelect();
        return;
      }
      sfxError();
      return;
    }
    history.push(cloneTubes(s.tubes));
    if (history.length > 80) history.shift();
    sfxMatch();
    haptic("match");
    if (isWon(next.tubes)) {
      finishWin(s.diff, s.elapsed);
      sfxWin();
      haptic("win");
      set({ tubes: next.tubes, selected: null, hinted: null, moves: s.moves + 1, phase: "won" });
      return;
    }
    const moves = s.moves + 1;
    persistPlay({ ...s, tubes: next.tubes, moves, phase: "playing" });
    set({ tubes: next.tubes, selected: null, hinted: null, moves });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const h = hintPour(s.tubes);
    if (!h) {
      sfxError();
      return;
    }
    sfxHint();
    set({ selected: h.src, hinted: h.dst });
  },

  undo: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const prev = history.pop();
    if (!prev) {
      sfxError();
      return;
    }
    sfxSelect();
    persistPlay({ ...s, tubes: prev, moves: Math.max(0, s.moves - 1), phase: "playing" });
    set({ tubes: prev, selected: null, hinted: null, moves: Math.max(0, s.moves - 1) });
  },

  tick: (dt) => {
    const s = get();
    if (s.phase !== "playing") return;
    set({ elapsed: s.elapsed + dt });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused", selected: null });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => set({ phase: "menu", helpOpen: false, selected: null }),
  setDiff: (diff) => {
    write({ ...rec(), diff: asSortDiff(diff) });
    set({ diff });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
}));
