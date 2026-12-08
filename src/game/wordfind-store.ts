import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxWin, unlockAudio } from "./audio";
import { HINT_PENALTY, generate, matchWord, type FindDiff, type Pt, type Puzzle } from "./wordfind";
import { saveRecords, type WordFindRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  puzzle: Puzzle | null;
  found: string[];
  elapsed: number;
  hintCell: Pt | null;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: (diff?: FindDiff) => void;
  setDiff: (diff: FindDiff) => void;
  tryPath: (cells: Pt[]) => boolean;
  hint: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): WordFindRecords {
  return useGame.getState().records.wordfind;
}

function write(wordfind: WordFindRecords) {
  const records = { ...useGame.getState().records, wordfind };
  saveRecords(records);
  useGame.setState({ records });
}

export const useWordFind = create<Store>((set, get) => ({
  phase: "menu",
  puzzle: null,
  found: [],
  elapsed: 0,
  hintCell: null,
  helpOpen: false,
  statsOpen: false,

  deal: (diff) => {
    unlockAudio();
    const d = diff ?? rec().diff;
    if (diff && diff !== rec().diff) write({ ...rec(), diff });
    set({
      phase: "playing",
      puzzle: generate(d),
      found: [],
      elapsed: 0,
      hintCell: null,
      helpOpen: false,
      statsOpen: false,
    });
  },

  setDiff: (diff) => write({ ...rec(), diff }),

  tryPath: (cells) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return false;
    const hit = matchWord(s.puzzle, cells, new Set(s.found));
    if (!hit) {
      if (cells.length >= 2) {
        sfxError();
        haptic("error");
      }
      return false;
    }
    sfxMatch();
    haptic("match");
    const found = [...s.found, hit.word];
    const clearHint = s.hintCell && hit.cells.some((c) => c.r === s.hintCell!.r && c.c === s.hintCell!.c);
    if (found.length === s.puzzle.words.length) {
      sfxWin();
      haptic("win");
      const r = rec();
      const best = { ...r.best };
      const prev = best[r.diff];
      if (prev == null || s.elapsed < prev) best[r.diff] = s.elapsed;
      write({
        ...r,
        games: r.games + 1,
        wins: r.wins + 1,
        streak: r.streak + 1,
        bestStreak: Math.max(r.bestStreak, r.streak + 1),
        best,
      });
      set({ found, hintCell: clearHint ? null : s.hintCell, phase: "won" });
      return true;
    }
    set({ found, hintCell: clearHint ? null : s.hintCell });
    return true;
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const left = s.puzzle.words.filter((w) => !s.found.includes(w.word));
    if (!left.length) return;
    const w = left[Math.floor(Math.random() * left.length)]!;
    sfxHint();
    set({ hintCell: w.cells[0]!, elapsed: s.elapsed + HINT_PENALTY });
  },

  tick: (dt) => {
    if (get().phase !== "playing") return;
    set({ elapsed: get().elapsed + dt });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => set({ phase: "menu", helpOpen: false, statsOpen: false, hintCell: null }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));

