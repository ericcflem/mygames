import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  cloneGolf,
  dealGolf,
  drawStock,
  golfHint,
  leftover,
  playCol,
  playableCols,
  type GolfState,
} from "./golf";
import { loadRecords, saveRecords, type GolfRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "stuck";

type GStore = {
  phase: Phase;
  state: GolfState | null;
  hinted: number | "stock" | null;
  elapsed: number;
  helpOpen: boolean;
  deal: () => void;
  continueRun: () => void;
  tapCol: (col: number) => void;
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

function rec(): GolfRecords {
  return useGame.getState().records.golf;
}

function write(golf: GolfRecords) {
  const records = { ...useGame.getState().records, golf };
  saveRecords(records);
  useGame.setState({ records });
}

let history: GolfState[] = [];

function persistPlay(state: GolfState, elapsed: number) {
  write({
    ...rec(),
    continue: state.won || state.stuck ? null : { state: cloneGolf(state), elapsed },
  });
}

function finish(state: GolfState) {
  const left = leftover(state);
  const r = rec();
  const key = state.wrap ? "wrap" : "plain";
  const prev = r.bestLeft[key];
  write({
    ...r,
    wins: r.wins + (state.won ? 1 : 0),
    games: r.games + 1,
    bestLeft: { ...r.bestLeft, [key]: prev == null ? left : Math.min(prev, left) },
    continue: null,
  });
}

export const useGolf = create<GStore>((set, get) => ({
  phase: "menu",
  state: null,
  hinted: null,
  elapsed: 0,
  helpOpen: false,

  deal: () => {
    unlockAudio();
    const state = dealGolf({ wrap: rec().wrap });
    history = [];
    persistPlay(state, 0);
    set({ phase: "playing", state, hinted: null, elapsed: 0, helpOpen: false });
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    history = [];
    set({
      phase: "playing",
      state: cloneGolf(saved.state),
      hinted: null,
      elapsed: saved.elapsed,
      helpOpen: false,
    });
  },

  tapCol: (col) => {
    const s = get();
    if (s.phase !== "playing" || !s.state) return;
    const next = playCol(s.state, col);
    if (!next) {
      sfxError();
      return;
    }
    history.push(cloneGolf(s.state));
    sfxMatch();
    haptic("match");
    if (next.won) {
      sfxWin();
      haptic("win");
      finish(next);
      set({ state: next, hinted: null, phase: "won" });
      return;
    }
    if (next.stuck) {
      finish(next);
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
    history.push(cloneGolf(s.state));
    sfxSelect();
    if (next.stuck) {
      finish(next);
      set({ state: next, hinted: null, phase: "stuck" });
      return;
    }
    persistPlay(next, s.elapsed);
    set({ state: next, hinted: null });
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing" || !s.state) return;
    const h = golfHint(s.state);
    if (!h) {
      sfxError();
      return;
    }
    sfxHint();
    set({ hinted: "col" in h ? h.col : "stock" });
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

export function hydrateGolf() {
  loadRecords();
}

export function golfPlayable(state: GolfState | null) {
  return state ? playableCols(state) : [];
}
