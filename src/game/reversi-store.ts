import { create } from "zustand";
import { haptic, sfxError, sfxHint, sfxMatch, sfxSelect, sfxWin, unlockAudio } from "./audio";
import { saveRecords, type ReversiRecords } from "./persist";
import {
  BLACK,
  WHITE,
  count,
  cpuMove,
  legalMoves,
  play,
  startBoard,
  type Cell,
  type RevDiff,
  type Side,
} from "./reversi";
import { useGame } from "./store";

export type Phase = "menu" | "playing" | "paused" | "won" | "lost" | "draw";

type Snap = { board: Cell[]; turn: Side; last: number | null };

type Store = {
  phase: Phase;
  board: Cell[];
  turn: Side;
  last: number | null;
  flipped: number[];
  hintAt: number | null;
  thinking: boolean;
  notice: string;
  helpOpen: boolean;
  statsOpen: boolean;
  deal: () => void;
  place: (idx: number) => void;
  hint: () => void;
  undo: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setDiff: (d: RevDiff) => void;
  setHelpOpen: (open: boolean) => void;
  setStatsOpen: (open: boolean) => void;
};

function rec(): ReversiRecords {
  return useGame.getState().records.reversi;
}

function write(reversi: ReversiRecords) {
  const records = { ...useGame.getState().records, reversi };
  saveRecords(records);
  useGame.setState({ records });
}

function finish(board: Cell[]) {
  const you = count(board, BLACK);
  const cpu = count(board, WHITE);
  const r = rec();
  const win = you > cpu;
  const draw = you === cpu;
  write({
    ...r,
    games: r.games + 1,
    wins: r.wins + (win ? 1 : 0),
    streak: win ? r.streak + 1 : 0,
    bestStreak: win ? Math.max(r.bestStreak, r.streak + 1) : r.bestStreak,
  });
  if (win) {
    sfxWin();
    haptic("win");
  } else if (!draw) sfxError();
  return draw ? "draw" : win ? "won" : "lost";
}

let history: Snap[] = [];
let cpuTimer = 0;
let flipTimer = 0;
let noticeTimer = 0;

function say(text: string) {
  window.clearTimeout(noticeTimer);
  useReversi.setState({ notice: text });
  noticeTimer = window.setTimeout(() => {
    if (useReversi.getState().notice === text) useReversi.setState({ notice: "" });
  }, 1400);
}

function endIfNeeded(board: Cell[]): Phase | null {
  const blackMoves = legalMoves(board, BLACK);
  const whiteMoves = legalMoves(board, WHITE);
  if (blackMoves.length || whiteMoves.length) return null;
  return finish(board);
}

function scheduleCpu() {
  window.clearTimeout(cpuTimer);
  cpuTimer = window.setTimeout(() => {
    const s = useReversi.getState();
    if (s.phase !== "playing") {
      useReversi.setState({ thinking: false });
      return;
    }
    const diff = rec().diff;
    const mv = cpuMove(s.board, WHITE, diff);
    if (mv == null) {
      if (!legalMoves(s.board, BLACK).length) {
        const phase = finish(s.board);
        useReversi.setState({ thinking: false, turn: BLACK, phase });
        return;
      }
      say("CPU passes");
      useReversi.setState({ thinking: false, turn: BLACK });
      return;
    }
    const next = play(s.board, mv, WHITE);
    if (!next) {
      useReversi.setState({ thinking: false });
      return;
    }
    sfxMatch();
    const ended = endIfNeeded(next.board);
    if (ended) {
      useReversi.setState({
        board: next.board,
        turn: BLACK,
        last: mv,
        flipped: next.flipped,
        thinking: false,
        hintAt: null,
        phase: ended,
      });
      return;
    }
    if (!legalMoves(next.board, BLACK).length) {
      say("You pass");
      useReversi.setState({
        board: next.board,
        turn: WHITE,
        last: mv,
        flipped: next.flipped,
        thinking: true,
        hintAt: null,
      });
      scheduleCpu();
      return;
    }
    useReversi.setState({
      board: next.board,
      turn: BLACK,
      last: mv,
      flipped: next.flipped,
      thinking: false,
      hintAt: null,
    });
  }, 520);
}

export const useReversi = create<Store>((set, get) => ({
  phase: "menu",
  board: startBoard(),
  turn: BLACK,
  last: null,
  flipped: [],
  hintAt: null,
  thinking: false,
  notice: "",
  helpOpen: false,
  statsOpen: false,

  deal: () => {
    unlockAudio();
    history = [];
    window.clearTimeout(cpuTimer);
    window.clearTimeout(flipTimer);
    set({
      phase: "playing",
      board: startBoard(),
      turn: BLACK,
      last: null,
      flipped: [],
      hintAt: null,
      thinking: false,
      notice: "",
      helpOpen: false,
      statsOpen: false,
    });
  },

  place: (idx) => {
    const s = get();
    if (s.phase !== "playing" || s.thinking || s.turn !== BLACK) return;
    const next = play(s.board, idx, BLACK);
    if (!next) {
      sfxError();
      haptic("error");
      return;
    }
    history.push({ board: s.board.slice(), turn: s.turn, last: s.last });
    sfxSelect();
    haptic("match");
    const ended = endIfNeeded(next.board);
    if (ended) {
      set({ board: next.board, last: idx, flipped: next.flipped, hintAt: null, phase: ended });
      return;
    }
    if (!legalMoves(next.board, WHITE).length) {
      say("CPU passes");
      set({ board: next.board, last: idx, flipped: next.flipped, turn: BLACK, hintAt: null, thinking: false });
      return;
    }
    set({ board: next.board, last: idx, flipped: next.flipped, turn: WHITE, hintAt: null, thinking: true });
    scheduleCpu();
  },

  hint: () => {
    const s = get();
    if (s.phase !== "playing" || s.thinking || s.turn !== BLACK) return;
    const mv = cpuMove(s.board, BLACK, "medium");
    if (mv == null) {
      sfxError();
      return;
    }
    sfxHint();
    set({ hintAt: mv });
  },

  undo: () => {
    const prev = history.pop();
    if (!prev) return;
    window.clearTimeout(cpuTimer);
    set({
      board: prev.board,
      turn: prev.turn,
      last: prev.last,
      flipped: [],
      hintAt: null,
      thinking: false,
      notice: "",
      phase: "playing",
    });
  },

  pause: () => {
    if (get().phase === "playing") set({ phase: "paused" });
  },
  resume: () => {
    if (get().phase === "paused") set({ phase: "playing" });
  },
  backToMenu: () => {
    window.clearTimeout(cpuTimer);
    set({ phase: "menu", helpOpen: false, statsOpen: false, thinking: false, notice: "" });
  },
  setDiff: (d) => write({ ...rec(), diff: d }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setStatsOpen: (statsOpen) => set({ statsOpen }),
}));
