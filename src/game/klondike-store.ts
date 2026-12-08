import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  autoFinishStep,
  autoToFoundation,
  canAutoFinish,
  cloneState,
  dealKlondike,
  drawStock,
  findAutoMove,
  findHint,
  locCard,
  moveFoundationToTableau,
  moveTableauToFoundation,
  moveTableauToTableau,
  moveWasteToFoundation,
  moveWasteToTableau,
  type DrawCount,
  type Hint,
  type KlondikeState,
  type Loc,
  type RecycleMode,
} from "./klondike";
import { loadRecords, modeKey, saveRecords, type CardBackId, type KlondikeRecords } from "./persist";
import { useGame } from "./store";

type Phase = "menu" | "playing" | "paused" | "won";

type KStore = {
  phase: Phase;
  state: KlondikeState | null;
  selected: Loc | null;
  hinted: Hint | null;
  elapsed: number;
  helpOpen: boolean;
  finishing: boolean;
  deal: () => void;
  continueRun: () => void;
  tap: (loc: Loc) => void;
  undo: () => void;
  hint: () => void;
  finish: () => void;
  finishStep: () => boolean;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  tick: (dt: number) => void;
  setDraw: (draw: DrawCount) => void;
  setRecycle: (recycle: RecycleMode) => void;
  setCardBack: (cardBack: CardBackId) => void;
  setHelpOpen: (open: boolean) => void;
  saveContinue: () => void;
};

let undoStack: KlondikeState[] = [];

function kRec(): KlondikeRecords {
  return useGame.getState().records.klondike;
}

function writeKlondike(klondike: KlondikeRecords) {
  const records = { ...useGame.getState().records, klondike };
  saveRecords(records);
  useGame.setState({ records });
  return klondike;
}

function persistPlay(state: KlondikeState, elapsed: number) {
  const k = kRec();
  writeKlondike({
    ...k,
    continue: state.won ? null : { state: cloneState(state), elapsed },
  });
}

