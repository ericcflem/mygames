import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxWin, unlockAudio } from "./audio";
import {
  MAX_WRONG,
  applyTap,
  generate,
  idleMarks,
  isWon,
  type CellMark,
  type CrossDiff,
  type Puzzle,
  type Tool,
} from "./crosssums";
import { saveRecords, type CrossRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "lost";

type Store = {
  phase: Phase;
  puzzle: Puzzle | null;
  marks: CellMark[];
  tool: Tool;
  wrong: number;
  flash: number | null;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: (diff?: CrossDiff) => void;
  setDiff: (diff: CrossDiff) => void;
  setTool: (tool: Tool) => void;
  tap: (index: number) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): CrossRecords {
  return useGame.getState().records.crosssums;
}

function write(crosssums: CrossRecords) {
  const records = { ...useGame.getState().records, crosssums };
  saveRecords(records);
  useGame.setState({ records });
}

export const useCrossSums = create<Store>((set, get) => ({
  phase: "menu",
  puzzle: null,
  marks: [],
  tool: "erase",
  wrong: 0,
  flash: null,
  helpOpen: false,
  statsOpen: false,

  deal: (diff) => {
    unlockAudio();
    const d = diff ?? rec().diff;
    if (diff && diff !== rec().diff) write({ ...rec(), diff });
    const puzzle = generate(d);
    set({
      phase: "playing",
      puzzle,
      marks: idleMarks(puzzle.size),
      tool: "erase",
      wrong: 0,
      flash: null,
      helpOpen: false,
      statsOpen: false,
    });
  },

  setDiff: (diff) => write({ ...rec(), diff }),

  setTool: (tool) => set({ tool }),

  tap: (index) => {
    const s = get();
    if (s.phase !== "playing" || !s.puzzle) return;
    const result = applyTap(s.puzzle, s.marks, s.tool, index);
    if (result.noop) return;
    if (result.mistake) {
      sfxError();
      haptic("error");
      const wrong = s.wrong + 1;
      if (wrong >= MAX_WRONG) {
        const r = rec();
        write({ ...r, games: r.games + 1, streak: 0 });
        set({ marks: result.marks, wrong, flash: index, phase: "lost" });
        return;
      }
      set({ marks: result.marks, wrong, flash: index });
      window.setTimeout(() => {
        if (get().flash === index) set({ flash: null });
      }, 280);
      return;
    }
    sfxMatch();
    haptic("match");
    if (isWon(s.puzzle, result.marks)) {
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
      set({ marks: result.marks, flash: null, phase: "won" });
      return;
    }
    set({ marks: result.marks, flash: null });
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
