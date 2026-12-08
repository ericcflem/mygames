import { create } from "zustand";
import { generateBoard, mulberry32, dateSeed, todayKey, shuffleUntilMove } from "./board";
import { cloneBoard, findMatch, hasAnyMove, occupiedCount, pickHint, playableCount } from "./path";
import {
  haptic,
  sfxError,
  sfxHint,
  sfxMatch,
  sfxSelect,
  sfxShuffle,
  sfxWin,
  setMuted,
  unlockAudio,
} from "./audio";
import { defaultRecords, loadRecords, saveRecords, type ActiveGame, type Records, type SavedRun } from "./persist";
import {
  BOARD_SIZES,
  COMBO_WINDOW_MS,
  MATCH_MS,
  type BoardSize,
  type Cell,
  type Phase,
  type Point,
  type Snapshot,
  type TableTheme,
  type TileFaceTone,
  type TileSet,
} from "./types";

type GameStore = {
  phase: Phase;
  board: Cell[][];
  selected: Point | null;
  path: Point[] | null;
  matching: [Point, Point] | null;
  hinted: [Point, Point] | null;
  locked: boolean;
  remaining: number;
  playable: number;
  score: number;
  combo: number;
  comboUntil: number;
  elapsed: number;
  shakeKey: number;
  records: Records;
  helpOpen: boolean;
  size: BoardSize;
  zen: boolean;
  daily: boolean;
  dailyDate: string | null;
  countdown: number;
  deal: (opts?: { daily?: boolean }) => void;
  continueRun: () => void;
  select: (p: Point) => void;
  tick: (dt: number) => void;
  hint: () => void;
  undo: () => void;
  shuffle: () => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  toggleMute: () => void;
  setHelpOpen: (open: boolean) => void;
  setTileSet: (tileSet: TileSet) => void;
  setShanghaiTileSet: (tileSet: TileSet) => void;
  setSize: (size: BoardSize) => void;
  setZen: (zen: boolean) => void;
  setTableTheme: (tableTheme: TableTheme) => void;
  setTileFace: (tileFace: TileFaceTone) => void;
  setActiveGame: (game: ActiveGame) => void;
  onHub: boolean;
  openHub: () => void;
  openGame: (game: ActiveGame) => void;
  saveContinue: () => void;
};

let matchTimer: ReturnType<typeof setTimeout> | null = null;
let countTimer: ReturnType<typeof setInterval> | null = null;
let undoStack: Snapshot[] = [];

function clearMatchTimer() {
  if (matchTimer != null) {
    clearTimeout(matchTimer);
    matchTimer = null;
  }
}

function clearCountTimer() {
  if (countTimer != null) {
    clearInterval(countTimer);
    countTimer = null;
  }
}

function snapshotOf(s: {
  board: Cell[][];
  remaining: number;
  score: number;
  combo: number;
}): Snapshot {
  return {
    board: cloneBoard(s.board),
    remaining: s.remaining,
    score: s.score,
    combo: s.combo,
  };
}

function busy(s: GameStore): boolean {
  return s.locked || s.helpOpen || s.phase !== "playing" || s.countdown > 0;
}

function toSavedRun(s: {
  board: Cell[][];
  remaining: number;
  score: number;
  combo: number;
  elapsed: number;
  size: BoardSize;
  zen: boolean;
  daily: boolean;
  dailyDate: string | null;
  records: Records;
}): SavedRun {
  return {
    board: cloneBoard(s.board),
    remaining: s.remaining,
    score: s.score,
    combo: s.combo,
    elapsed: s.elapsed,
    size: s.size,
    tileSet: s.records.tileSet,
    zen: s.zen,
    daily: s.daily,
    dailyDate: s.dailyDate,
  };
}

function writeRecords(records: Records) {
  saveRecords(records);
  return records;
}

function applyWin(records: Records, s: { size: BoardSize; elapsed: number; daily: boolean; dailyDate: string | null; records: Records }): Records {
  const tileSet = s.records.tileSet;
  const nextTimes = {
    classic: { ...records.bestTimes.classic },
    kids: { ...records.bestTimes.kids },
  };
  const prev = nextTimes[tileSet][s.size];
  if (prev == null || s.elapsed < prev) nextTimes[tileSet][s.size] = s.elapsed;

  let dailyBest = records.dailyBest;
  if (s.daily && s.dailyDate) {
    const base =
      dailyBest && dailyBest.date === s.dailyDate
        ? dailyBest
        : { date: s.dailyDate, classic: null, kids: null };
    const dprev = base[tileSet];
    dailyBest = {
      ...base,
      [tileSet]: dprev == null || s.elapsed < dprev ? s.elapsed : dprev,
    };
  }

  return writeRecords({
    ...records,
    wins: records.wins + 1,
    bestTimes: nextTimes,
    bestTime: nextTimes.classic.full,
    dailyBest,
    continue: null,
  });
}

