import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { dealMix, isMixWord, sizeAtProgress, type MixPuzzle, type MixSize } from "./wordmix";
import { saveRecords, type WordmixRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won";

type Store = {
  phase: Phase;
  size: MixSize;
  puzzle: MixPuzzle | null;
  found: string[];
  revealed: string[];
  trail: number[];
  notice: string;
  helpOpen: boolean;
  statsOpen: boolean;
  setSize: (size: MixSize) => void;
  deal: () => void;
  shuffle: () => void;
  startTrail: (i: number) => void;
  addTrail: (i: number) => void;
  endTrail: () => void;
  typeLetter: (ch: string) => void;
  dropLast: () => void;
  hint: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  resetProgress: () => void;
};

function rec(): WordmixRecords {
  return useGame.getState().records.wordmix;
}

function write(wordmix: WordmixRecords) {
  const records = { ...useGame.getState().records, wordmix };
  saveRecords(records);
  useGame.setState({ records });
}

let noticeTimer = 0;
function flash(set: (p: Partial<Store>) => void, notice: string) {
  window.clearTimeout(noticeTimer);
  set({ notice });
  noticeTimer = window.setTimeout(() => useWordmix.setState({ notice: "" }), 900);
}

export const useWordmix = create<Store>((set, get) => ({
  phase: "menu",
  size: sizeAtProgress(rec().cleared),
  puzzle: null,
  found: [],
  revealed: [],
  trail: [],
  notice: "",
  helpOpen: false,
  statsOpen: false,

  setSize: (size) => {
    write({ ...rec(), size });
    set({ size });
  },

  deal: () => {
    unlockAudio();
    const next = sizeAtProgress(rec().cleared);
    write({ ...rec(), size: next });
    set({
      phase: "playing",
      size: next,
      puzzle: dealMix(next),
      found: [],
      revealed: [],
      trail: [],
      notice: "",
      helpOpen: false,
      statsOpen: false,
    });
  },

  shuffle: () => {
    const p = get().puzzle;
    if (!p || get().phase !== "playing") return;
    sfxSelect();
    const letters = p.letters.slice();
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j]!, letters[i]!];
    }
    set({ puzzle: { ...p, letters }, trail: [] });
  },

  startTrail: (i) => {
    if (get().phase !== "playing") return;
    set({ trail: [i] });
  },

  addTrail: (i) => {
    const s = get();
    if (s.phase !== "playing" || !s.trail.length) return;
    const trail = s.trail;
    const last = trail[trail.length - 1];
    if (i === last) return;
    const prev = trail[trail.length - 2];
    if (prev === i) {
      set({ trail: trail.slice(0, -1) });
      return;
    }
    if (trail.includes(i)) return;
    set({ trail: [...trail, i] });
  },

  endTrail: () => {
    const s = get();
    const p = s.puzzle;
    if (s.phase !== "playing" || !p || s.trail.length < 3) {
      set({ trail: [] });
      return;
    }
    const word = s.trail.map((i) => p.letters[i]).join("");
    set({ trail: [] });
    if (s.found.includes(word)) {
      flash(set, "Already found");
      return;
    }
    if (p.words.includes(word)) {
      sfxMatch();
      haptic("match");
      const found = [...s.found, word];
      if (found.length === p.words.length) {
        sfxWin();
        haptic("win");
        const r = rec();
        const cleared = r.cleared + 1;
        write({
          ...r,
          games: r.games + 1,
          wins: r.wins + 1,
          streak: r.streak + 1,
          bestStreak: Math.max(r.bestStreak, r.streak + 1),
          cleared,
          size: sizeAtProgress(cleared),
        });
        set({ found, phase: "won" });
        return;
      }
      set({ found });
      return;
    }
    if (isMixWord(word)) {
      sfxSelect();
      flash(set, "Bonus word");
      return;
    }
    sfxError();
    flash(set, "Not a word");
  },

  typeLetter: (raw) => {
    const s = get();
    const p = s.puzzle;
    if (s.phase !== "playing" || !p) return;
    const ch = raw.toLowerCase();
    if (ch.length !== 1 || ch < "a" || ch > "z") return;
    const i = p.letters.findIndex((l, idx) => l === ch && !s.trail.includes(idx));
    if (i < 0) return;
    set({ trail: [...s.trail, i] });
  },

  dropLast: () => {
    const s = get();
    if (s.phase !== "playing" || !s.trail.length) return;
    set({ trail: s.trail.slice(0, -1) });
  },

  hint: () => {
    const s = get();
    const p = s.puzzle;
    if (s.phase !== "playing" || !p) return;
    const next = p.words.find((w) => !s.found.includes(w));
    if (!next) return;
    const key = `${next}-0`;
    if (s.revealed.includes(key)) {
      const idx = next.split("").findIndex((_, i) => !s.revealed.includes(`${next}-${i}`));
      if (idx < 0) return;
      sfxHint();
      set({ revealed: [...s.revealed, `${next}-${idx}`] });
      return;
    }
    sfxHint();
    set({ revealed: [...s.revealed, key] });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => set({ phase: "menu", helpOpen: false, statsOpen: false, trail: [] }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
  resetProgress: () => {
    write({ ...rec(), cleared: 0, size: 3 });
    set({ size: 3, phase: "menu", puzzle: null, found: [], revealed: [], trail: [] });
  },
}));
