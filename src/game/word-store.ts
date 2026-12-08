import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { applyWordFinish, loadRecords, saveRecords, type WordRecords } from "./persist";
import { useGame } from "./store";
import { MAX_GUESSES, WORD_LEN, applyBackspace, betterMark, emptySlots, evaluateGuess, nextEmptySlot, slotsWord, type Mark } from "./word";
import { isWord, pickWord } from "./word-list";

export type Phase = "menu" | "playing" | "paused" | "won" | "lost";

type WordStore = {
  phase: Phase;
  answer: string;
  guesses: string[];
  slots: string[];
  cursor: number;
  picked: boolean;
  marks: Mark[][];
  keyMarks: Partial<Record<string, Mark>>;
  shakeKey: number;
  helpOpen: boolean;
  statsOpen: boolean;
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
};

function wRec(): WordRecords {
  return useGame.getState().records.word;
}

function writeWord(word: WordRecords) {
  const records = { ...useGame.getState().records, word };
  saveRecords(records);
  useGame.setState({ records });
}

function empty() {
  return {
    answer: "",
    guesses: [] as string[],
    slots: emptySlots(),
    cursor: 0,
    picked: false,
    marks: [] as Mark[][],
    keyMarks: {} as Partial<Record<string, Mark>>,
    shakeKey: 0,
  };
}

export const useWord = create<WordStore>((set, get) => ({
  phase: "menu",
  ...empty(),
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    set({
      phase: "playing",
      ...empty(),
      answer: pickWord(),
      helpOpen: false,
      statsOpen: false,
    });
  },

  typeLetter: (ch) => {
    const s = get();
    if (s.phase !== "playing") return;
    const letter = ch.toLowerCase();
    if (!/^[a-z]$/.test(letter)) return;
    const slots = s.slots.slice();
    const at = Math.max(0, Math.min(WORD_LEN - 1, s.cursor));
    slots[at] = letter;
    sfxSelect();
    set({ slots, cursor: nextEmptySlot(slots, at) });
  },

  backspace: () => {
    const s = get();
    if (s.phase !== "playing") return;
    set(applyBackspace(s.slots, s.cursor));
  },

  setCursor: (i) => {
    const s = get();
    if (s.phase !== "playing") return;
    if (i < 0 || i >= WORD_LEN) return;
    set({ cursor: i, picked: true });
  },

  submit: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const guess = slotsWord(s.slots);
    if (!guess) {
      sfxError();
      haptic("error");
      set({ shakeKey: s.shakeKey + 1 });
      return;
    }
    if (!isWord(guess)) {
      sfxError();
      haptic("error");
      set({ shakeKey: s.shakeKey + 1 });
      return;
    }
    const row = evaluateGuess(guess, s.answer);
    const guesses = [...s.guesses, guess];
    const marks = [...s.marks, row];
    const keyMarks = { ...s.keyMarks };
    for (let i = 0; i < WORD_LEN; i++) {
      const ch = guess[i]!;
      keyMarks[ch] = betterMark(keyMarks[ch], row[i]!);
    }
    const won = row.every((m) => m === "correct");
    const lost = !won && guesses.length >= MAX_GUESSES;
    if (won) {
      sfxWin();
      haptic("win");
      writeWord(applyWordFinish(wRec(), true, guesses.length));
    } else if (lost) {
      sfxError();
      writeWord(applyWordFinish(wRec(), false, guesses.length));
    } else {
      sfxMatch();
    }
    set({
      guesses,
      marks,
      keyMarks,
      slots: emptySlots(),
      cursor: 0,
      picked: false,
      phase: won ? "won" : lost ? "lost" : "playing",
    });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => set({ phase: "menu", ...empty(), helpOpen: false, statsOpen: false }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));

export function hydrateWord() {
  loadRecords();
}
