import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxShuffle, sfxWin, unlockAudio } from "./audio";
import {
  adjacent,
  BOGGLE_MIN,
  BOGGLE_TIME,
  findPath,
  pathWord,
  scoreWord,
  scoreWords,
  solveBoard,
  throwBoard,
  typeLetter,
  type BoggleDice,
  type BoggleMode,
} from "./boggle";
import { defaultBoggle, saveRecords, type BoggleRecords, type SavedBoggle } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "over";
export type Flash = "ok" | "dup" | "miss" | "short" | null;

type Store = {
  phase: Phase;
  cells: string[];
  all: string[];
  found: string[];
  path: number[];
  typed: string;
  elapsed: number;
  mode: BoggleMode;
  dice: BoggleDice;
  flash: Flash;
  dealKey: number;
  helpOpen: boolean;
  statsOpen: boolean;
  missedOpen: boolean;
  turn: number;
  deal: () => void;
  continueRun: () => void;
  tap: (i: number) => void;
  type: (ch: string) => void;
  erase: () => void;
  submit: () => void;
  clearPath: () => void;
  rotate: () => void;
  tick: (dt: number) => void;
  pause: () => void;
  resume: () => void;
  finish: () => void;
  backToMenu: () => void;
  setMode: (mode: BoggleMode) => void;
  setDice: (dice: BoggleDice) => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  setMissedOpen: (open: boolean) => void;
};

function rec(): BoggleRecords {
  return useGame.getState().records.boggle ?? defaultBoggle;
}

function write(boggle: BoggleRecords) {
  const records = { ...useGame.getState().records, boggle };
  saveRecords(records);
  useGame.setState({ records });
}

function snapshot(s: Store): SavedBoggle | null {
  if (s.phase !== "playing" && s.phase !== "paused") return null;
  if (!s.cells.length) return null;
  return {
    cells: s.cells.slice(),
    found: s.found.slice(),
    elapsed: s.elapsed,
    mode: s.mode,
    dice: s.dice,
  };
}

function persistPlay(s: Store) {
  write({ ...rec(), continue: snapshot(s) });
}

function closeRound(score: number, mode: BoggleMode) {
  const r = rec();
  const prev = r.best[mode];
  write({
    ...r,
    games: r.games + 1,
    best: { ...r.best, [mode]: prev == null ? score : Math.max(prev, score) },
    continue: null,
  });
}

const blank: string[] = Array.from({ length: 16 }, () => "");
let flashTimer: ReturnType<typeof setTimeout> | null = null;

