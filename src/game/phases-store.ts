import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  YOU,
  canDrawPile,
  canTakeDiscard,
  cloneTable,
  cpuTurn,
  dealPhases,
  discardCard,
  drawDiscard,
  drawPile,
  hitMeld,
  layPhase,
  nextRound,
  resolveSkip,
  type HandSort,
  type PhaseTable,
  type PlayerCount,
  type Seat,
} from "./phases";
import { saveRecords, type PhasesRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "over";

type Store = {
  phase: Phase;
  table: PhaseTable | null;
  players: PlayerCount;
  selected: number[];
  sortMode: HandSort;
  helpOpen: boolean;
  statsOpen: boolean;
  listOpen: boolean;
  deal: (players?: PlayerCount) => void;
  continueRun: () => void;
  nextHand: () => void;
  setPlayers: (n: PlayerCount) => void;
  toggle: (cardId: number) => void;
  setSortMode: (mode: HandSort) => void;
  clearSel: () => void;
  draw: () => void;
  takeDiscard: () => void;
  lay: () => void;
  hit: (owner: Seat, meldIndex: number) => void;
  discard: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  setListOpen: (open: boolean) => void;
  cpuTick: () => void;
};

function rec(): PhasesRecords {
  return useGame.getState().records.phases;
}

function write(phases: PhasesRecords) {
  const records = { ...useGame.getState().records, phases };
  saveRecords(records);
  useGame.setState({ records });
}

function persist(table: PhaseTable | null) {
  const r = rec();
  write({
    ...r,
    continue: table && table.matchWinner == null ? cloneTable(table) : null,
  });
}

function finishMatch(table: PhaseTable) {
  const r = rec();
  const won = table.matchWinner === YOU;
  const streak = won ? r.streak + 1 : 0;
  const earned = table.scores[YOU] ?? 0;
  write({
    players: table.players,
    wins: r.wins + (won ? 1 : 0),
    games: r.games + 1,
    streak,
    bestStreak: Math.max(r.bestStreak, streak),
    best: r.best == null ? earned : Math.min(r.best, earned),
    continue: null,
  });
}

let cpuTimer: ReturnType<typeof setTimeout> | null = null;
let overTimer: ReturnType<typeof setTimeout> | null = null;

function clearCpu() {
  if (cpuTimer) {
    clearTimeout(cpuTimer);
    cpuTimer = null;
  }
}

function clearOver() {
  if (overTimer) {
    clearTimeout(overTimer);
    overTimer = null;
  }
}

const CPU_FIRST = 1400;
const CPU_AGAIN = 1700;

function armCpu(delay = CPU_FIRST) {
  clearCpu();
  cpuTimer = setTimeout(() => {
    cpuTimer = null;
    usePhases.getState().cpuTick();
  }, delay);
}

function showOver(table: PhaseTable) {
  clearCpu();
  clearOver();
  overTimer = setTimeout(() => {
    overTimer = null;
    const s = usePhases.getState();
    if (s.table !== table || s.phase === "menu") return;
    usePhases.setState({ phase: "over" });
  }, 1100);
}

function afterMove(table: PhaseTable, delay = CPU_FIRST) {
  if (table.winner != null) {
    if (table.matchWinner != null) finishMatch(table);
    else persist(table);
    usePhases.setState({ table, selected: [], phase: "playing" });
    if (table.winner === YOU || table.matchWinner === YOU) {
      sfxWin();
      haptic("win");
    } else {
      sfxError();
      haptic("error");
    }
    showOver(table);
    return;
  }
  persist(table);
  usePhases.setState({ table, selected: [], phase: "playing" });
  if (table.toAct !== YOU || table.skipped[table.toAct]) armCpu(delay);
}

export const usePhases = create<Store>((set, get) => ({
  phase: "menu",
  table: null,
  players: 2,
  selected: [],
  sortMode: "color",
  helpOpen: false,
  statsOpen: false,
  listOpen: false,

  deal: (players) => {
    unlockAudio();
    clearCpu();
    clearOver();
    const n = players ?? get().players;
    const table = dealPhases(n);
    const r = rec();
    write({ ...r, players: n, continue: cloneTable(table) });
    set({ phase: "playing", table, players: n, selected: [], helpOpen: false, statsOpen: false, listOpen: false });
    sfxSelect();
    if (table.toAct !== YOU || table.skipped[table.toAct]) armCpu();
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    clearCpu();
    clearOver();
    const table = cloneTable(saved);
    set({ phase: "playing", table, players: table.players, selected: [], helpOpen: false, statsOpen: false });
    if ((table.toAct !== YOU || table.skipped[table.toAct]) && table.winner == null) armCpu();
  },

  nextHand: () => {
    const t = get().table;
    if (!t) {
      get().deal();
      return;
    }
    unlockAudio();
    clearCpu();
    clearOver();
    const table = nextRound(t);
    persist(table);
    set({ phase: "playing", table, players: table.players, selected: [], helpOpen: false, statsOpen: false });
    sfxSelect();
    if (table.toAct !== YOU || table.skipped[table.toAct]) armCpu();
  },

  setPlayers: (n) => {
    const r = rec();
    write({ ...r, players: n });
    set({ players: n });
  },

  setSortMode: (mode) => set({ sortMode: mode }),

  toggle: (cardId) => {
    const s = get();
    if (s.phase !== "playing" || !s.table || s.table.toAct !== YOU || s.table.stage !== "play") return;
    const has = s.selected.includes(cardId);
    set({ selected: has ? s.selected.filter((id) => id !== cardId) : [...s.selected, cardId] });
  },

  clearSel: () => set({ selected: [] }),

  draw: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table || s.table.toAct !== YOU || !canDrawPile(s.table)) return;
    const next = drawPile(s.table);
    if (!next) {
      sfxError();
      return;
    }
    sfxSelect();
    persist(next);
    set({ table: next, selected: [] });
  },

  takeDiscard: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table || s.table.toAct !== YOU) return;
    if (s.table.stage === "play" && s.selected.length === 1) {
      const next = discardCard(s.table, s.selected[0]!);
      if (!next) {
        sfxError();
        haptic("error");
        return;
      }
      sfxMatch();
      haptic("match");
      afterMove(next, next.skipped[next.toAct] ? 1600 : CPU_FIRST);
      return;
    }
    if (!canTakeDiscard(s.table)) return;
    const next = drawDiscard(s.table);
    if (!next) {
      sfxError();
      return;
    }
    sfxSelect();
    persist(next);
    set({ table: next, selected: [] });
  },

  lay: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table || s.table.toAct !== YOU) return;
    const next = layPhase(s.table, s.selected);
    if (!next) {
      sfxError();
      haptic("error");
      return;
    }
    sfxMatch();
    haptic("match");
    afterMove(next);
  },

  hit: (owner, meldIndex) => {
    const s = get();
    if (s.phase !== "playing" || !s.table || s.table.toAct !== YOU) return;
    if (s.selected.length !== 1) {
      sfxError();
      return;
    }
    const next = hitMeld(s.table, s.selected[0]!, owner, meldIndex);
    if (!next) {
      sfxError();
      haptic("error");
      return;
    }
    sfxMatch();
    haptic("match");
    afterMove(next);
  },

  discard: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table || s.table.toAct !== YOU) return;
    if (s.selected.length !== 1) {
      sfxError();
      return;
    }
    const next = discardCard(s.table, s.selected[0]!);
    if (!next) {
      sfxError();
      haptic("error");
      return;
    }
    sfxMatch();
    haptic("match");
    afterMove(next, next.skipped[next.toAct] ? 1600 : CPU_FIRST);
  },

  cpuTick: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table) return;
    if (s.table.winner != null) return;
    const before = s.table;
    const next = cpuTurn(before);
    const played =
      next.discard.length > before.discard.length ||
      next.laid.some((ms, i) => ms.length !== before.laid[i]!.length || ms.some((m, j) => m.cards.length !== before.laid[i]![j]?.cards.length));
    if (played) {
      sfxMatch();
      haptic("match");
    } else if (next !== before) sfxSelect();
    if (next.winner != null) {
      if (next.matchWinner != null) finishMatch(next);
      else persist(next);
      set({ table: next, selected: [] });
      if (next.winner === YOU || next.matchWinner === YOU) {
        sfxWin();
        haptic("win");
      } else sfxError();
      showOver(next);
      return;
    }
    persist(next);
    set({ table: next, selected: [] });
    if (next.toAct !== YOU || next.skipped[next.toAct]) armCpu(CPU_AGAIN);
  },

  pause: () => {
    if (get().phase === "playing") {
      clearCpu();
      if (get().table?.winner != null) {
        clearOver();
        set({ phase: "over" });
      } else set({ phase: "paused" });
    }
  },
  resume: () => {
    if (get().phase !== "paused") return;
    set({ phase: "playing" });
    const t = get().table;
    if (t && t.winner == null && (t.toAct !== YOU || t.skipped[t.toAct])) armCpu();
  },
  backToMenu: () => {
    clearCpu();
    clearOver();
    const t = get().table;
    if (t && t.matchWinner == null && get().phase !== "menu") persist(t);
    set({ phase: "menu", helpOpen: false, statsOpen: false, selected: [] });
  },
  setHelpOpen: (open) => set({ helpOpen: open }),
  setStatsOpen: (open) => set({ statsOpen: open }),
  setListOpen: (open) => set({ listOpen: open }),
}));
