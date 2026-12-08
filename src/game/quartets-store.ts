import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { LIVES, matchGroup, oneAway, pickPuzzle, shuffle, type QuartetGroup, type QuartetPuzzle } from "./quartets";
import { saveRecords, type QuartetsRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "lost";

type Store = {
  phase: Phase;
  puzzle: QuartetPuzzle | null;
  board: string[];
  selected: string[];
  solved: QuartetGroup[];
  mistakes: number;
  notice: string;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  toggle: (word: string) => void;
  submit: () => void;
  shuffleBoard: () => void;
  deselect: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  resetProgress: () => void;
};

function rec(): QuartetsRecords {
  return useGame.getState().records.quartets;
}

function write(quartets: QuartetsRecords) {
  const records = { ...useGame.getState().records, quartets };
  saveRecords(records);
  useGame.setState({ records });
}

let noticeTimer = 0;
function flash(set: (p: Partial<Store>) => void, notice: string) {
  window.clearTimeout(noticeTimer);
  set({ notice });
  noticeTimer = window.setTimeout(() => useQuartets.setState({ notice: "" }), 1100);
}

export const useQuartets = create<Store>((set, get) => ({
  phase: "menu",
  puzzle: null,
  board: [],
  selected: [],
  solved: [],
  mistakes: 0,
  notice: "",
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    const puzzle = pickPuzzle(rec().solvedIds);
    set({
      phase: "playing",
      puzzle,
      board: shuffle(puzzle.groups.flatMap((g) => g.words)),
      selected: [],
      solved: [],
      mistakes: 0,
      notice: "",
      helpOpen: false,
      statsOpen: false,
    });
  },

  toggle: (word) => {
    const s = get();
    if (s.phase !== "playing") return;
    if (s.solved.some((g) => g.words.includes(word))) return;
    sfxSelect();
    if (s.selected.includes(word)) {
      set({ selected: s.selected.filter((w) => w !== word) });
      return;
    }
    if (s.selected.length >= 4) return;
    set({ selected: [...s.selected, word] });
  },

  submit: () => {
    const s = get();
    const p = s.puzzle;
    if (s.phase !== "playing" || !p || s.selected.length !== 4) return;
    const hit = matchGroup(p, s.selected);
    if (hit) {
      sfxMatch();
      haptic("match");
      const solved = [...s.solved, hit].sort((a, b) => a.difficulty - b.difficulty);
      const board = s.board.filter((w) => !hit.words.includes(w));
      if (solved.length === 4) {
        sfxWin();
        haptic("win");
        const r = rec();
        const ids = r.solvedIds.includes(p.id) ? r.solvedIds : [...r.solvedIds, p.id];
        write({
          ...r,
          games: r.games + 1,
          wins: r.wins + 1,
          streak: r.streak + 1,
          bestStreak: Math.max(r.bestStreak, r.streak + 1),
          solvedIds: ids,
        });
        set({ solved, board: [], selected: [] });
        window.setTimeout(() => {
          if (useQuartets.getState().puzzle?.id === p.id) useQuartets.setState({ phase: "won" });
        }, 700);
        return;
      }
      set({ solved, board, selected: [] });
      return;
    }
    sfxError();
    haptic("error");
    const mistakes = s.mistakes + 1;
    if (mistakes >= LIVES) {
      sfxError();
      const r = rec();
      write({ ...r, games: r.games + 1, streak: 0 });
      const rest = p.groups.filter((g) => !s.solved.some((x) => x.category === g.category));
      set({
        mistakes,
        selected: [],
        solved: [...s.solved, ...rest].sort((a, b) => a.difficulty - b.difficulty),
        board: [],
      });
      window.setTimeout(() => {
        if (useQuartets.getState().puzzle?.id === p.id) useQuartets.setState({ phase: "lost" });
      }, 700);
      return;
    }
    flash(set, oneAway(p, s.selected) ? "One away" : "Not a group");
    set({ mistakes, selected: [] });
  },

  shuffleBoard: () => {
    const s = get();
    if (s.phase !== "playing") return;
    sfxSelect();
    set({ board: shuffle(s.board), selected: [] });
  },

  deselect: () => {
    if (get().phase !== "playing") return;
    set({ selected: [] });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => set({ phase: "menu", helpOpen: false, statsOpen: false, selected: [] }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
  resetProgress: () => {
    write({ ...rec(), solvedIds: [] });
    set({ phase: "menu", puzzle: null, board: [], selected: [], solved: [], mistakes: 0 });
  },
}));
