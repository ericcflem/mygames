import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { saveRecords, type WordchainRecords } from "./persist";
import { useGame } from "./store";
import { CHAIN_LEN, MISS_LIMIT, isMatch, pickChain, type ChainPuzzle } from "./wordchain";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  puzzle: ChainPuzzle | null;
  step: number;
  typed: string;
  misses: number;
  revealed: boolean[];
  shakeKey: number;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  tap: (ch: string) => void;
  dropLast: () => void;
  submit: () => void;
  skip: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): WordchainRecords {
  return useGame.getState().records.wordchain;
}

function write(wordchain: WordchainRecords) {
  const records = { ...useGame.getState().records, wordchain };
  saveRecords(records);
  useGame.setState({ records });
}

function startTyped(puzzle: ChainPuzzle, step: number) {
  return puzzle.words[step]![0] ?? "";
}

function finish(puzzle: ChainPuzzle, revealed: boolean[]) {
  const skipped = revealed.slice(1).filter(Boolean).length;
  const r = rec();
  const solvedIds = r.solvedIds.includes(puzzle.id) ? r.solvedIds : [...r.solvedIds, puzzle.id];
  const streak = r.streak + 1;
  write({
    ...r,
    wins: r.wins + 1,
    streak,
    bestStreak: Math.max(r.bestStreak, streak),
    solvedIds,
    perfect: skipped === 0 ? r.perfect + 1 : r.perfect,
  });
}

function missOut(set: (p: Partial<Store>) => void, puzzle: ChainPuzzle, step: number, revealed: boolean[]) {
  const nextRev = revealed.slice();
  nextRev[step] = true;
  const next = step + 1;
  sfxError();
  haptic("error");
  if (next >= CHAIN_LEN) {
    finish(puzzle, nextRev);
    sfxWin();
    haptic("win");
    set({ phase: "won", step: next, typed: "", misses: 0, revealed: nextRev });
    return;
  }
  set({
    step: next,
    typed: startTyped(puzzle, next),
    misses: 0,
    revealed: nextRev,
    shakeKey: 0,
  });
}

export const useWordchain = create<Store>((set, get) => ({
  phase: "menu",
  puzzle: null,
  step: 1,
  typed: "",
  misses: 0,
  revealed: [],
  shakeKey: 0,
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    const puzzle = pickChain(rec().solvedIds);
    write({ ...rec(), games: rec().games + 1 });
    set({
      phase: "playing",
      puzzle,
      step: 1,
      typed: startTyped(puzzle, 1),
      misses: 0,
      revealed: Array.from({ length: CHAIN_LEN }, (_, i) => i === 0),
      shakeKey: 0,
      helpOpen: false,
      statsOpen: false,
    });
  },

  tap: (ch) => {
    const { phase, puzzle, step, typed } = get();
    if (phase !== "playing" || !puzzle) return;
    const letter = ch.toLowerCase();
    if (!/^[a-z]$/.test(letter)) return;
    const word = puzzle.words[step]!;
    if (typed.length >= word.length) return;
    if (typed.length === 1 && letter === typed) return;
    sfxSelect();
    set({ typed: typed + letter });
  },

  dropLast: () => {
    const { phase, puzzle, step, typed } = get();
    if (phase !== "playing" || !puzzle) return;
    if (typed.length <= 1) return;
    set({ typed: typed.slice(0, -1) });
  },

  submit: () => {
    const { phase, puzzle, step, typed, misses, revealed } = get();
    if (phase !== "playing" || !puzzle) return;
    const word = puzzle.words[step]!;
    if (typed.length !== word.length) {
      sfxError();
      haptic("error");
      set({ shakeKey: get().shakeKey + 1 });
      return;
    }
    if (isMatch(typed, word)) {
      sfxMatch();
      haptic("match");
      const next = step + 1;
      if (next >= CHAIN_LEN) {
        finish(puzzle, revealed);
        sfxWin();
        haptic("win");
        set({ phase: "won", step: next, typed: "" });
        return;
      }
      set({ step: next, typed: startTyped(puzzle, next), misses: 0 });
      return;
    }
    const nextMiss = misses + 1;
    sfxError();
    haptic("error");
    if (nextMiss >= MISS_LIMIT) {
      missOut(set, puzzle, step, revealed);
      return;
    }
    set({ misses: nextMiss, typed: startTyped(puzzle, step), shakeKey: get().shakeKey + 1 });
  },

  skip: () => {
    const { phase, puzzle, step, revealed } = get();
    if (phase !== "playing" || !puzzle) return;
    missOut(set, puzzle, step, revealed);
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    if (get().phase === "playing" || get().phase === "paused") write({ ...rec(), streak: 0 });
    set({ phase: "menu", puzzle: null, helpOpen: false, statsOpen: false });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
