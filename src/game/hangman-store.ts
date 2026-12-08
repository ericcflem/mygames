import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxWin, unlockAudio } from "./audio";
import { MAX_WRONG, isWon, pickHang } from "./hangman";
import { saveRecords, type HangmanRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "lost";

type HStore = {
  phase: Phase;
  word: string;
  guessed: string[];
  wrong: number;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  guess: (ch: string) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): HangmanRecords {
  return useGame.getState().records.hangman;
}

function write(hangman: HangmanRecords) {
  const records = { ...useGame.getState().records, hangman };
  saveRecords(records);
  useGame.setState({ records });
}

export const useHangman = create<HStore>((set, get) => ({
  phase: "menu",
  word: "",
  guessed: [],
  wrong: 0,
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    set({
      phase: "playing",
      word: pickHang(),
      guessed: [],
      wrong: 0,
      helpOpen: false,
      statsOpen: false,
    });
  },

  guess: (raw) => {
    const s = get();
    if (s.phase !== "playing") return;
    const ch = raw.toLowerCase();
    if (ch.length !== 1 || ch < "a" || ch > "z") return;
    if (s.guessed.includes(ch)) return;
    const guessed = [...s.guessed, ch];
    const hit = s.word.includes(ch);
    if (hit) {
      sfxMatch();
      haptic("match");
      if (isWon(s.word, new Set(guessed))) {
        sfxWin();
        haptic("win");
        const r = rec();
        write({
          ...r,
          games: r.games + 1,
          wins: r.wins + 1,
          streak: r.streak + 1,
          bestStreak: Math.max(r.bestStreak, r.streak + 1),
        });
        set({ guessed, phase: "won" });
        return;
      }
      set({ guessed });
      return;
    }
    sfxError();
    haptic("error");
    const wrong = s.wrong + 1;
    if (wrong >= MAX_WRONG) {
      const r = rec();
      write({ ...r, games: r.games + 1, streak: 0 });
      set({ guessed, wrong, phase: "lost" });
      return;
    }
    set({ guessed, wrong });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => set({ phase: "menu", helpOpen: false, statsOpen: false }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
