import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  YOU,
  canDraw,
  canPass,
  cloneTable,
  cpuPick,
  dealDominoes,
  drawBone,
  legalMoves,
  nextRound,
  passTurn,
  playBone,
  type DomFace,
  type DomPips,
  type DomGoal,
  type DomRules,
  type DomScoring,
  type DomSet,
  type DomTable,
  type Move,
  type PlayerCount,
} from "./dominoes";
import { saveRecords, type DominoRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "round" | "won";

type Store = {
  phase: Phase;
  table: DomTable | null;
  selected: number | null;
  helpOpen: boolean;
  deal: (opts?: Partial<Pick<DomTable, "set" | "players" | "rules" | "scoring" | "goal">>) => void;
  continueRun: () => void;
  tap: (id: number) => void;
  playEnd: (end: "L" | "R") => void;
  draw: () => void;
  pass: () => void;
  next: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setPlayers: (n: PlayerCount) => void;
  setSet: (s: DomSet) => void;
  setRules: (r: DomRules) => void;
  setScoring: (s: DomScoring) => void;
  setGoal: (g: DomGoal) => void;
  setFace: (f: DomFace) => void;
  setPips: (p: DomPips) => void;
  cpuTick: () => void;
};

function rec(): DominoRecords {
  return useGame.getState().records.dominoes;
}

function write(dominoes: DominoRecords) {
  const records = { ...useGame.getState().records, dominoes };
  saveRecords(records);
  useGame.setState({ records });
}

function persist(table: DomTable | null) {
  write({ ...rec(), continue: table ? cloneTable(table) : null });
}

function finishMatch(t: DomTable) {
  const r = rec();
  const youWin = t.matchWinner === YOU;
  write({
    ...r,
    games: r.games + 1,
    wins: r.wins + (youWin ? 1 : 0),
    continue: null,
  });
}

let cpuTimer = 0;
function armCpu() {
  window.clearTimeout(cpuTimer);
  cpuTimer = window.setTimeout(() => useDominoes.getState().cpuTick(), 1500);
}

export const useDominoes = create<Store>((set, get) => ({
  phase: "menu",
  table: rec().continue,
  selected: null,
  helpOpen: false,

  deal: (opts) => {
    unlockAudio();
    const r = rec();
    const setN = opts?.set ?? r.set;
    const players = opts?.players ?? r.players;
    const rules = opts?.rules ?? r.rules;
    const scoring = opts?.scoring ?? r.scoring;
    const goal = opts?.goal ?? r.goal;
    write({ ...r, set: setN, players, rules, scoring, goal });
    const table = dealDominoes({ set: setN, players, rules, scoring, goal });
    set({ phase: "playing", table, selected: null, helpOpen: false });
    persist(table);
    if (table.toAct !== YOU) armCpu();
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    set({ phase: saved.matchWinner != null ? "won" : saved.roundOver ? "round" : "playing", table: cloneTable(saved), selected: null });
    if (!saved.roundOver && saved.toAct !== YOU) armCpu();
  },

  tap: (id) => {
    const s = get();
    const t = s.table;
    if (!t || s.phase !== "playing" || t.toAct !== YOU) return;
    const moves = legalMoves(t, YOU).filter((m) => m.id === id);
    if (!moves.length) {
      sfxError();
      set({ selected: s.selected === id ? null : id });
      return;
    }
    if (moves.length === 1) {
      const m = moves[0]!;
      const next = playBone(t, YOU, m.id, m.end);
      if (!next) return;
      sfxMatch();
      haptic("match");
      finishPlay(next, set);
      return;
    }
    sfxSelect();
    set({ selected: id });
  },

  playEnd: (end) => {
    const s = get();
    const t = s.table;
    if (!t || s.selected == null || s.phase !== "playing") return;
    const next = playBone(t, YOU, s.selected, end);
    if (!next) {
      sfxError();
      return;
    }
    sfxMatch();
    haptic("match");
    finishPlay(next, set);
  },

  draw: () => {
    const s = get();
    const t = s.table;
    if (!t) return;
    const next = drawBone(t, YOU);
    if (!next) {
      sfxError();
      return;
    }
    sfxSelect();
    set({ table: next, selected: null });
    persist(next);
  },

  pass: () => {
    const s = get();
    const t = s.table;
    if (!t) return;
    const next = passTurn(t, YOU);
    if (!next) {
      sfxError();
      return;
    }
    sfxSelect();
    finishPlay(next, set);
  },

  next: () => {
    const s = get();
    if (!s.table) return;
    unlockAudio();
    const table = nextRound(s.table);
    set({ phase: "playing", table, selected: null });
    persist(table);
    if (table.toAct !== YOU) armCpu();
  },

  pause: () => {
    if (get().phase !== "playing") return;
    window.clearTimeout(cpuTimer);
    persist(get().table);
    set({ phase: "paused" });
  },

  resume: () => {
    if (get().phase !== "paused") return;
    set({ phase: "playing" });
    const t = get().table;
    if (t && !t.roundOver && t.toAct !== YOU) armCpu();
  },

  backToMenu: () => {
    window.clearTimeout(cpuTimer);
    persist(get().table);
    set({ phase: "menu", helpOpen: false, selected: null });
  },

  setHelpOpen: (open) => set({ helpOpen: open }),
  setPlayers: (n) => write({ ...rec(), players: n }),
  setSet: (s) => write({ ...rec(), set: s }),
  setRules: (r) => write({ ...rec(), rules: r }),
  setScoring: (s) => write({ ...rec(), scoring: s }),
  setGoal: (g) => write({ ...rec(), goal: g }),
  setFace: (f) => write({ ...rec(), face: f }),
  setPips: (p) => write({ ...rec(), pips: p }),

  cpuTick: () => {
    const s = get();
    const t = s.table;
    if (!t || s.phase !== "playing" || t.toAct === YOU || t.roundOver) return;
    const act = cpuPick(t, t.toAct);
    let next: DomTable | null = null;
    if (act.kind === "play") next = playBone(t, t.toAct, act.id, act.end);
    else if (act.kind === "draw") next = drawBone(t, t.toAct);
    else next = passTurn(t, t.toAct);
    if (!next) return;
    if (act.kind === "play") {
      sfxMatch();
      haptic("match");
    } else sfxSelect();
    finishPlay(next, set);
  },
}));

function finishPlay(next: DomTable, set: (p: Partial<Store>) => void) {
  if (next.matchWinner != null) {
    sfxWin();
    haptic("win");
    finishMatch(next);
    set({ table: next, selected: null, phase: "won" });
    return;
  }
  if (next.roundOver) {
    sfxWin();
    persist(next);
    set({ table: next, selected: null, phase: "round" });
    return;
  }
  persist(next);
  set({ table: next, selected: null });
  if (next.toAct !== YOU) armCpu();
}

export function youMoves(t: DomTable | null): Move[] {
  if (!t || t.toAct !== YOU || t.roundOver) return [];
  return legalMoves(t, YOU);
}

export { canDraw, canPass };
