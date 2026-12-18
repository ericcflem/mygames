import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  clonePeaks,
  dealPeaks,
  drawStock,
  leftover,
  peaksHint,
  playSlot,
  playableSlots,
  type PeaksLayout,
  type TripeaksState,
} from "./tripeaks";
import { defaultTripeaks, loadRecords, saveRecords, type TripeaksRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "stuck";

type GStore = {
  phase: Phase;
  state: TripeaksState | null;
  hinted: number | "stock" | null;
  elapsed: number;
  helpOpen: boolean;
  deal: () => void;
  continueRun: () => void;
  tapSlot: (i: number) => void;
  tapStock: () => void;
  hint: () => void;
  undo: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setWrap: (wrap: boolean) => void;
  saveContinue: () => void;
};

function rec(): TripeaksRecords {
  return useGame.getState().records.tripeaks;
}

function write(tripeaks: TripeaksRecords) {
  const records = { ...useGame.getState().records, tripeaks };
  saveRecords(records);
  useGame.setState({ records });
}

function layoutOf(): PeaksLayout {
  return useGame.getState().records.activeGame === "revpeaks" ? "reverse" : "classic";
}

function bestKey(layout: PeaksLayout, wrap: boolean): "classicWrap" | "classicPlain" | "reverseWrap" | "reversePlain" {
  if (layout === "classic") return wrap ? "classicWrap" : "classicPlain";
  return wrap ? "reverseWrap" : "reversePlain";
}

let history: TripeaksState[] = [];

function persistPlay(state: TripeaksState, elapsed: number) {
  const r = rec();
  write({
    ...r,
    continue: {
      ...r.continue,
      [state.layout]: state.won || state.stuck ? null : { state: clonePeaks(state), elapsed },
    },
  });
}

function finish(state: TripeaksState, elapsed: number) {
  const left = leftover(state);
  const r = rec();
  const key = bestKey(state.layout, state.wrap);
  const prev = r.bestLeft[key];
  const times = { ...defaultTripeaks.bestTime, ...r.bestTime };
  const stock = { ...defaultTripeaks.bestStock, ...r.bestStock };
  if (state.won) {
    const prevT = times[key];
    times[key] = prevT == null ? elapsed : Math.min(prevT, elapsed);
    const prevS = stock[key];
    const remain = state.stock.length;
    stock[key] = prevS == null ? remain : Math.max(prevS, remain);
  }
  write({
    ...r,
    tally: {
      ...r.tally,
      [state.layout]: {
        wins: r.tally[state.layout].wins + (state.won ? 1 : 0),
        games: r.tally[state.layout].games + 1,
      },
    },
    bestLeft: { ...r.bestLeft, [key]: prev == null ? left : Math.min(prev, left) },
    bestTime: times,
    bestStock: stock,
    continue: { ...r.continue, [state.layout]: null },
  });
}

export const useTripeaks = create<GStore>((set, get) => ({
  phase: "menu",
  state: null,
  hinted: null,
  elapsed: 0,
  helpOpen: false,

  deal: () => {
    unlockAudio();
    const state = dealPeaks({ layout: layoutOf(), wrap: rec().wrap });
    history = [];
    persistPlay(state, 0);
    set({ phase: "playing", state, hinted: null, elapsed: 0, helpOpen: false });
  },

  continueRun: () => {
    const saved = rec().continue[layoutOf()];
    if (!saved) return;
    unlockAudio();
    history = [];
    set({
      phase: "playing",
      state: clonePeaks(saved.state),
      hinted: null,
      elapsed: saved.elapsed,
      helpOpen: false,
    });
  },

  tapSlot: (i) => {
    const s = get();
    if (s.phase !== "playing" || !s.state) return;
    const next = playSlot(s.state, i);
    if (!next) {
      sfxError();
      return;
    }
    history.push(clonePeaks(s.state));
    sfxMatch();
    haptic("match");
    if (next.won) {
      sfxWin();
      haptic("win");
      finish(next, s.elapsed);
      set({ state: next, hinted: null, phase: "won" });
      return;
    }
    if (next.stuck) {
      finish(next, s.elapsed);
      set({ state: next, hinted: null, phase: "stuck" });
      return;
    }
    persistPlay(next, s.elapsed);
    set({ state: next, hinted: null });
  },

  tapStock: () => {
    const s = get();
    if (s.phase !== "playing" || !s.state) return;
    const next = drawStock(s.state);
    if (!next) {
      sfxError();
      return;
    }
    history.push(clonePeaks(s.state));
    sfxSelect();
    if (next.stuck) {
      finish(next, s.elapsed);
      set({ state: next, hinted: null, phase: "stuck" });
      return;
    }
    persistPlay(next, s.elapsed);
    set({ state: next, hinted: null });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing" || !s.state) return;
    const h = peaksHint(s.state);
    if (!h) {
      sfxError();
      return;
    }
    sfxHint();
    set({ hinted: "slot" in h ? h.slot : "stock" });
  },

  undo: () => {
    const prev = history.pop();
    if (!prev) return;
    const s = get();
    persistPlay(prev, s.elapsed);
    set({ state: prev, hinted: null, phase: "playing" });
  },

  tick: (dt) => {
    if (get().phase !== "playing") return;
    set({ elapsed: get().elapsed + dt });
  },

  pause: () => {
    if (get().phase === "playing") {
      const s = get();
      if (s.state) persistPlay(s.state, s.elapsed);
      set({ phase: "paused" });
    }
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    const s = get();
    if (s.phase === "playing" && s.state) persistPlay(s.state, s.elapsed);
    set({ phase: "menu", hinted: null, helpOpen: false });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setWrap: (wrap) => write({ ...rec(), wrap }),
  saveContinue: () => {
    const s = get();
    if (s.phase === "playing" && s.state) persistPlay(s.state, s.elapsed);
  },
}));

export function hydrateTripeaks() {
  loadRecords();
}

export function peaksPlayable(state: TripeaksState | null) {
  return state ? playableSlots(state) : [];
}
