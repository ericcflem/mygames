import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { applyBackspace, emptySlots, slotsWord, WORD_LEN } from "./word";
import { isWord } from "./word-list";
import { pickSquare, squareSolved, type Square } from "./squarely";
import { saveRecords, type SquarelyRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  id: number;
  rows: Square | null;
  guesses: string[];
  slots: string[];
  cursor: number;
  shakeKey: number;
  notice: string;
  helpOpen: boolean;
  statsOpen: boolean;
  viewOpen: boolean;
  deal: () => void;
  typeLetter: (ch: string) => void;
  backspace: () => void;
  setCursor: (i: number) => void;
  submit: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  setViewOpen: (open: boolean) => void;
};

function rec(): SquarelyRecords {
  return useGame.getState().records.squarely;
}

function write(squarely: SquarelyRecords) {
  const records = { ...useGame.getState().records, squarely };
  saveRecords(records);
  useGame.setState({ records });
}

let noticeTimer = 0;
function flash(set: (p: Partial<Store>) => void, notice: string) {
  window.clearTimeout(noticeTimer);
  set({ notice });
  noticeTimer = window.setTimeout(() => useSquarely.setState({ notice: "" }), 900);
}

export const useSquarely = create<Store>((set, get) => ({
  phase: "menu",
  id: 0,
  rows: null,
  guesses: [],
  slots: emptySlots(),
  cursor: 0,
  shakeKey: 0,
  notice: "",
  helpOpen: false,
  statsOpen: false,
  viewOpen: false,

  deal: () => {
    unlockAudio();
    const next = pickSquare(rec().solvedIds);
    set({
      phase: "playing",
      id: next.id,
      rows: next.rows,
      guesses: [],
      slots: emptySlots(),
      cursor: 0,
      shakeKey: 0,
      notice: "",
      helpOpen: false,
      statsOpen: false,
      viewOpen: false,
    });
  },

  typeLetter: (ch) => {
    const s = get();
    if (s.phase !== "playing") return;
    const letter = ch.toLowerCase();
    if (!/^[a-z]$/.test(letter)) return;
    const slots = s.slots.slice();
    const at = Math.max(0, Math.min(WORD_LEN - 1, s.cursor));
    if (slots[at]) {
      const next = slots.findIndex((c, i) => i > at && !c);
      if (next < 0) return;
      slots[next] = letter;
      sfxSelect();
      set({ slots, cursor: Math.min(WORD_LEN - 1, next + 1) });
      return;
    }
    slots[at] = letter;
    sfxSelect();
    set({ slots, cursor: Math.min(WORD_LEN - 1, at + 1) });
  },

  backspace: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const next = applyBackspace(s.slots, s.cursor);
    set({ slots: next.slots, cursor: next.cursor });
  },

  setCursor: (i) => {
    if (get().phase !== "playing") return;
    set({ cursor: Math.max(0, Math.min(WORD_LEN - 1, i)) });
  },

  submit: () => {
    const s = get();
    if (s.phase !== "playing" || !s.rows) return;
    const word = slotsWord(s.slots);
    if (!word) {
      set({ shakeKey: s.shakeKey + 1 });
      flash(set, "Five letters");
      return;
    }
    if (!isWord(word)) {
      sfxError();
      set({ shakeKey: s.shakeKey + 1 });
      flash(set, "Not a word");
      return;
    }
    if (s.guesses.includes(word)) {
      sfxError();
      flash(set, "Already guessed");
      return;
    }
    const guesses = [...s.guesses, word];
    sfxMatch();
    haptic("match");
    if (squareSolved(s.rows, guesses)) {
      sfxWin();
      haptic("win");
      const r = rec();
      const n = guesses.length;
      const ids = r.solvedIds.includes(s.id) ? r.solvedIds : [...r.solvedIds, s.id];
      write({
        ...r,
        games: r.games + 1,
        wins: r.wins + 1,
        streak: r.streak + 1,
        bestStreak: Math.max(r.bestStreak, r.streak + 1),
        bestGuesses: r.bestGuesses === 0 ? n : Math.min(r.bestGuesses, n),
        totalGuesses: r.totalGuesses + n,
        solvedIds: ids,
      });
      set({ guesses, slots: emptySlots(), cursor: 0, phase: "won" });
      return;
    }
    set({ guesses, slots: emptySlots(), cursor: 0 });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused", viewOpen: false });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => set({ phase: "menu", helpOpen: false, statsOpen: false, viewOpen: false }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
  setViewOpen: (viewOpen) => set({ viewOpen }),
}));
