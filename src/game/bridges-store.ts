import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  applyHint,
  cloneEdges,
  dealBridges,
  doneCount,
  isWon,
  sightTargets,
  toggleBridge,
  type BridgesDiff,
  type BridgesPuzzle,
  type Edge,
} from "./bridges";
import { saveRecords, type BridgesRecords, type SavedBridges } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  diff: BridgesDiff;
  puzzle: BridgesPuzzle | null;
  edges: Edge[];
  selected: number | null;
  targets: number[];
  hinted: [number, number] | null;
  elapsed: number;
  helpOpen: boolean;
  deal: (diff?: BridgesDiff) => void;
  continueRun: () => void;
  tap: (id: number) => void;
  link: (a: number, b: number) => void;
  hint: () => void;
  undo: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setDiff: (diff: BridgesDiff) => void;
  setHelpOpen: (open: boolean) => void;
};

function rec(): BridgesRecords {
  return useGame.getState().records.bridges;
}

function write(bridges: BridgesRecords) {
  const records = { ...useGame.getState().records, bridges };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(s: { diff: BridgesDiff; puzzle: BridgesPuzzle; edges: Edge[]; elapsed: number }): SavedBridges {
  return {
    diff: s.diff,
    puzzle: s.puzzle,
    edges: cloneEdges(s.edges),
    elapsed: s.elapsed,
  };
}

function persistPlay(s: { diff: BridgesDiff; puzzle: BridgesPuzzle | null; edges: Edge[]; elapsed: number }) {
  if (!s.puzzle) return;
  write({ ...rec(), continue: snapshot({ ...s, puzzle: s.puzzle }) });
}

let history: Edge[][] = [];

function finishWin(diff: BridgesDiff, elapsed: number) {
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

export const useBridges = create<Store>((set, get) => ({
  phase: "menu",
  diff: rec().diff,
  puzzle: null,
  edges: [],
  selected: null,
  targets: [],
  hinted: null,
  elapsed: 0,
  helpOpen: false,

  deal: (diff) => {
    unlockAudio();
    const next = diff ?? get().diff;
    write({ ...rec(), diff: next });
    const puzzle = dealBridges(next);
    history = [];
    set({
      phase: "playing",
      diff: next,
      puzzle,
      edges: [],
      selected: null,
      targets: [],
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
      puzzle: saved.puzzle,
      edges: cloneEdges(saved.edges),
      selected: null,
      targets: [],
      hinted: null,
      elapsed: saved.elapsed,
      helpOpen: false,
    });
  },

  tap: (id) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const { puzzle } = s;
    if (s.selected == null) {
      sfxSelect();
      set({ selected: id, targets: sightTargets(puzzle, s.edges, id), hinted: null });
      return;
    }
    if (s.selected === id) {
      set({ selected: null, targets: [] });
      return;
    }
    const next = toggleBridge(puzzle, s.edges, s.selected, id);
    if (!next) {
      sfxSelect();
      set({ selected: id, targets: sightTargets(puzzle, s.edges, id), hinted: null });
      return;
    }
    history.push(cloneEdges(s.edges));
    if (history.length > 80) history.shift();
    if (isWon(puzzle, next)) {
      sfxWin();
      haptic("win");
      finishWin(s.diff, s.elapsed);
      set({
        edges: next,
        selected: null,
        targets: [],
        hinted: null,
        phase: "won",
      });
      return;
    }
    sfxMatch();
    haptic("match");
    set({
      edges: next,
      selected: id,
      targets: sightTargets(puzzle, next, id),
      hinted: null,
    });
    persistPlay({ ...get(), edges: next, puzzle });
  },

  link: (a, b) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle || a === b) return;
    const { puzzle } = s;
    const next = toggleBridge(puzzle, s.edges, a, b);
    if (!next) {
      sfxSelect();
      set({ selected: b, targets: sightTargets(puzzle, s.edges, b), hinted: null });
      return;
    }
    history.push(cloneEdges(s.edges));
    if (history.length > 80) history.shift();
    if (isWon(puzzle, next)) {
      sfxWin();
      haptic("win");
      finishWin(s.diff, s.elapsed);
      set({
        edges: next,
        selected: null,
        targets: [],
        hinted: null,
        phase: "won",
      });
      return;
    }
    sfxMatch();
    haptic("match");
    set({
      edges: next,
      selected: b,
      targets: sightTargets(puzzle, next, b),
      hinted: null,
    });
    persistPlay({ ...get(), edges: next, puzzle });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const next = applyHint(s.puzzle, s.edges);
    if (!next) {
      sfxError();
      return;
    }
    history.push(cloneEdges(s.edges));
    sfxHint();
    const before = new Set(s.edges.map((e) => `${e.a}:${e.b}:${e.n}`));
    const changed = next.find((e) => !before.has(`${e.a}:${e.b}:${e.n}`));
    const removed = s.edges.find((e) => !next.some((n) => n.a === e.a && n.b === e.b && n.n === e.n));
    const pair: [number, number] | null = changed
      ? [changed.a, changed.b]
      : removed
        ? [removed.a, removed.b]
        : null;
    if (isWon(s.puzzle, next)) {
      sfxWin();
      haptic("win");
      finishWin(s.diff, s.elapsed);
      set({ edges: next, selected: null, targets: [], hinted: pair, phase: "won" });
      return;
    }
    set({ edges: next, selected: null, targets: [], hinted: pair });
    persistPlay({ ...get(), edges: next });
  },

  undo: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const prev = history.pop();
    if (!prev) {
      sfxError();
      return;
    }
    set({ edges: prev, selected: null, targets: [], hinted: null });
    persistPlay({ ...get(), edges: prev });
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
    set({ phase: "menu", helpOpen: false, selected: null, targets: [], hinted: null });
  },
  setDiff: (diff) => {
    write({ ...rec(), diff });
    set({ diff });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
}));

export { doneCount };