export const useBoggle = create<Store>((set, get) => ({
  phase: "menu",
  cells: blank,
  all: [],
  found: [],
  path: [],
  typed: "",
  elapsed: 0,
  mode: rec().mode,
  dice: rec().dice,
  flash: null,
  dealKey: 0,
  helpOpen: false,
  statsOpen: false,
  missedOpen: false,
  turn: 0,

  deal: () => {
    unlockAudio();
    sfxShuffle();
    const r = rec();
    const cells = throwBoard(r.dice);
    const all = solveBoard(cells);
    set({
      phase: "playing",
      cells,
      all,
      found: [],
      path: [],
      typed: "",
      elapsed: 0,
      mode: r.mode,
      dice: r.dice,
      flash: null,
      dealKey: get().dealKey + 1,
      helpOpen: false,
      statsOpen: false,
      missedOpen: false,
      turn: 0,
    });
    persistPlay(get());
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    const all = solveBoard(saved.cells);
    const timedOut = saved.mode === "timed" && saved.elapsed >= BOGGLE_TIME;
    set({
      phase: timedOut ? "over" : "playing",
      cells: saved.cells.slice(),
      all,
      found: saved.found.slice(),
      path: [],
      typed: "",
      elapsed: saved.elapsed,
      mode: saved.mode,
      dice: saved.dice,
      flash: null,
      helpOpen: false,
      statsOpen: false,
      missedOpen: false,
    });
    if (timedOut) closeRound(scoreWords(saved.found), saved.mode);
  },

  tap: (i) => {
    const s = get();
    if (s.phase !== "playing") return;
    const last = s.path[s.path.length - 1];
    let path: number[];
    if (s.path.includes(i)) {
      if (i === last) path = s.path.slice(0, -1);
      else path = s.path.slice(0, s.path.indexOf(i) + 1);
    } else if (last == null || adjacent(last, i)) {
      path = s.path.concat(i);
    } else {
      path = [i];
    }
    sfxSelect();
    set({ path, typed: pathWord(s.cells, path), flash: null });
  },

  type: (ch) => {
    const s = get();
    if (s.phase !== "playing") return;
    const next = typeLetter(s.cells, s.typed, s.path, ch);
    if (!next) return;
    sfxSelect();
    set({ typed: next.typed, path: next.path, flash: null });
  },

  erase: () => {
    const s = get();
    if (s.phase !== "playing" || !s.typed) return;
    const typed = s.typed.slice(0, -1);
    const path = typed ? findPath(s.cells, typed, s.path) ?? [] : [];
    set({ typed, path, flash: null });
  },

  submit: () => {
    const s = get();
    if (s.phase !== "playing") return;
    const word = pathWord(s.cells, s.path);
    const ping = (flash: Flash, clear = false) => {
      if (flashTimer) clearTimeout(flashTimer);
      set({ flash });
      flashTimer = setTimeout(() => {
        if (get().flash !== flash) return;
        set(clear ? { flash: null, path: [], typed: "" } : { flash: null });
      }, 700);
    };
    if (s.typed !== word || word.length < BOGGLE_MIN) {
      sfxError();
      haptic("error");
      ping("short");
      return;
    }
    if (s.found.includes(word)) {
      if (s.flash === "ok") return;
      sfxError();
      ping("dup", true);
      return;
    }
    if (!s.all.includes(word)) {
      sfxError();
      haptic("error");
      ping("miss", true);
      return;
    }
    sfxMatch();
    haptic("match");
    const found = [word, ...s.found];
    set({ found, flash: "ok" });
    persistPlay({ ...get(), found, path: [], typed: "" });
    ping("ok", true);
  },

  clearPath: () => {
    if (get().phase !== "playing") return;
    set({ path: [], typed: "", flash: null });
  },

  rotate: () => {
    if (!get().cells.length) return;
    set({ turn: (get().turn + 1) & 3 });
  },

  tick: (dt) => {
    const s = get();
    if (s.phase !== "playing") return;
    const elapsed = s.elapsed + dt;
    if (s.mode === "timed" && elapsed >= BOGGLE_TIME) {
      sfxWin();
      haptic("win");
      closeRound(scoreWords(s.found), s.mode);
      set({ elapsed: BOGGLE_TIME, phase: "over", path: [], typed: "", flash: null });
      return;
    }
    set({ elapsed });
  },

  pause: () => {
    if (get().phase === "playing") {
      persistPlay(get());
      set({ phase: "paused" });
    }
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  finish: () => {
    const s = get();
    if (s.phase !== "playing" && s.phase !== "paused") return;
    closeRound(scoreWords(s.found), s.mode);
    set({ phase: "over", path: [], typed: "", flash: null });
  },
  backToMenu: () => {
    const s = get();
    if (s.phase === "playing") persistPlay(s);
    set({ phase: "menu", helpOpen: false, statsOpen: false, missedOpen: false, path: [], typed: "" });
  },
  setMode: (mode) => {
    write({ ...rec(), mode });
    set({ mode });
  },
  setDice: (dice) => {
    write({ ...rec(), dice });
    set({ dice });
  },
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
  setMissedOpen: (missedOpen) => set({ missedOpen }),
}));

export function boggleScore() {
  return scoreWords(useBoggle.getState().found);
}
