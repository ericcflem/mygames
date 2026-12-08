import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  BOX_GOAL,
  BOX_MIN,
  canStep,
  dealBox,
  isBoxWord,
  sideOf,
  type BoxPuzzle,
} from "./letterbox";
import { saveRecords, type LetterboxRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  puzzle: BoxPuzzle | null;
  trail: string;
  found: string[];
  notice: string;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  tap: (ch: string) => void;
  dropLast: () => void;
  submit: () => void;
  finish: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): LetterboxRecords {
  return useGame.getState().records.letterbox;
}

function write(letterbox: LetterboxRecords) {
  const records = { ...useGame.getState().records, letterbox };
  saveRecords(records);
  useGame.setState({ records });
}

let noticeTimer = 0;
function flash(set: (p: Partial<Store>) => void, notice: string) {
  window.clearTimeout(noticeTimer);
  set({ notice });
  noticeTimer = window.setTimeout(() => useLetterbox.setState({ notice: "" }), 900);
}

function neededStart(found: string[]) {
  if (!found.length) return "";
  const last = found[found.length - 1]!;
  return last[last.length - 1]!;
}

export const useLetterbox = create<Store>((set, get) => ({
  phase: "menu",
  puzzle: null,
  trail: "",
  found: [],
  notice: "",
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    set({
      phase: "playing",
      puzzle: dealBox(),
      trail: "",
      found: [],
      notice: "",
      helpOpen: false,
      statsOpen: false,
    });
  },

  tap: (raw) => {
    const s = get();
    const p = s.puzzle;
    const ch = raw.toLowerCase();
    if (s.phase !== "playing" || !p) return;
    if (sideOf(p, ch) < 0) return;
    if (!s.trail) {
      const need = neededStart(s.found);
      if (need && ch !== need) return;
      sfxSelect();
      set({ trail: ch });
      return;
    }
    const last = s.trail[s.trail.length - 1]!;
    if (!canStep(p, last, ch)) return;
    sfxSelect();
    set({ trail: s.trail + ch });
  },

  dropLast: () => {
    const s = get();
    if (s.phase !== "playing" || !s.trail) return;
    if (s.found.length && s.trail.length <= 1) return;
    set({ trail: s.trail.slice(0, -1) });
  },

  submit: () => {
    const s = get();
    const p = s.puzzle;
    if (s.phase !== "playing" || !p) return;
    const word = s.trail.toLowerCase();
    if (word.length < BOX_MIN) {
      flash(set, "Too short");
      return;
    }
    const need = neededStart(s.found);
    if (need && word[0] !== need) {
      flash(set, `Start with ${need.toUpperCase()}`);
      return;
    }
    if (s.found.includes(word)) {
      flash(set, "Already used");
      return;
    }
    if (!isBoxWord(p, word)) {
      sfxError();
      flash(set, "Not a word");
      return;
    }
    sfxMatch();
    haptic("match");
    const found = [...s.found, word];
    const seed = word[word.length - 1]!;
    set({ found, trail: seed });
  },

  finish: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const n = s.found.length;
    const r = rec();
    const reached = n >= BOX_GOAL;
    write({
      ...r,
      games: r.games + 1,
      wins: r.wins + (reached ? 1 : 0),
      streak: reached ? r.streak + 1 : 0,
      bestStreak: reached ? Math.max(r.bestStreak, r.streak + 1) : r.bestStreak,
      bestWords: Math.max(r.bestWords, n),
    });
    if (n > 0) {
      sfxWin();
      haptic("win");
    }
    set({ phase: "won", trail: s.found.length ? s.trail : "" });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => set({ phase: "menu", helpOpen: false, statsOpen: false, trail: "" }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