function startCountdown(set: (p: Partial<GameStore>) => void, get: () => GameStore) {
  clearCountTimer();
  set({ countdown: 3, locked: true });
  countTimer = setInterval(() => {
    const cur = get();
    if (cur.phase !== "playing") {
      clearCountTimer();
      return;
    }
    const n = cur.countdown - 1;
    if (n <= 0) {
      clearCountTimer();
      set({ countdown: 0, locked: false });
    } else {
      set({ countdown: n });
    }
  }, 650);
}

export const useGame = create<GameStore>((set, get) => ({
  phase: "menu",
  board: [],
  selected: null,
  path: null,
  matching: null,
  hinted: null,
  locked: false,
  remaining: 0,
  playable: 0,
  score: 0,
  combo: 0,
  comboUntil: 0,
  elapsed: 0,
  shakeKey: 0,
  records: structuredClone(defaultRecords),
  helpOpen: false,
  onHub: true,
  size: "full",
  zen: false,
  daily: false,
  dailyDate: null,
  countdown: 0,

  deal: (opts) => {
    unlockAudio();
    clearMatchTimer();
    clearCountTimer();
    undoStack = [];
    const records = get().records;
    const daily = Boolean(opts?.daily);
    const size: BoardSize = daily ? "full" : get().size;
    const spec = BOARD_SIZES[size];
    const dailyDate = daily ? todayKey() : null;
    const board = daily
      ? generateBoard(spec, mulberry32(dateSeed(`shisen-${dailyDate}`)))
      : generateBoard(spec);
    const nextRecords = writeRecords({
      ...records,
      games: records.games + 1,
      continue: null,
      size: daily ? records.size : size,
    });
    set({
      phase: "playing",
      board,
      selected: null,
      path: null,
      matching: null,
      hinted: null,
      locked: false,
      remaining: occupiedCount(board),
      playable: playableCount(board),
      score: 0,
      combo: 0,
      comboUntil: 0,
      elapsed: 0,
      records: nextRecords,
      helpOpen: false,
      size,
      zen: records.zen,
      daily,
      dailyDate,
      countdown: 0,
    });
  },

  continueRun: () => {
    const run = get().records.continue;
    if (!run) return;
    unlockAudio();
    clearMatchTimer();
    undoStack = [];
    const records = writeRecords({
      ...get().records,
      tileSet: run.tileSet,
      size: run.size,
    });
    set({
      phase: "playing",
      board: cloneBoard(run.board),
      selected: null,
      path: null,
      matching: null,
      hinted: null,
      remaining: run.remaining,
      playable: playableCount(run.board),
      score: run.score,
      combo: run.combo,
      comboUntil: 0,
      elapsed: run.elapsed,
      records,
      helpOpen: false,
      size: run.size,
      zen: run.zen,
      daily: run.daily,
      dailyDate: run.dailyDate,
      locked: true,
      countdown: 3,
    });
    startCountdown(set, get);
  },

  select: (p) => {
    const s = get();
    if (busy(s)) return;
    const tile = s.board[p.r]?.[p.c];
    if (tile == null) return;

    if (s.selected && s.selected.r === p.r && s.selected.c === p.c) {
      set({ selected: null, hinted: null });
      return;
    }

    if (!s.selected) {
      sfxSelect();
      set({ selected: p });
      return;
    }

    const path = findMatch(s.board, s.selected, p);
    if (!path) {
      sfxError();
      haptic("error");
      set({
        selected: p,
        shakeKey: s.shakeKey + 1,
        hinted: null,
      });
      return;
    }

    const now = performance.now();
    const combo = now < s.comboUntil ? s.combo + 1 : 1;
    const gain = 100 * combo;
    undoStack.push(snapshotOf(s));
    if (undoStack.length > 40) undoStack.shift();

    sfxMatch();
    haptic("match");
    set({
      selected: null,
      path,
      matching: [s.selected, p],
      hinted: null,
      locked: true,
      combo,
      comboUntil: now + COMBO_WINDOW_MS,
      score: s.score + gain,
    });

    clearMatchTimer();
    matchTimer = setTimeout(() => {
      const cur = get();
      if (cur.phase !== "playing") return;
      const next = cloneBoard(cur.board);
      if (cur.matching) {
        const [a, b] = cur.matching;
        next[a.r][a.c] = null;
        next[b.r][b.c] = null;
      }
      const remaining = occupiedCount(next);
      if (remaining === 0) {
        sfxWin();
        haptic("win");
        const records = applyWin(cur.records, cur);
        set({
          board: next,
          remaining: 0,
          playable: 0,
          path: null,
          matching: null,
          locked: false,
          phase: "won",
          records,
          countdown: 0,
        });
        return;
      }
      if (!hasAnyMove(next)) {
        const shuffled = shuffleUntilMove(next);
        sfxShuffle();
        const records = writeRecords({
          ...cur.records,
          continue: toSavedRun({ ...cur, board: shuffled, remaining }),
        });
        set({
          board: shuffled,
          remaining,
          playable: playableCount(shuffled),
          path: null,
          matching: null,
          locked: false,
          records,
        });
        return;
      }
      const records = writeRecords({
        ...cur.records,
        continue: toSavedRun({ ...cur, board: next, remaining }),
      });
      set({
        board: next,
        remaining,
        playable: playableCount(next),
        path: null,
        matching: null,
        locked: false,
        records,
      });
    }, MATCH_MS);
  },

  tick: (dt) => {
    const s = get();
    if (s.phase !== "playing" || s.countdown > 0) return;
    set({ elapsed: s.elapsed + dt });
  },

  hint: () => {
    const s = get();
    if (busy(s)) return;
    const match = pickHint(s.board);
    if (!match) {
      get().shuffle();
      return;
    }
    sfxHint();
    set({ hinted: [match.a, match.b], selected: null });
  },

  undo: () => {
    const s = get();
    if (busy(s)) return;
    const prev = undoStack.pop();
    if (!prev) return;
    set({
      board: cloneBoard(prev.board),
      remaining: prev.remaining,
      playable: playableCount(prev.board),
      score: prev.score,
      combo: prev.combo,
      selected: null,
      path: null,
      matching: null,
      hinted: null,
    });
  },

  shuffle: () => {
    const s = get();
    if (busy(s)) return;
    undoStack.push(snapshotOf(s));
    const next = shuffleUntilMove(s.board);
    sfxShuffle();
    set({
      board: next,
      playable: playableCount(next),
      selected: null,
      path: null,
      hinted: null,
    });
  },

  pause: () => {
    if (get().phase !== "playing") return;
    clearCountTimer();
    get().saveContinue();
    set({ phase: "paused", helpOpen: false, countdown: 0, locked: false });
  },

  resume: () => {
    if (get().phase !== "paused") return;
    set({ phase: "playing", locked: true, countdown: 3 });
    startCountdown(set, get);
  },

  backToMenu: () => {
    clearMatchTimer();
    clearCountTimer();
    const s = get();
    if ((s.phase === "playing" || s.phase === "paused") && s.remaining > 0) {
      s.saveContinue();
    }
    undoStack = [];
    const rec = get().records;
    set({
      phase: "menu",
      board: [],
      selected: null,
      path: null,
      matching: null,
      hinted: null,
      locked: false,
      remaining: 0,
      playable: 0,
      helpOpen: false,
      countdown: 0,
      daily: false,
      dailyDate: null,
      size: rec.size,
      zen: rec.zen,
    });
  },

  saveContinue: () => {
    const s = get();
    if (s.remaining <= 0 || s.board.length === 0) return;
    const records = writeRecords({
      ...s.records,
      size: s.daily ? s.records.size : s.size,
      continue: toSavedRun(s),
    });
    set({ records });
  },

  toggleMute: () => {
    unlockAudio();
    const records = writeRecords({ ...get().records, muted: !get().records.muted });
    setMuted(records.muted);
    set({ records });
  },

  setHelpOpen: (helpOpen) => set({ helpOpen }),

  setTileSet: (tileSet) => {
    const records = writeRecords({ ...get().records, tileSet });
    set({ records });
  },

  setShanghaiTileSet: (tileSet) => {
    const records = writeRecords({
      ...get().records,
      shanghai: { ...get().records.shanghai, tileSet },
    });
    set({ records });
  },

  setSize: (size) => {
    const records = writeRecords({ ...get().records, size });
    set({ records, size });
  },

  setZen: (zen) => {
    const records = writeRecords({ ...get().records, zen });
    set({ records, zen });
  },

  setTableTheme: (tableTheme) => {
    const records = writeRecords({ ...get().records, tableTheme });
    set({ records });
  },

  setTileFace: (tileFace) => {
    const records = writeRecords({ ...get().records, tileFace });
    set({ records });
  },

  setActiveGame: (activeGame) => {
    const records = writeRecords({ ...get().records, activeGame });
    set({ records, onHub: false });
  },

  openHub: () => set({ onHub: true }),

  openGame: (activeGame) => {
    const records = writeRecords({ ...get().records, activeGame });
    set({ records, onHub: false });
  },
}));

export function hydrateMute() {
  const r = loadRecords();
  setMuted(r.muted);
  useGame.setState({ records: r, size: r.size, zen: r.zen });
}