export const useKlondike = create<KStore>((set, get) => ({
  phase: "menu",
  state: null,
  selected: null,
  hinted: null,
  elapsed: 0,
  helpOpen: false,
  finishing: false,

  deal: () => {
    unlockAudio();
    undoStack = [];
    const k = kRec();
    const state = dealKlondike({ draw: k.draw, recycle: k.recycle });
    writeKlondike({
      ...k,
      games: k.games + 1,
      continue: { state: cloneState(state), elapsed: 0 },
    });
    set({ phase: "playing", state, selected: null, hinted: null, elapsed: 0, helpOpen: false, finishing: false });
    sfxSelect();
  },

  continueRun: () => {
    const saved = kRec().continue;
    if (!saved) return;
    undoStack = [];
    set({
      phase: "playing",
      state: cloneState(saved.state),
      selected: null,
      hinted: null,
      elapsed: saved.elapsed,
      helpOpen: false,
      finishing: false,
    });
  },

  tap: (loc) => {
    const s = get();
    if (s.phase !== "playing" || !s.state || s.state.won || s.finishing) return;
    const cur = s.state;

    if (loc.where === "stock") {
      const drawn = drawStock(cur);
      if (!drawn) {
        sfxError();
        haptic("error");
        return;
      }
      const next = drawn;
      undoStack.push(cloneState(cur));
      persistPlay(next, s.elapsed);
      set({ state: next, selected: null, hinted: null });
      sfxSelect();
      return;
    }

    if (s.selected) {
      const from = s.selected;
      if (sameLoc(from, loc)) {
        const up = autoToFoundation(cur, from);
        if (up) {
          const next = up;
          undoStack.push(cloneState(cur));
          persistPlay(next, s.elapsed);
          set({ state: next, selected: null, hinted: null, phase: next.won ? "won" : "playing" });
          if (next.won) {
            applyWin(next, s.elapsed);
            sfxWin();
          } else sfxMatch();
          return;
        }
        set({ selected: null });
        return;
      }
      const moved = tryMove(cur, from, loc);
      if (moved) {
        const next = moved;
        undoStack.push(cloneState(cur));
        persistPlay(next, s.elapsed);
        set({ state: next, selected: null, hinted: null, phase: next.won ? "won" : "playing" });
        if (next.won) {
          applyWin(next, s.elapsed);
          sfxWin();
        } else {
          sfxMatch();
          haptic("match");
        }
        return;
      }
    }

    const auto = findAutoMove(cur, loc);
    if (auto) {
      const next = auto;
      undoStack.push(cloneState(cur));
      persistPlay(next, s.elapsed);
      set({ state: next, selected: null, hinted: null, phase: next.won ? "won" : "playing" });
      if (next.won) {
        applyWin(next, s.elapsed);
        sfxWin();
      } else {
        sfxMatch();
        haptic("match");
      }
      return;
    }

    if (loc.where === "waste" && cur.waste.length) {
      set({ selected: { where: "waste" }, hinted: null });
      sfxSelect();
      return;
    }
    if (loc.where === "foundation" && cur.foundations[loc.i]!.length) {
      set({ selected: loc, hinted: null });
      sfxSelect();
      return;
    }
    if (loc.where === "tableau") {
      const pile = cur.tableau[loc.col]!;
      const card = pile[loc.index];
      if (!card?.faceUp) {
        sfxError();
        return;
      }
      set({ selected: loc, hinted: null });
      sfxSelect();
    }
  },

  undo: () => {
    if (get().finishing) return;
    const prev = undoStack.pop();
    if (!prev) return;
    const elapsed = get().elapsed;
    persistPlay(prev, elapsed);
    set({ state: prev, selected: null, hinted: null, phase: "playing" });
    sfxSelect();
  },

  hint: () => {
    const state = get().state;
    if (!state || get().phase !== "playing") return;
    const hinted = findHint(state);
    if (!hinted) {
      sfxError();
      return;
    }
    if (hinted.from.where === "stock") {
      get().tap({ where: "stock" });
      return;
    }
    set({ hinted, selected: hinted.from });
    sfxHint();
  },

  finish: () => {
    const cur = get().state;
    if (!cur || get().phase !== "playing" || get().finishing || !canAutoFinish(cur) || cur.won) return;
    undoStack.push(cloneState(cur));
    set({ finishing: true, selected: null, hinted: null });
  },

  finishStep: () => {
    const s = get();
    const cur = s.state;
    if (!cur || !s.finishing) return false;
    const next = autoFinishStep(cur);
    if (!next) {
      set({ finishing: false });
      return false;
    }
    persistPlay(next, s.elapsed);
    set({ state: next, selected: null, hinted: null, phase: next.won ? "won" : "playing", finishing: !next.won });
    if (next.won) {
      applyWin(next, s.elapsed);
      sfxWin();
      return false;
    }
    return true;
  },

  pause: () => {
    if (get().phase !== "playing" || get().finishing) return;
    get().saveContinue();
    set({ phase: "paused", helpOpen: false });
  },

  resume: () => {
    if (get().phase !== "paused") return;
    set({ phase: "playing" });
  },

  backToMenu: () => {
    const s = get();
    if (s.phase === "playing" || s.phase === "paused") s.saveContinue();
    undoStack = [];
    set({ phase: "menu", selected: null, hinted: null, helpOpen: false, finishing: false });
  },

  tick: (dt) => {
    const s = get();
    if (s.phase !== "playing") return;
    set({ elapsed: s.elapsed + dt });
  },

  setDraw: (draw) => {
    writeKlondike({ ...kRec(), draw });
  },

  setRecycle: (recycle) => {
    writeKlondike({ ...kRec(), recycle });
  },

  setCardBack: (cardBack) => {
    writeKlondike({ ...kRec(), cardBack });
  },

  setHelpOpen: (helpOpen) => set({ helpOpen }),

  saveContinue: () => {
    const s = get();
    if (!s.state || s.state.won) return;
    persistPlay(s.state, s.elapsed);
  },
}));

function sameLoc(a: Loc, b: Loc): boolean {
  if (a.where !== b.where) return false;
  if (a.where === "tableau" && b.where === "tableau") return a.col === b.col && a.index === b.index;
  if (a.where === "foundation" && b.where === "foundation") return a.i === b.i;
  return true;
}

function tryMove(state: KlondikeState, from: Loc, to: Loc): KlondikeState | null {
  if (from.where === "waste" && to.where === "foundation") return moveWasteToFoundation(state, to.i);
  if (from.where === "waste" && to.where === "tableau") return moveWasteToTableau(state, to.col);
  if (from.where === "tableau" && to.where === "foundation") {
    return moveTableauToFoundation(state, from.col, to.i);
  }
  if (from.where === "tableau" && to.where === "tableau") {
    return moveTableauToTableau(state, from.col, from.index, to.col);
  }
  if (from.where === "foundation" && to.where === "tableau") {
    return moveFoundationToTableau(state, from.i, to.col);
  }
  return null;
}

function applyWin(state: KlondikeState, _elapsed: number) {
  const k = kRec();
  const key = modeKey(state.draw, state.recycle);
  const prev = k.best[key];
  writeKlondike({
    ...k,
    wins: k.wins + 1,
    continue: null,
    best: {
      ...k.best,
      [key]: prev == null || state.score > prev ? state.score : prev,
    },
  });
}

export function hydrateKlondike() {
  const r = loadRecords();
  useGame.setState({ records: r });
}
