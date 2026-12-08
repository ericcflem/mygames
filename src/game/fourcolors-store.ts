import { create } from "zustand";
import { haptic, sfxError, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import {
  YOU,
  canCallUno,
  canChallenge,
  canDraw,
  canKeep,
  callUno,
  catchUno,
  challengeDrawFour,
  chooseColor,
  cloneTable,
  cpuTurn,
  dealColors,
  drawCard,
  keepDrawn,
  nextRound,
  playCard,
  takeDrawFour,
  type ColorTable,
  type Hue,
  type PlayerCount,
  type Seat,
} from "./fourcolors";
import { saveRecords, type ColorsRecords } from "./persist";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "over";

type Store = {
  phase: Phase;
  table: ColorTable | null;
  players: PlayerCount;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: (players?: PlayerCount) => void;
  continueRun: () => void;
  nextHand: () => void;
  setPlayers: (n: PlayerCount) => void;
  play: (cardId: number) => void;
  pickColor: (hue: Hue) => void;
  draw: () => void;
  keep: () => void;
  shoutUno: () => void;
  catchPlayer: (seat: Seat) => void;
  challenge: () => void;
  takeFour: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
  cpuTick: () => void;
};

function rec(): ColorsRecords {
  return useGame.getState().records.colors;
}

function write(colors: ColorsRecords) {
  const records = { ...useGame.getState().records, colors };
  saveRecords(records);
  useGame.setState({ records });
}

function persist(table: ColorTable | null) {
  const r = rec();
  write({
    ...r,
    continue: table && table.matchWinner == null ? cloneTable(table) : null,
  });
}

function finishMatch(table: ColorTable) {
  const r = rec();
  const won = table.matchWinner === YOU;
  const streak = won ? r.streak + 1 : 0;
  const earned = table.matchScores[YOU] ?? 0;
  write({
    players: table.players,
    wins: r.wins + (won ? 1 : 0),
    games: r.games + 1,
    streak,
    bestStreak: Math.max(r.bestStreak, streak),
    best: r.best == null ? earned : Math.max(r.best, earned),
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

function forgotUno(table: ColorTable): boolean {
  return table.hands[YOU]!.length === 1 && !table.calledUno[YOU] && table.winner == null;
}

const CPU_FIRST = 1400;
const CPU_AGAIN = 1900;
const CPU_ACTION = 2200;

function cpuPace(before: ColorTable, next: ColorTable): number {
  if (next.choosing) return 800;
  if (next.challenge) return CPU_ACTION;
  const played = next.discard.length > before.discard.length;
  const top = next.discard[next.discard.length - 1];
  const action =
    played &&
    top &&
    (top.rank === "skip" || top.rank === "reverse" || top.rank === "draw2" || top.rank === "wild" || top.rank === "wild4");
  const extra = next.toAct === before.toAct;
  if (action) return extra ? CPU_ACTION : CPU_AGAIN;
  if (extra) return CPU_AGAIN;
  return CPU_FIRST;
}

function armCpu(delay = CPU_FIRST) {
  clearCpu();
  cpuTimer = setTimeout(() => {
    cpuTimer = null;
    useColors.getState().cpuTick();
  }, delay);
}

function showOver(table: ColorTable) {
  clearCpu();
  clearOver();
  overTimer = setTimeout(() => {
    overTimer = null;
    const s = useColors.getState();
    if (s.table !== table || s.phase === "menu") return;
    useColors.setState({ phase: "over" });
  }, 1100);
}

function afterHuman(table: ColorTable) {
  if (table.winner != null) {
    if (table.matchWinner != null) finishMatch(table);
    else persist(table);
    useColors.setState({ table, phase: "playing" });
    if (table.winner === YOU) {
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
  useColors.setState({ table, phase: "playing" });
  if (table.choosing && table.toAct === YOU) return;
  if (table.challenge && table.challenge.victim === YOU) return;
  if (table.toAct !== YOU) armCpu(forgotUno(table) ? 1800 : CPU_FIRST);
  else if (forgotUno(table)) armCpu(1800);
}

export const useColors = create<Store>((set, get) => ({
  phase: "menu",
  table: null,
  players: 2,
  helpOpen: false,
  statsOpen: false,

  deal: (players) => {
    unlockAudio();
    clearCpu();
    clearOver();
    const n = players ?? get().players;
    const table = dealColors(n);
    const r = rec();
    write({ ...r, players: n, continue: cloneTable(table) });
    set({ phase: "playing", table, players: n, helpOpen: false, statsOpen: false });
    sfxSelect();
    if (table.toAct !== YOU && !table.choosing) armCpu();
  },

  continueRun: () => {
    const saved = rec().continue;
    if (!saved) return;
    unlockAudio();
    clearCpu();
    clearOver();
    const table = cloneTable(saved);
    set({ phase: "playing", table, players: table.players, helpOpen: false, statsOpen: false });
    if (table.toAct !== YOU && !table.choosing && table.winner == null) armCpu();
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
    set({ phase: "playing", table, players: table.players, helpOpen: false, statsOpen: false });
    sfxSelect();
    if (table.toAct !== YOU && !table.choosing) armCpu();
  },

  setPlayers: (n) => {
    const r = rec();
    write({ ...r, players: n });
    set({ players: n });
  },

  play: (cardId) => {
    const s = get();
    if (s.phase !== "playing" || !s.table || s.table.toAct !== YOU) return;
    const next = playCard(s.table, cardId);
    if (!next) {
      sfxError();
      haptic("error");
      return;
    }
    sfxMatch();
    haptic("match");
    afterHuman(next);
  },

  pickColor: (hue) => {
    const s = get();
    if (s.phase !== "playing" || !s.table) return;
    const next = chooseColor(s.table, hue);
    if (!next) return;
    sfxSelect();
    afterHuman(next);
  },

  draw: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table || !canDraw(s.table)) return;
    const next = drawCard(s.table);
    if (!next) {
      sfxError();
      return;
    }
    sfxSelect();
    afterHuman(next);
  },

  keep: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table || !canKeep(s.table)) return;
    const next = keepDrawn(s.table);
    if (!next) return;
    sfxSelect();
    afterHuman(next);
  },

  shoutUno: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table || !canCallUno(s.table, YOU)) return;
    const next = callUno(s.table, YOU);
    if (!next) return;
    sfxSelect();
    persist(next);
    set({ table: next });
    if (next.toAct !== YOU && next.winner == null) armCpu();
  },

  catchPlayer: (seat) => {
    const s = get();
    if (s.phase !== "playing" || !s.table) return;
    const next = catchUno(s.table, YOU, seat);
    if (!next) {
      sfxError();
      return;
    }
    sfxMatch();
    haptic("match");
    persist(next);
    set({ table: next });
    if (next.toAct !== YOU && next.winner == null) armCpu();
  },

  challenge: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table || !canChallenge(s.table, YOU)) return;
    const next = challengeDrawFour(s.table);
    if (!next) return;
    sfxSelect();
    afterHuman(next);
  },

  takeFour: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table || !canChallenge(s.table, YOU)) return;
    const next = takeDrawFour(s.table);
    if (!next) return;
    sfxSelect();
    afterHuman(next);
  },

  cpuTick: () => {
    const s = get();
    if (s.phase !== "playing" || !s.table) return;
    if (s.table.winner != null) return;
    const before = s.table;
    const next = cpuTurn(before);
    const played = next.discard.length > before.discard.length || (next.choosing && !before.choosing);
    if (played) {
      sfxMatch();
      haptic("match");
    } else if (next !== before) sfxSelect();
    if (next.winner != null) {
      if (next.matchWinner != null) finishMatch(next);
      else persist(next);
      set({ table: next });
      if (next.winner === YOU) {
        sfxWin();
        haptic("win");
      } else sfxError();
      showOver(next);
      return;
    }
    persist(next);
    set({ table: next });
    if (next.toAct !== YOU) armCpu(cpuPace(before, next));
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
    if (t && t.toAct !== YOU && t.winner == null) armCpu();
  },
  backToMenu: () => {
    clearCpu();
    clearOver();
    const t = get().table;
    if (t && t.matchWinner == null && get().phase !== "menu") persist(t);
    set({ phase: "menu", helpOpen: false, statsOpen: false });
  },
  setHelpOpen: (open) => set({ helpOpen: open }),
  setStatsOpen: (open) => set({ statsOpen: open }),
}));
