import { create } from "zustand";
import { haptic, sfxError, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { CODE_LEN, CODE_TRIES, isWin, randomCode, scoreGuess, type Code, type CodeMarks } from "./code";
import { saveRecords, type CodeRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "lost";

export type CodeRow = { guess: Code; marks: CodeMarks };

type Store = {
  phase: Phase;
  secret: Code;
  rows: CodeRow[];
  current: Code;
  shakeKey: number;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  pushPeg: (color: number) => void;
  backspace: () => void;
  submit: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): CodeRecords {
  return useGame.getState().records.code;
}

function write(code: CodeRecords) {
  const records = { ...useGame.getState().records, code };
  saveRecords(records);
  useGame.setState({ records });
}

function finish(won: boolean, guessCount: number) {
  const r = rec();
  const games = r.games + 1;
  if (won) {
    const byGuess = r.byGuess.slice() as CodeRecords["byGuess"];
    const idx = Math.min(byGuess.length - 1, Math.max(0, guessCount - 1));
    byGuess[idx] += 1;
    const streak = r.streak + 1;
    write({
      ...r,
      games,
      wins: r.wins + 1,
      streak,
      bestStreak: Math.max(r.bestStreak, streak),
      byGuess,
    });
    return;
  }
  write({ ...r, games, misses: r.misses + 1, streak: 0 });
}

export const useCode = create<Store>((set, get) => ({
  phase: "menu",
  secret: [],
  rows: [],
  current: [],
  shakeKey: 0,
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    set({
      phase: "playing",
      secret: randomCode(),
      rows: [],
      current: [],
      shakeKey: 0,
      helpOpen: false,
      statsOpen: false,
    });
  },

  pushPeg: (color) => {
    const s = get();
    if (s.phase !== "playing") return;
    if (s.current.length >= CODE_LEN) return;
    sfxSelect();
    set({ current: [...s.current, color] });
  },

  backspace: () => {
    const s = get();
    if (s.phase !== "playing") return;
    if (!s.current.length) return;
    set({ current: s.current.slice(0, -1) });
  },

  submit: () => {
    const s = get();
    if (s.phase !== "playing") return;
    if (s.current.length < CODE_LEN) {
      sfxError();
      set({ shakeKey: s.shakeKey + 1 });
      return;
    }
    const marks = scoreGuess(s.current, s.secret);
    const rows = [...s.rows, { guess: s.current, marks }];
    if (isWin(marks)) {
      finish(true, rows.length);
      sfxWin();
      haptic("win");
      set({ rows, current: [], phase: "won" });
      return;
    }
    if (rows.length >= CODE_TRIES) {
      finish(false, rows.length);
      sfxError();
      set({ rows, current: [], phase: "lost" });
      return;
    }
    sfxSelect();
    set({ rows, current: [] });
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
