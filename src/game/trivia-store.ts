import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { saveRecords, type TriviaRecords } from "./persist";
import { useGame } from "./store";
import { TRIVIA_ROUND, asTriviaMode, dealRound, dealRun, tallyAnswer, type TriviaMode, type TriviaQ } from "./trivia";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  mode: TriviaMode;
  cat: string | null;
  pendingCat: string | null;
  catOpen: boolean;
  round: TriviaQ[];
  index: number;
  picked: number | null;
  marks: boolean[];
  helpOpen: boolean;
  statsOpen: boolean;
  deal: (mode?: TriviaMode, cat?: string | null) => void;
  pick: (choice: number) => void;
  next: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  openCats: () => void;
  setCatOpen: (open: boolean) => void;
  setPendingCat: (cat: string | null) => void;
};

function rec(): TriviaRecords {
  return useGame.getState().records.trivia;
}

function write(trivia: TriviaRecords) {
  const records = { ...useGame.getState().records, trivia };
  saveRecords(records);
  useGame.setState({ records });
}

function finishTen(correct: number) {
  const r = rec();
  const games = r.games + 1;
  const perfect = correct === TRIVIA_ROUND;
  const streak = perfect ? r.streak + 1 : 0;
  write({
    ...r,
    games,
    correct: r.correct + correct,
    asked: r.asked + TRIVIA_ROUND,
    best: Math.max(r.best, correct),
    perfects: r.perfects + (perfect ? 1 : 0),
    streak,
    bestStreak: Math.max(r.bestStreak, streak),
  });
}

function finishRun(correct: number) {
  const r = rec();
  write({
    ...r,
    runGames: r.runGames + 1,
    runBest: Math.max(r.runBest, correct),
  });
}

function finishOpen(correct: number) {
  const r = rec();
  write({
    ...r,
    openGames: r.openGames + 1,
    openBest: Math.max(r.openBest, correct),
  });
}

function settleOpen(s: Store) {
  if ((s.phase === "playing" || s.phase === "paused") && s.mode === "open" && s.marks.length > 0) {
    finishOpen(s.marks.filter(Boolean).length);
  }
}

export const useTrivia = create<Store>((set, get) => ({
  phase: "menu",
  mode: "ten",
  cat: null,
  pendingCat: null,
  catOpen: false,
  round: [],
  index: 0,
  picked: null,
  marks: [],
  helpOpen: false,
  statsOpen: false,

  deal: (mode, cat) => {
    unlockAudio();
    const s = get();
    settleOpen(s);
    const nextMode = asTriviaMode(mode, s.mode);
    const filter = cat === undefined ? s.cat : cat;
    set({
      phase: "playing",
      mode: nextMode,
      cat: filter,
      catOpen: false,
      round: nextMode === "ten" ? dealRound(TRIVIA_ROUND, Math.random, filter) : dealRun(Math.random, filter),
      index: 0,
      picked: null,
      marks: [],
      helpOpen: false,
      statsOpen: false,
    });
  },

  pick: (choice) => {
    const s = get();
    if (s.phase !== "playing" || s.picked != null) return;
    const q = s.round[s.index];
    if (!q) return;
    const ok = choice === q.answer;
    const r = rec();
    write({ ...r, cats: tallyAnswer(r.cats ?? {}, q.cat, ok) });
    if (ok) {
      sfxMatch();
      haptic("match");
    } else {
      sfxError();
    }
    set({ picked: choice, marks: [...s.marks, ok] });
  },

  next: () => {
    const s = get();
    if (s.phase !== "playing" || s.picked == null) return;
    const lastOk = s.marks[s.marks.length - 1] === true;
    if (s.mode === "run" && !lastOk) {
      const correct = s.marks.filter(Boolean).length;
      finishRun(correct);
      if (correct >= 8) sfxWin();
      else sfxSelect();
      set({ phase: "won" });
      return;
    }
    if (s.mode === "ten") {
      const nxt = s.index + 1;
      if (nxt >= s.round.length) {
        const correct = s.marks.filter(Boolean).length;
        finishTen(correct);
        if (correct >= 8) sfxWin();
        else sfxSelect();
        set({ phase: "won" });
        return;
      }
      sfxSelect();
      set({ index: nxt, picked: null });
      return;
    }
    let round = s.round;
    if (s.index + 1 >= round.length) {
      const lastId = round[s.index]?.id;
      const more = dealRun(Math.random, s.cat).filter((q) => q.id !== lastId);
      round = [...round, ...more];
    }
    sfxSelect();
    set({ round, index: s.index + 1, picked: null });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    const s = get();
    if ((s.phase === "playing" || s.phase === "paused") && s.mode === "open" && s.marks.length > 0) {
      const correct = s.marks.filter(Boolean).length;
      finishOpen(correct);
      if (correct >= 8) sfxWin();
      else sfxSelect();
      set({ phase: "won", helpOpen: false, statsOpen: false, catOpen: false });
      return;
    }
    set({ phase: "menu", helpOpen: false, statsOpen: false, catOpen: false });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
  openCats: () =>
    set({ catOpen: true, pendingCat: get().cat, helpOpen: false, statsOpen: false }),
  setCatOpen: (catOpen) => set({ catOpen }),
  setPendingCat: (pendingCat) => set({ pendingCat }),
}));
