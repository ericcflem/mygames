import type { BoardSize, Cell, TableTheme, TileFaceTone, TileSet } from "./types";
import { TABLE_THEME_IDS } from "./types";
import type { DrawCount, KlondikeState, RecycleMode } from "./klondike";
import type { GolfState } from "./golf";
import type { PeaksLayout, TripeaksState } from "./tripeaks";
import type { Diff as SudokuDiff, Grid as SudokuGrid } from "./sudoku";
import type { ArrowDiff } from "./arrows";
import type { CrossDiff } from "./crosssums";
import type { FindDiff } from "./wordfind";
import type { RevDiff } from "./reversi";
import type { RavenCard, Seat, Suit } from "./raven";
import type { MinesBoard, MinesLevel } from "./mines";
import type { BjTable } from "./blackjack";
import type { ShanLayoutId, ShanTile } from "./shanghai";
import type { BridgesDiff, BridgesPuzzle, Edge } from "./bridges";
import type { CrownsDiff, Mark } from "./crowns";
import type { XwDiff, XwDir, XwSize, XwTheme } from "./crossword";
import type { BoggleDice, BoggleMode } from "./boggle";
import { hexDistance } from "./tangle";
import type { PipesDiff } from "./pipes";
import type { FleetDiff } from "./fleet";
import { asSortDiff, type SortDiff } from "./sort";
import type {
  DomFace,
  DomGoal,
  DomPips,
  DomRules,
  DomScoring,
  DomSet,
  DomTable,
} from "./dominoes";
import type { ColorTable, Challenge, Hue, PlayerCount, Seat as ColorSeat } from "./fourcolors";
import type { Meld, PhaseCard as TenCard, PhaseTable } from "./phases";

const KEY = "shisen-sho-v1";

export type BestTimes = Record<TileSet, Record<BoardSize, number | null>>;

export type DailyBest = {
  date: string;
  classic: number | null;
  kids: number | null;
};

export type SavedRun = {
  board: Cell[][];
  remaining: number;
  score: number;
  combo: number;
  elapsed: number;
  size: BoardSize;
  tileSet: TileSet;
  zen: boolean;
  daily: boolean;
  dailyDate: string | null;
};

export type ActiveGame = "mahjong" | "solitaire" | "word" | "dicezee" | "sudoku" | "golf" | "tripeaks" | "revpeaks" | "arrows" | "hangman" | "crosssums" | "wordfind" | "shutbox" | "reversi" | "raven" | "wordmix" | "flow" | "drop" | "gridlock" | "code" | "trivia" | "mines" | "blackjack" | "shanghai" | "bridges" | "colors" | "phases" | "pipes" | "dominoes" | "fleet" | "sort" | "quartets" | "letterbox" | "squarely" | "wordchain" | "crowns" | "crossword" | "boggle" | "tangle";
export type CardBackId = "red" | "green" | "blue" | "purple";
export const CARD_BACK_IDS: CardBackId[] = ["red", "green", "blue", "purple"];

export type KlondikeModeKey = `${DrawCount}-${RecycleMode}`;

export type SavedKlondike = {
  state: KlondikeState;
  elapsed: number;
};

export type KlondikeRecords = {
  draw: DrawCount;
  recycle: RecycleMode;
  wins: number;
  games: number;
  best: Record<KlondikeModeKey, number | null>;
  continue: SavedKlondike | null;
  cardBack: CardBackId;
};

export type WordGuessBins = [number, number, number, number, number, number];

export type WordRecords = {
  wins: number;
  games: number;
  misses: number;
  streak: number;
  bestStreak: number;
  byGuess: WordGuessBins;
};

export function emptyByGuess(): WordGuessBins {
  return [0, 0, 0, 0, 0, 0];
}

export const defaultWord: WordRecords = {
  wins: 0,
  games: 0,
  misses: 0,
  streak: 0,
  bestStreak: 0,
  byGuess: emptyByGuess(),
};

export function applyWordFinish(rec: WordRecords, won: boolean, guessCount: number): WordRecords {
  const games = rec.games + 1;
  if (won) {
    const idx = Math.min(5, Math.max(0, guessCount - 1));
    const byGuess = [...rec.byGuess] as WordGuessBins;
    byGuess[idx] += 1;
    const streak = rec.streak + 1;
    return {
      ...rec,
      games,
      wins: rec.wins + 1,
      streak,
      bestStreak: Math.max(rec.bestStreak, streak),
      byGuess,
    };
  }
  return {
    ...rec,
    games,
    misses: rec.misses + 1,
    streak: 0,
  };
}

export type DicezeeRecords = {
  wins: number;
  games: number;
  best: number | null;
};

export const defaultDicezee: DicezeeRecords = {
  wins: 0,
  games: 0,
  best: null,
};

export type SavedSudoku = {
  grid: SudokuGrid;
  given: boolean[];
  notes: number[];
  solution: SudokuGrid;
  diff: SudokuDiff;
  elapsed: number;
};

export type SudokuRecords = {
  diff: SudokuDiff;
  wins: number;
  games: number;
  best: Record<SudokuDiff, number | null>;
  continue: SavedSudoku | null;
  checkErrors: boolean;
};

export const defaultSudoku: SudokuRecords = {
  diff: "easy",
  wins: 0,
  games: 0,
  best: { beginner: null, easy: null, hard: null },
  continue: null,
  checkErrors: true,
};

export type SavedGolf = {
  state: GolfState;
  elapsed: number;
};

export type GolfRecords = {
  wins: number;
  games: number;
  wrap: boolean;
  bestLeft: { wrap: number | null; plain: number | null };
  continue: SavedGolf | null;
};

export const defaultGolf: GolfRecords = {
  wins: 0,
  games: 0,
  wrap: true,
  bestLeft: { wrap: null, plain: null },
  continue: null,
};

export type SavedTripeaks = {
  state: TripeaksState;
  elapsed: number;
};

export type TripeaksBestKey = "classicWrap" | "classicPlain" | "reverseWrap" | "reversePlain";

export type PeaksTally = { wins: number; games: number };

export type TripeaksRecords = {
  /** Won / played, kept separately for Tripeaks (classic) and Reverse Tripeaks. */
  tally: Record<PeaksLayout, PeaksTally>;
  wrap: boolean;
  bestLeft: Record<TripeaksBestKey, number | null>;
  bestTime: Record<TripeaksBestKey, number | null>;
  bestStock: Record<TripeaksBestKey, number | null>;
  continue: { classic: SavedTripeaks | null; reverse: SavedTripeaks | null };
};

const emptyPeaksBest = (): Record<TripeaksBestKey, number | null> => ({
  classicWrap: null,
  classicPlain: null,
  reverseWrap: null,
  reversePlain: null,
});

export const defaultTripeaks: TripeaksRecords = {
  tally: { classic: { wins: 0, games: 0 }, reverse: { wins: 0, games: 0 } },
  wrap: true,
  bestLeft: emptyPeaksBest(),
  bestTime: emptyPeaksBest(),
  bestStock: emptyPeaksBest(),
  continue: { classic: null, reverse: null },
};

export type ArrowsRecords = {
  diff: ArrowDiff;
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
};

export const defaultArrows: ArrowsRecords = {
  diff: "easy",
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
};

export type HangmanRecords = {
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
};

export const defaultHangman: HangmanRecords = {
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
};

export type WordmixRecords = {
  size: 3 | 4 | 5 | 6 | 7;
  cleared: number;
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
};

export const defaultWordmix: WordmixRecords = {
  size: 3,
  cleared: 0,
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
};

export type FlowRecords = {
  size: 6 | 9 | 12;
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
};

export const defaultFlow: FlowRecords = {
  size: 6,
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
};

export type DropRecords = {
  games: number;
  best: number | null;
  bestTile: number;
  reached: number;
};

export const defaultDrop: DropRecords = {
  games: 0,
  best: null,
  bestTile: 0,
  reached: 0,
};

export type GridlockRecords = {
  diff: "easy" | "medium" | "hard";
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
};

export const defaultGridlock: GridlockRecords = {
  diff: "easy",
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
};

export type CodeGuessBins = [number, number, number, number, number, number, number, number, number, number];

export type CodeRecords = {
  wins: number;
  games: number;
  misses: number;
  streak: number;
  bestStreak: number;
  byGuess: CodeGuessBins;
};

export function emptyCodeByGuess(): CodeGuessBins {
  return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
}

export const defaultCode: CodeRecords = {
  wins: 0,
  games: 0,
  misses: 0,
  streak: 0,
  bestStreak: 0,
  byGuess: emptyCodeByGuess(),
};

export type TriviaCatStat = { asked: number; correct: number };

export type TriviaRecords = {
  games: number;
  correct: number;
  asked: number;
  best: number;
  perfects: number;
  streak: number;
  bestStreak: number;
  runGames: number;
  runBest: number;
  openGames: number;
  openBest: number;
  cats: Record<string, TriviaCatStat>;
};

export const defaultTrivia: TriviaRecords = {
  games: 0,
  correct: 0,
  asked: 0,
  best: 0,
  perfects: 0,
  streak: 0,
  bestStreak: 0,
  runGames: 0,
  runBest: 0,
  openGames: 0,
  openBest: 0,
  cats: {},
};

export type SavedMines = {
  level: MinesLevel;
  board: MinesBoard;
  elapsed: number;
  started: boolean;
};

export type MinesRecords = {
  level: MinesLevel;
  wins: number;
  games: number;
  best: Record<MinesLevel, number | null>;
  continue: SavedMines | null;
};

export const defaultMines: MinesRecords = {
  level: "easy",
  wins: 0,
  games: 0,
  best: { easy: null, medium: null, hard: null },
  continue: null,
};

export type SavedBlackjack = BjTable;

export type BlackjackRecords = {
  wins: number;
  games: number;
  blackjacks: number;
  bestBank: number;
  bank: number;
  continue: SavedBlackjack | null;
};

export const defaultBlackjack: BlackjackRecords = {
  wins: 0,
  games: 0,
  blackjacks: 0,
  bestBank: 1000,
  bank: 1000,
  continue: null,
};

export type SavedShanghai = {
  layout: ShanLayoutId;
  tiles: ShanTile[];
  elapsed: number;
};

export type ShanghaiRecords = {
  layout: ShanLayoutId;
  tileSet: TileSet;
  wins: number;
  games: number;
  best: Record<ShanLayoutId, number | null>;
  continue: SavedShanghai | null;
};

export const defaultShanghai: ShanghaiRecords = {
  layout: "turtle",
  tileSet: "classic",
  wins: 0,
  games: 0,
  best: { turtle: null, pyramid: null, fortress: null, castle: null, fish: null, butterfly: null, mountain: null, well: null, stacks: null, dragon: null },
  continue: null,
};

export type SavedBridges = {
  diff: BridgesDiff;
  puzzle: BridgesPuzzle;
  edges: Edge[];
  elapsed: number;
};

export type BridgesRecords = {
  diff: BridgesDiff;
  wins: number;
  games: number;
  best: Record<BridgesDiff, number | null>;
  continue: SavedBridges | null;
};

export const defaultBridges: BridgesRecords = {
  diff: "easy",
  wins: 0,
  games: 0,
  best: { easy: null, medium: null, hard: null },
  continue: null,
};

export type ColorsRecords = {
  players: PlayerCount;
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
  best: number | null;
  continue: ColorTable | null;
};

export const defaultColors: ColorsRecords = {
  players: 2,
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
  best: null,
  continue: null,
};

export type PhasesRecords = {
  players: PlayerCount;
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
  best: number | null;
  continue: PhaseTable | null;
};

export const defaultPhases: PhasesRecords = {
  players: 2,
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
  best: null,
  continue: null,
};

export type SavedPipes = {
  diff: PipesDiff;
  rows: number;
  cols: number;
  tiles: number[];
  solution: number[];
  elapsed: number;
};

export type PipesRecords = {
  diff: PipesDiff;
  wins: number;
  games: number;
  best: Record<PipesDiff, number | null>;
  continue: SavedPipes | null;
};

export const defaultPipes: PipesRecords = {
  diff: "easy",
  wins: 0,
  games: 0,
  best: { easy: null, medium: null, hard: null },
  continue: null,
};

export type DominoRecords = {
  players: 2 | 3 | 4;
  set: DomSet;
  rules: DomRules;
  scoring: DomScoring;
  goal: DomGoal;
  face: DomFace;
  pips: DomPips;
  wins: number;
  games: number;
  continue: DomTable | null;
};

export const defaultDominoes: DominoRecords = {
  players: 2,
  set: 6,
  rules: "draw",
  scoring: "pips",
  goal: 100,
  face: "ivory",
  pips: "mono",
  wins: 0,
  games: 0,
  continue: null,
};

export type CrossRecords = {
  diff: CrossDiff;
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
};

export const defaultCross: CrossRecords = {
  diff: "easy",
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
};

export type WordFindRecords = {
  diff: FindDiff;
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
  best: Record<FindDiff, number | null>;
};

export const defaultWordFind: WordFindRecords = {
  diff: "easy",
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
  best: { easy: null, medium: null, hard: null },
};

export type ShutBoxRecords = {
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
  best: number | null;
};

export const defaultShutBox: ShutBoxRecords = {
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
  best: null,
};

export type ReversiRecords = {
  diff: RevDiff;
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
};

export const defaultReversi: ReversiRecords = {
  diff: "medium",
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
};

export type RavenSnap = {
  hands: RavenCard[][];
  nest: RavenCard[];
  firstBidder: Seat;
  toBid: Seat;
  passed: boolean[];
  bid: number;
  bidder: Seat | null;
  trump: Suit | null;
  scores: [number, number];
  captured: [RavenCard[], RavenCard[]];
  trick: { seat: Seat; card: RavenCard }[];
  leadSeat: Seat | null;
  toAct: Seat;
  phase: "bidding" | "nest" | "trump" | "discard" | "playing" | "round";
  roundUs: number;
  roundThem: number;
};

export type RavenRecords = {
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
  continue: RavenSnap | null;
};

export const defaultRaven: RavenRecords = {
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
  continue: null,
};

export type SavedSort = {
  diff: SortDiff;
  tubes: number[][];
  elapsed: number;
  moves: number;
};

export type SortRecords = {
  diff: SortDiff;
  wins: number;
  games: number;
  best: Record<SortDiff, number | null>;
  continue: SavedSort | null;
};

export const defaultSort: SortRecords = {
  diff: "easy",
  wins: 0,
  games: 0,
  best: { easy: null, medium: null, hard: null },
  continue: null,
};

export type QuartetsRecords = {
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
  solvedIds: number[];
};

export const defaultQuartets: QuartetsRecords = {
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
  solvedIds: [],
};

export type LetterboxRecords = {
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
  bestWords: number;
};

export const defaultLetterbox: LetterboxRecords = {
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
  bestWords: 0,
};

export type SquarelyRecords = {
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
  bestGuesses: number;
  totalGuesses: number;
  solvedIds: number[];
};

export const defaultSquarely: SquarelyRecords = {
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
  bestGuesses: 0,
  totalGuesses: 0,
  solvedIds: [],
};

export type WordchainRecords = {
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
  perfect: number;
  solvedIds: number[];
};

export const defaultWordchain: WordchainRecords = {
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
  perfect: 0,
  solvedIds: [],
};

export type SavedCrowns = {
  diff: CrownsDiff;
  n: number;
  regions: number[];
  marks: Mark[];
  elapsed: number;
  autoClear: boolean;
};

export type CrownsRecords = {
  diff: CrownsDiff;
  wins: number;
  games: number;
  best: Record<CrownsDiff, number | null>;
  autoClear: boolean;
  continue: SavedCrowns | null;
};

export const defaultCrowns: CrownsRecords = {
  diff: "easy",
  wins: 0,
  games: 0,
  best: { easy: null, medium: null, hard: null },
  autoClear: true,
  continue: null,
};

export type SavedCrossword = {
  id: string;
  fill: string[][];
  dir: XwDir;
  r: number;
  c: number;
  elapsed: number;
};

export type CrosswordRecords = {
  size: XwSize;
  diff: XwDiff;
  theme: XwTheme | "any";
  wins: number;
  games: number;
  seen: string[];
  best: { mini: number | null; standard: number | null };
  continue: SavedCrossword | null;
  checkErrors: boolean;
};

export const defaultCrossword: CrosswordRecords = {
  size: 10,
  diff: "easy",
  theme: "any",
  wins: 0,
  games: 0,
  seen: [],
  best: { mini: null, standard: null },
  continue: null,
  checkErrors: true,
};

export type SavedBoggle = {
  cells: string[];
  found: string[];
  elapsed: number;
  mode: BoggleMode;
  dice: BoggleDice;
};

export type BoggleRecords = {
  mode: BoggleMode;
  dice: BoggleDice;
  games: number;
  best: { timed: number | null; free: number | null };
  continue: SavedBoggle | null;
};

export const defaultBoggle: BoggleRecords = {
  mode: "timed",
  dice: "new",
  games: 0,
  best: { timed: null, free: null },
  continue: null,
};

export type SavedTangleTile = {
  key: string;
  endpoints: number[];
  rotation: number;
  id: number;
};

export type SavedTangle = {
  board: SavedTangleTile[];
  queue: number[][];
  queueIndex: number;
  rotation: number;
  swap?: number[];
  swapRotation?: number;
  score: number;
  longestPath: number;
  placements: number;
};

export type TangleRecords = {
  games: number;
  best: number | null;
  continue: SavedTangle | null;
  /** The phone tap guide has been dismissed. */
  touchSeen: boolean;
  /** The board-tap phone guide (place on the board, turn outside it) has been dismissed. */
  boardTap: boolean;
};

export const defaultTangle: TangleRecords = {
  games: 0,
  best: null,
  continue: null,
  touchSeen: false,
  boardTap: false,
};

export type FleetRecords = {
  diff: FleetDiff;
  wins: number;
  games: number;
  streak: number;
  bestStreak: number;
};

export const defaultFleet: FleetRecords = {
  diff: "normal",
  wins: 0,
  games: 0,
  streak: 0,
  bestStreak: 0,
};

export type Records = {
  version: 1;
  bestTime: number | null;
  bestTimes: BestTimes;
  wins: number;
  games: number;
  muted: boolean;
  tileSet: TileSet;
  size: BoardSize;
  zen: boolean;
  tableTheme: TableTheme;
  tileFace: TileFaceTone;
  continue: SavedRun | null;
  dailyBest: DailyBest | null;
  activeGame: ActiveGame;
  klondike: KlondikeRecords;
  word: WordRecords;
  dicezee: DicezeeRecords;
  sudoku: SudokuRecords;
  golf: GolfRecords;
  tripeaks: TripeaksRecords;
  arrows: ArrowsRecords;
  hangman: HangmanRecords;
  crosssums: CrossRecords;
  wordfind: WordFindRecords;
  shutbox: ShutBoxRecords;
  reversi: ReversiRecords;
  raven: RavenRecords;
  wordmix: WordmixRecords;
  flow: FlowRecords;
  drop: DropRecords;
  gridlock: GridlockRecords;
  code: CodeRecords;
  trivia: TriviaRecords;
  mines: MinesRecords;
  blackjack: BlackjackRecords;
  shanghai: ShanghaiRecords;
  bridges: BridgesRecords;
  colors: ColorsRecords;
  phases: PhasesRecords;
  pipes: PipesRecords;
  dominoes: DominoRecords;
  fleet: FleetRecords;
  sort: SortRecords;
  quartets: QuartetsRecords;
  letterbox: LetterboxRecords;
  squarely: SquarelyRecords;
  wordchain: WordchainRecords;
  crowns: CrownsRecords;
  crossword: CrosswordRecords;
  boggle: BoggleRecords;
  tangle: TangleRecords;
};

function emptyTimes(): BestTimes {
  return {
    classic: { intro: null, short: null, full: null },
    kids: { intro: null, short: null, full: null },
  };
}

function emptyKlondikeBest(): Record<KlondikeModeKey, number | null> {
  return {
    "1-once": null,
    "1-unlimited": null,
    "3-once": null,
    "3-unlimited": null,
  };
}

export const defaultKlondike: KlondikeRecords = {
  draw: 3,
  recycle: "unlimited",
  wins: 0,
  games: 0,
  best: emptyKlondikeBest(),
  continue: null,
  cardBack: "red",
};

export const defaultRecords: Records = {
  version: 1,
  bestTime: null,
  bestTimes: emptyTimes(),
  wins: 0,
  games: 0,
  muted: false,
  tileSet: "classic",
  size: "full",
  zen: false,
  tableTheme: "felt-green",
  tileFace: "ivory",
  continue: null,
  dailyBest: null,
  activeGame: "mahjong",
  klondike: defaultKlondike,
  word: { ...defaultWord },
  dicezee: { ...defaultDicezee },
  sudoku: { ...defaultSudoku, best: { beginner: null, easy: null, hard: null } },
  golf: { ...defaultGolf },
  tripeaks: { ...defaultTripeaks },
  arrows: { ...defaultArrows },
  hangman: { ...defaultHangman },
  crosssums: { ...defaultCross },
  wordfind: { ...defaultWordFind, best: { easy: null, medium: null, hard: null } },
  shutbox: { ...defaultShutBox },
  reversi: { ...defaultReversi },
  raven: { ...defaultRaven },
  wordmix: { ...defaultWordmix },
  flow: { ...defaultFlow },
  drop: { ...defaultDrop },
  gridlock: { ...defaultGridlock },
  code: { ...defaultCode },
  trivia: { ...defaultTrivia },
  mines: { ...defaultMines, best: { easy: null, medium: null, hard: null } },
  blackjack: { ...defaultBlackjack },
  shanghai: { ...defaultShanghai, best: { turtle: null, pyramid: null, fortress: null, castle: null, fish: null, butterfly: null, mountain: null, well: null, stacks: null, dragon: null } },
  bridges: { ...defaultBridges, best: { easy: null, medium: null, hard: null } },
  colors: { ...defaultColors },
  phases: { ...defaultPhases },
  pipes: { ...defaultPipes, best: { easy: null, medium: null, hard: null } },
  dominoes: { ...defaultDominoes },
  fleet: { ...defaultFleet },
  sort: { ...defaultSort, best: { easy: null, medium: null, hard: null } },
  quartets: { ...defaultQuartets },
  letterbox: { ...defaultLetterbox },
  squarely: { ...defaultSquarely },
  wordchain: { ...defaultWordchain },
  crowns: { ...defaultCrowns, best: { easy: null, medium: null, hard: null } },
  crossword: { ...defaultCrossword },
  boggle: { ...defaultBoggle, best: { timed: null, free: null } },
  tangle: { ...defaultTangle },
};

function asSize(v: unknown): BoardSize {
  return v === "intro" || v === "short" || v === "full" ? v : "full";
}

function asSet(v: unknown): TileSet {
  return v === "kids" ? "kids" : "classic";
}

function asFace(v: unknown): TileFaceTone {
  return v === "cream" ? "cream" : "ivory";
}

function asTheme(v: unknown, tileSet: TileSet): TableTheme {
  if (typeof v === "string" && (TABLE_THEME_IDS as string[]).includes(v)) {
    return v as TableTheme;
  }
  return tileSet === "kids" ? "felt-teal" : "felt-green";
}

function asGame(v: unknown): ActiveGame {
  return v === "solitaire" || v === "word" || v === "dicezee" || v === "sudoku" || v === "golf" || v === "tripeaks" || v === "revpeaks" || v === "arrows" || v === "hangman" || v === "crosssums" || v === "wordfind" || v === "shutbox" || v === "reversi" || v === "raven" || v === "wordmix" || v === "flow" || v === "drop" || v === "gridlock" || v === "code" || v === "trivia" || v === "mines" || v === "blackjack" || v === "shanghai" || v === "bridges" || v === "colors" || v === "phases" || v === "pipes" || v === "dominoes" || v === "fleet" || v === "sort" || v === "quartets" || v === "letterbox" || v === "squarely" || v === "wordchain" || v === "crowns" || v === "crossword" || v === "boggle" || v === "tangle"
    ? v
    : "mahjong";
}

function parseWord(raw: unknown): WordRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<WordRecords>) : {};
  const wins = typeof src.wins === "number" ? src.wins : 0;
  const games = typeof src.games === "number" ? src.games : 0;
  const byGuess = emptyByGuess();
  if (Array.isArray(src.byGuess)) {
    for (let i = 0; i < 6; i++) {
      const n = src.byGuess[i];
      if (typeof n === "number" && n >= 0) byGuess[i] = n;
    }
  }
  const misses =
    typeof src.misses === "number" && src.misses >= 0 ? src.misses : Math.max(0, games - wins);
  return {
    wins,
    games,
    misses,
    streak: typeof src.streak === "number" && src.streak >= 0 ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" && src.bestStreak >= 0 ? src.bestStreak : 0,
    byGuess,
  };
}

function parseDicezee(raw: unknown): DicezeeRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<DicezeeRecords>) : {};
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    best: typeof src.best === "number" ? src.best : null,
  };
}

function asDiff(v: unknown): SudokuDiff {
  return v === "beginner" || v === "hard" ? v : "easy";
}

function parseGrid(raw: unknown): SudokuGrid | null {
  if (!Array.isArray(raw) || raw.length !== 81) return null;
  const g: SudokuGrid = [];
  for (let i = 0; i < 81; i++) {
    const n = raw[i];
    if (typeof n !== "number" || n < 0 || n > 9) return null;
    g.push(n);
  }
  return g;
}

function parseSudoku(raw: unknown): SudokuRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<SudokuRecords>) : {};
  const bestIn = (src.best && typeof src.best === "object" ? src.best : {}) as Partial<
    Record<SudokuDiff, number | null>
  >;
  let cont: SavedSudoku | null = null;
  if (src.continue && typeof src.continue === "object") {
    const c = src.continue;
    const grid = parseGrid(c.grid);
    const solution = parseGrid(c.solution);
    const given = Array.isArray(c.given) && c.given.length === 81 ? c.given.map(Boolean) : null;
    const notes = Array.isArray(c.notes) && c.notes.length === 81 ? c.notes.map((n) => (typeof n === "number" ? n : 0)) : null;
    if (grid && solution && given && notes) {
      cont = {
        grid,
        given,
        notes,
        solution,
        diff: asDiff(c.diff),
        elapsed: typeof c.elapsed === "number" ? c.elapsed : 0,
      };
    }
  }
  return {
    diff: asDiff(src.diff),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    best: {
      beginner: typeof bestIn.beginner === "number" ? bestIn.beginner : null,
      easy: typeof bestIn.easy === "number" ? bestIn.easy : null,
      hard: typeof bestIn.hard === "number" ? bestIn.hard : null,
    },
    continue: cont,
    checkErrors: src.checkErrors !== false,
  };
}

function asDraw(v: unknown): DrawCount {
  return v === 1 ? 1 : 3;
}

function asRecycle(v: unknown): RecycleMode {
  return v === "once" ? "once" : "unlimited";
}

function asBack(v: unknown): CardBackId {
  return typeof v === "string" && (CARD_BACK_IDS as string[]).includes(v) ? (v as CardBackId) : "red";
}

export function modeKey(draw: DrawCount, recycle: RecycleMode): KlondikeModeKey {
  return `${draw}-${recycle}`;
}

function mergeTimes(raw: unknown, fallbackFull: number | null): BestTimes {
  const times = emptyTimes();
  if (typeof fallbackFull === "number") times.classic.full = fallbackFull;
  if (!raw || typeof raw !== "object") return times;
  const src = raw as Partial<Record<TileSet, Partial<Record<BoardSize, number | null>>>>;
  for (const set of ["classic", "kids"] as const) {
    for (const size of ["intro", "short", "full"] as const) {
      const n = src[set]?.[size];
      if (typeof n === "number") times[set][size] = n;
    }
  }
  return times;
}

function parseContinue(raw: unknown): SavedRun | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<SavedRun>;
  if (!Array.isArray(c.board) || typeof c.remaining !== "number") return null;
  if (c.remaining <= 0) return null;
  return {
    board: c.board as Cell[][],
    remaining: c.remaining,
    score: typeof c.score === "number" ? c.score : 0,
    combo: typeof c.combo === "number" ? c.combo : 0,
    elapsed: typeof c.elapsed === "number" ? c.elapsed : 0,
    size: asSize(c.size),
    tileSet: asSet(c.tileSet),
    zen: Boolean(c.zen),
    daily: Boolean(c.daily),
    dailyDate: typeof c.dailyDate === "string" ? c.dailyDate : null,
  };
}

function isPile(v: unknown): v is { id: number; suit: string; rank: number; faceUp: boolean }[] {
  return Array.isArray(v) && v.every((c) => c && typeof c === "object" && typeof (c as Cardish).id === "number");
}

type Cardish = { id: number; suit: string; rank: number; faceUp: boolean };

function parseKlondikeContinue(raw: unknown): SavedKlondike | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<SavedKlondike>;
  const st = c.state;
  if (!st || typeof st !== "object") return null;
  if (!isPile(st.stock) || !isPile(st.waste)) return null;
  if (!Array.isArray(st.tableau) || st.tableau.length !== 7) return null;
  if (!Array.isArray(st.foundations) || st.foundations.length !== 4) return null;
  if (st.won) return null;
  return {
    state: st as KlondikeState,
    elapsed: typeof c.elapsed === "number" ? c.elapsed : 0,
  };
}

function parseKlondike(raw: unknown): KlondikeRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<KlondikeRecords>) : {};
  const best = emptyKlondikeBest();
  if (src.best && typeof src.best === "object") {
    for (const key of Object.keys(best) as KlondikeModeKey[]) {
      const n = src.best[key];
      if (typeof n === "number") best[key] = n;
    }
  }
  return {
    draw: asDraw(src.draw),
    recycle: asRecycle(src.recycle),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    best,
    continue: parseKlondikeContinue(src.continue),
    cardBack: asBack(src.cardBack),
  };
}

function parseGolfContinue(raw: unknown): SavedGolf | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<SavedGolf>;
  const st = c.state;
  if (!st || typeof st !== "object") return null;
  if (!isPile(st.stock) || !isPile(st.waste)) return null;
  if (!Array.isArray(st.tableau) || st.tableau.length !== 7) return null;
  if (st.won || st.stuck) return null;
  return {
    state: st as GolfState,
    elapsed: typeof c.elapsed === "number" ? c.elapsed : 0,
  };
}

function parseGolf(raw: unknown): GolfRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<GolfRecords> & { bestLeft?: unknown }) : {};
  const left = src.bestLeft && typeof src.bestLeft === "object" ? (src.bestLeft as { wrap?: unknown; plain?: unknown }) : {};
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    wrap: src.wrap !== false,
    bestLeft: {
      wrap: typeof left.wrap === "number" ? left.wrap : null,
      plain: typeof left.plain === "number" ? left.plain : typeof src.bestLeft === "number" ? src.bestLeft : null,
    },
    continue: parseGolfContinue(src.continue),
  };
}

function isPeakSlot(v: unknown): boolean {
  return v == null || (typeof v === "object" && typeof (v as Cardish).id === "number");
}

function parsePeaksContinue(raw: unknown, layout: PeaksLayout): SavedTripeaks | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<SavedTripeaks>;
  const st = c.state;
  if (!st || typeof st !== "object") return null;
  if (!isPile(st.stock) || !isPile(st.waste)) return null;
  if (!Array.isArray(st.tableau) || st.tableau.length !== 28) return null;
  if (!st.tableau.every(isPeakSlot)) return null;
  if (st.layout !== layout) return null;
  if (st.won || st.stuck) return null;
  return {
    state: st as TripeaksState,
    elapsed: typeof c.elapsed === "number" ? c.elapsed : 0,
  };
}

function parsePeaksBests(raw: unknown): Record<TripeaksBestKey, number | null> {
  const src = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  return {
    classicWrap: num(src.classicWrap),
    classicPlain: num(src.classicPlain),
    reverseWrap: num(src.reverseWrap),
    reversePlain: num(src.reversePlain),
  };
}

function parsePeaksTally(raw: unknown): PeaksTally {
  const t = raw && typeof raw === "object" ? (raw as Partial<PeaksTally>) : {};
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
  return { wins: n(t.wins), games: n(t.games) };
}

function parseTripeaks(raw: unknown): TripeaksRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<TripeaksRecords> & { continue?: unknown }) : {};
  const cont = src.continue && typeof src.continue === "object" ? (src.continue as { classic?: unknown; reverse?: unknown }) : {};
  const tally = src.tally && typeof src.tally === "object" ? (src.tally as Partial<Record<PeaksLayout, unknown>>) : {};
  // Older saves had one combined won/played count for both games. It can't be
  // split between them, so each game starts its own count from zero.
  return {
    tally: { classic: parsePeaksTally(tally.classic), reverse: parsePeaksTally(tally.reverse) },
    wrap: src.wrap !== false,
    bestLeft: parsePeaksBests(src.bestLeft),
    bestTime: parsePeaksBests(src.bestTime),
    bestStock: parsePeaksBests(src.bestStock),
    continue: {
      classic: parsePeaksContinue(cont.classic, "classic"),
      reverse: parsePeaksContinue(cont.reverse, "reverse"),
    },
  };
}

function parseArrows(raw: unknown): ArrowsRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<ArrowsRecords>) : {};
  const diff = src.diff === "medium" || src.diff === "hard" ? src.diff : "easy";
  return {
    diff,
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
  };
}

function parseWordmix(raw: unknown): WordmixRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<WordmixRecords>) : {};
  const size = src.size === 3 || src.size === 5 || src.size === 6 || src.size === 7 ? src.size : 4;
  return {
    size,
    cleared: typeof src.cleared === "number" && src.cleared >= 0 ? Math.floor(src.cleared) : 0,
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
  };
}

function parseFlow(raw: unknown): FlowRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<FlowRecords>) : {};
  const size = src.size === 9 || src.size === 12 ? src.size : 6;
  return {
    size,
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
  };
}

function parseDrop(raw: unknown): DropRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<DropRecords>) : {};
  return {
    games: typeof src.games === "number" ? src.games : 0,
    best: typeof src.best === "number" ? src.best : null,
    bestTile: typeof src.bestTile === "number" ? src.bestTile : 0,
    reached: typeof src.reached === "number" ? src.reached : 0,
  };
}

function parseGridlock(raw: unknown): GridlockRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<GridlockRecords>) : {};
  const diff = src.diff === "medium" || src.diff === "hard" ? src.diff : "easy";
  return {
    diff,
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
  };
}

function parseCode(raw: unknown): CodeRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<CodeRecords>) : {};
  const byGuess = emptyCodeByGuess();
  if (Array.isArray(src.byGuess)) {
    for (let i = 0; i < 10; i++) {
      const n = src.byGuess[i];
      if (typeof n === "number") byGuess[i] = n;
    }
  }
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    misses: typeof src.misses === "number" ? src.misses : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    byGuess,
  };
}

function parseTriviaCats(raw: unknown): Record<string, TriviaCatStat> {
  const out: Record<string, TriviaCatStat> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== "object") continue;
    const row = value as { asked?: unknown; correct?: unknown };
    const asked = typeof row.asked === "number" && row.asked > 0 ? Math.floor(row.asked) : 0;
    const correct = typeof row.correct === "number" && row.correct > 0 ? Math.floor(row.correct) : 0;
    if (asked) out[key] = { asked, correct: Math.min(correct, asked) };
  }
  return out;
}

function parseTrivia(raw: unknown): TriviaRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<TriviaRecords>) : {};
  const n = (v: unknown) => (typeof v === "number" ? v : 0);
  return {
    games: n(src.games),
    correct: n(src.correct),
    asked: n(src.asked),
    best: n(src.best),
    perfects: n(src.perfects),
    streak: n(src.streak),
    bestStreak: n(src.bestStreak),
    runGames: n(src.runGames),
    runBest: n(src.runBest),
    openGames: n(src.openGames),
    openBest: n(src.openBest),
    cats: parseTriviaCats(src.cats),
  };
}

function asMinesLevel(v: unknown): MinesLevel {
  return v === "medium" || v === "hard" ? v : "easy";
}

function parseMinesBoard(raw: unknown): MinesBoard | null {
  if (!Array.isArray(raw) || raw.length < 8) return null;
  const board: MinesBoard = [];
  for (const row of raw) {
    if (!Array.isArray(row) || row.length < 8) return null;
    const next = [];
    for (const cell of row) {
      if (!cell || typeof cell !== "object") return null;
      const c = cell as Record<string, unknown>;
      next.push({
        mine: Boolean(c.mine),
        open: Boolean(c.open),
        flag: Boolean(c.flag),
        adj: typeof c.adj === "number" ? c.adj : 0,
      });
    }
    board.push(next);
  }
  return board;
}

function parseMines(raw: unknown): MinesRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<MinesRecords>) : {};
  const best = { easy: null, medium: null, hard: null } as Record<MinesLevel, number | null>;
  if (src.best && typeof src.best === "object") {
    for (const k of ["easy", "medium", "hard"] as const) {
      const n = src.best[k];
      if (typeof n === "number") best[k] = n;
    }
  }
  const saved = src.continue;
  let cont: SavedMines | null = null;
  if (saved && typeof saved === "object") {
    const board = parseMinesBoard(saved.board);
    if (board) {
      cont = {
        level: asMinesLevel(saved.level),
        board,
        elapsed: typeof saved.elapsed === "number" ? saved.elapsed : 0,
        started: Boolean(saved.started),
      };
    }
  }
  return {
    level: asMinesLevel(src.level),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    best,
    continue: cont,
  };
}

function asBjPhase(v: unknown): BjTable["phase"] {
  return v === "player" || v === "dealer" || v === "settle" ? v : "bet";
}

function parseBlackjackContinue(raw: unknown): SavedBlackjack | null {
  if (!raw || typeof raw !== "object") return null;
  const t = raw as Partial<BjTable>;
  if (!isPile(t.shoe) || !isPile(t.dealer)) return null;
  if (!Array.isArray(t.hands)) return null;
  const hands = [];
  for (const h of t.hands) {
    if (!h || typeof h !== "object") return null;
    if (!isPile((h as { cards?: unknown }).cards)) return null;
    hands.push({
      cards: (h as { cards: SavedBlackjack["hands"][number]["cards"] }).cards,
      bet: typeof (h as { bet?: unknown }).bet === "number" ? (h as { bet: number }).bet : 10,
      done: Boolean((h as { done?: unknown }).done),
      doubled: Boolean((h as { doubled?: unknown }).doubled),
      fromSplit: Boolean((h as { fromSplit?: unknown }).fromSplit),
    });
  }
  const results = Array.isArray(t.results)
    ? t.results.filter(
        (r): r is SavedBlackjack["results"][number] =>
          r === "blackjack" || r === "win" || r === "push" || r === "lose" || r === "bust",
      )
    : [];
  return {
    shoe: t.shoe,
    dealer: t.dealer,
    holeUp: Boolean(t.holeUp),
    hands,
    active: typeof t.active === "number" ? t.active : 0,
    bank: typeof t.bank === "number" ? t.bank : 1000,
    bet: typeof t.bet === "number" ? t.bet : 10,
    phase: asBjPhase(t.phase),
    results,
  };
}

function parseBlackjack(raw: unknown): BlackjackRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<BlackjackRecords>) : {};
  const bank = typeof src.bank === "number" && src.bank >= 0 ? src.bank : 1000;
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    blackjacks: typeof src.blackjacks === "number" ? src.blackjacks : 0,
    bestBank: typeof src.bestBank === "number" ? src.bestBank : Math.max(1000, bank),
    bank,
    continue: parseBlackjackContinue(src.continue),
  };
}

function asShanLayout(v: unknown): ShanLayoutId {
  return v === "pyramid" ||
    v === "fortress" ||
    v === "castle" ||
    v === "fish" ||
    v === "butterfly" ||
    v === "mountain" ||
    v === "well" ||
    v === "stacks" ||
    v === "dragon"
    ? v
    : "turtle";
}

function parseShanghaiContinue(raw: unknown): SavedShanghai | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<SavedShanghai>;
  if (!Array.isArray(c.tiles) || c.tiles.length < 8) return null;
  const tiles: ShanTile[] = [];
  for (const t of c.tiles) {
    if (!t || typeof t !== "object") return null;
    const o = t as Record<string, unknown>;
    if (typeof o.x !== "number" || typeof o.y !== "number" || typeof o.z !== "number") return null;
    tiles.push({
      id: typeof o.id === "number" ? o.id : tiles.length,
      kind: typeof o.kind === "number" ? o.kind : 0,
      x: o.x,
      y: o.y,
      z: o.z,
      gone: Boolean(o.gone),
    });
  }
  return {
    layout: asShanLayout(c.layout),
    tiles,
    elapsed: typeof c.elapsed === "number" ? c.elapsed : 0,
  };
}

function parseShanghai(raw: unknown): ShanghaiRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<ShanghaiRecords>) : {};
  const best = {
    turtle: null,
    pyramid: null,
    fortress: null,
    castle: null,
    fish: null,
    butterfly: null,
    mountain: null,
    well: null,
    stacks: null,
    dragon: null,
  } as Record<ShanLayoutId, number | null>;
  if (src.best && typeof src.best === "object") {
    for (const k of ["turtle", "pyramid", "fortress", "castle", "fish", "butterfly", "mountain", "well", "stacks", "dragon"] as const) {
      const n = src.best[k];
      if (typeof n === "number") best[k] = n;
    }
  }
  return {
    layout: asShanLayout(src.layout),
    tileSet: asSet(src.tileSet),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    best,
    continue: parseShanghaiContinue(src.continue),
  };
}

function asBridgesDiff(v: unknown): BridgesDiff {
  return v === "medium" || v === "hard" ? v : "easy";
}

function parseBridgesIsland(raw: unknown): BridgesPuzzle["islands"][number] | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.id !== "number" || typeof o.r !== "number" || typeof o.c !== "number" || typeof o.need !== "number") {
    return null;
  }
  if (o.need < 1 || o.need > 8) return null;
  return { id: o.id, r: o.r, c: o.c, need: o.need };
}

function parseBridgesEdge(raw: unknown): Edge | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.a !== "number" || typeof o.b !== "number") return null;
  if (o.n !== 1 && o.n !== 2) return null;
  return { a: o.a, b: o.b, n: o.n };
}

function parseBridgesPuzzle(raw: unknown): BridgesPuzzle | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<BridgesPuzzle>;
  if (typeof o.rows !== "number" || typeof o.cols !== "number") return null;
  if (!Array.isArray(o.islands) || o.islands.length < 2) return null;
  if (!Array.isArray(o.solution)) return null;
  const islands = [];
  for (const item of o.islands) {
    const isl = parseBridgesIsland(item);
    if (!isl) return null;
    islands.push(isl);
  }
  const solution = [];
  for (const item of o.solution) {
    const e = parseBridgesEdge(item);
    if (!e) return null;
    solution.push(e);
  }
  return { rows: o.rows, cols: o.cols, islands, solution };
}

function parseBridges(raw: unknown): BridgesRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<BridgesRecords>) : {};
  const best = { easy: null, medium: null, hard: null } as Record<BridgesDiff, number | null>;
  if (src.best && typeof src.best === "object") {
    for (const k of ["easy", "medium", "hard"] as const) {
      const n = src.best[k];
      if (typeof n === "number") best[k] = n;
    }
  }
  let cont: SavedBridges | null = null;
  const saved = src.continue;
  if (saved && typeof saved === "object") {
    const puzzle = parseBridgesPuzzle(saved.puzzle);
    if (puzzle && Array.isArray(saved.edges)) {
      const edges: Edge[] = [];
      let ok = true;
      for (const item of saved.edges) {
        const e = parseBridgesEdge(item);
        if (!e) {
          ok = false;
          break;
        }
        edges.push(e);
      }
      if (ok) {
        cont = {
          diff: asBridgesDiff(saved.diff),
          puzzle,
          edges,
          elapsed: typeof saved.elapsed === "number" ? saved.elapsed : 0,
        };
      }
    }
  }
  return {
    diff: asBridgesDiff(src.diff),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    best,
    continue: cont,
  };
}

function asPipesDiff(v: unknown): PipesDiff {
  return v === "medium" || v === "hard" ? v : "easy";
}

function parsePipes(raw: unknown): PipesRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<PipesRecords>) : {};
  const best = { easy: null, medium: null, hard: null } as Record<PipesDiff, number | null>;
  if (src.best && typeof src.best === "object") {
    for (const k of ["easy", "medium", "hard"] as const) {
      const n = src.best[k];
      if (typeof n === "number") best[k] = n;
    }
  }
  let cont: SavedPipes | null = null;
  const saved = src.continue;
  if (saved && typeof saved === "object") {
    const rows = saved.rows;
    const cols = saved.cols;
    if (typeof rows === "number" && typeof cols === "number" && rows >= 3 && cols >= 3 && rows <= 12 && cols <= 12) {
      const tiles = Array.isArray(saved.tiles) ? saved.tiles.filter((n): n is number => typeof n === "number") : [];
      const solution = Array.isArray(saved.solution) ? saved.solution.filter((n): n is number => typeof n === "number") : [];
      const n = rows * cols;
      if (tiles.length === n && solution.length === n) {
        cont = {
          diff: asPipesDiff(saved.diff),
          rows,
          cols,
          tiles,
          solution,
          elapsed: typeof saved.elapsed === "number" ? saved.elapsed : 0,
        };
      }
    }
  }
  return {
    diff: asPipesDiff(src.diff),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    best,
    continue: cont,
  };
}

function parseBone(raw: unknown): { id: number; a: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9; b: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 } | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as { id?: unknown; a?: unknown; b?: unknown };
  if (typeof o.id !== "number") return null;
  if (typeof o.a !== "number" || o.a < 0 || o.a > 9) return null;
  if (typeof o.b !== "number" || o.b < 0 || o.b > 9) return null;
  return { id: o.id, a: o.a as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, b: o.b as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 };
}

function parseDomTable(raw: unknown): DomTable | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<DomTable>;
  const players = o.players === 3 || o.players === 4 ? o.players : 2;
  const set = o.set === 9 ? 9 : 6;
  if (!Array.isArray(o.hands) || o.hands.length !== players) return null;
  const hands = o.hands.map((h) => (Array.isArray(h) ? h.map(parseBone).filter((b): b is NonNullable<typeof b> => !!b) : []));
  const boneyard = Array.isArray(o.boneyard) ? o.boneyard.map(parseBone).filter((b): b is NonNullable<typeof b> => !!b) : [];
  const chain: DomTable["chain"] = [];
  if (Array.isArray(o.chain)) {
    for (const item of o.chain) {
      if (!item || typeof item !== "object") continue;
      const p = item as { id?: unknown; a?: unknown; b?: unknown; left?: unknown; right?: unknown };
      const bone = parseBone(p);
      if (!bone || typeof p.left !== "number" || typeof p.right !== "number") continue;
      chain.push({ ...bone, left: p.left as DomTable["chain"][number]["left"], right: p.right as DomTable["chain"][number]["right"] });
    }
  }
  const scores = Array.isArray(o.matchScores) ? o.matchScores.filter((n): n is number => typeof n === "number") : [];
  while (scores.length < players) scores.push(0);
  return {
    set,
    players,
    rules: o.rules === "block" ? "block" : "draw",
    scoring: o.scoring === "fives" ? "fives" : "pips",
    goal: o.goal === 50 || o.goal === 200 ? o.goal : 100,
    hands,
    boneyard,
    chain,
    toAct: (typeof o.toAct === "number" && o.toAct >= 0 && o.toAct < players ? o.toAct : 0) as DomTable["toAct"],
    passes: typeof o.passes === "number" ? o.passes : 0,
    roundOver: !!o.roundOver,
    winner: typeof o.winner === "number" ? (o.winner as DomTable["winner"]) : null,
    matchScores: scores.slice(0, players),
    matchWinner: typeof o.matchWinner === "number" ? (o.matchWinner as DomTable["matchWinner"]) : null,
    note: typeof o.note === "string" ? o.note : "",
    lastFives: typeof o.lastFives === "number" ? o.lastFives : 0,
    anchorId: typeof o.anchorId === "number" ? o.anchorId : chain[0]?.id ?? 0,
  };
}

function parseDominoes(raw: unknown): DominoRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<DominoRecords>) : {};
  return {
    players: src.players === 3 || src.players === 4 ? src.players : 2,
    set: src.set === 9 ? 9 : 6,
    rules: src.rules === "block" ? "block" : "draw",
    scoring: src.scoring === "fives" ? "fives" : "pips",
    goal: src.goal === 50 || src.goal === 200 ? src.goal : 100,
    face: src.face === "ebony" ? "ebony" : "ivory",
    pips: src.pips === "color" ? "color" : "mono",
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    continue: parseDomTable(src.continue),
  };
}

function asPlayers(v: unknown): PlayerCount {
  return v === 3 || v === 4 ? v : 2;
}

function parseColorCard(raw: unknown): ColorTable["discard"][number] | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as { id?: unknown; color?: unknown; rank?: unknown };
  if (typeof o.id !== "number") return null;
  const color =
    o.color === "red" || o.color === "yellow" || o.color === "green" || o.color === "blue" ? o.color : o.color === null ? null : null;
  const rank = o.rank;
  const okRank =
    rank === "skip" ||
    rank === "reverse" ||
    rank === "draw2" ||
    rank === "wild" ||
    rank === "wild4" ||
    (typeof rank === "number" && rank >= 0 && rank <= 9);
  if (!okRank) return null;
  if (rank === "wild" || rank === "wild4") return { id: o.id, color: null, rank };
  if (color == null) return null;
  return { id: o.id, color, rank: rank as ColorTable["discard"][number]["rank"] };
}

function parseCardList(raw: unknown): ColorTable["discard"] | null {
  if (!Array.isArray(raw)) return null;
  const out: ColorTable["discard"] = [];
  for (const item of raw) {
    const c = parseColorCard(item);
    if (!c) return null;
    out.push(c);
  }
  return out;
}

function parseColorTable(raw: unknown): ColorTable | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<ColorTable>;
  const players = asPlayers(o.players);
  if (!Array.isArray(o.hands) || o.hands.length !== players) return null;
  const hands: ColorTable["hands"] = [];
  for (const h of o.hands) {
    const list = parseCardList(h);
    if (!list) return null;
    hands.push(list);
  }
  const draw = parseCardList(o.draw);
  const discard = parseCardList(o.discard);
  if (!draw || !discard || discard.length === 0) return null;
  const color =
    o.color === "red" || o.color === "yellow" || o.color === "green" || o.color === "blue" ? o.color : null;
  if (!color) return null;
  const toAct = o.toAct;
  if (toAct !== 0 && toAct !== 1 && toAct !== 2 && toAct !== 3) return null;
  if (toAct >= players) return null;
  const scores = Array.isArray(o.scores) ? o.scores.filter((n): n is number => typeof n === "number") : [];
  if (scores.length !== players) return null;
  const calledUno = Array.from({ length: players }, (_, i) => Boolean(Array.isArray(o.calledUno) && o.calledUno[i]));
  const matchScores = Array.from({ length: players }, (_, i) =>
    Array.isArray(o.matchScores) && typeof o.matchScores[i] === "number" ? o.matchScores[i]! : 0,
  );
  const matchWinner =
    o.matchWinner === 0 || o.matchWinner === 1 || o.matchWinner === 2 || o.matchWinner === 3 ? o.matchWinner : null;
  const challenge = parseChallenge(o.challenge, players);
  return {
    players,
    hands,
    draw,
    discard,
    color,
    toAct,
    dir: o.dir === -1 ? -1 : 1,
    drawnId: typeof o.drawnId === "number" ? o.drawnId : null,
    choosing: Boolean(o.choosing),
    winner: o.winner === 0 || o.winner === 1 || o.winner === 2 || o.winner === 3 ? o.winner : null,
    scores,
    matchScores,
    matchWinner: matchWinner != null && matchWinner < players ? matchWinner : null,
    calledUno,
    challenge,
    note: typeof o.note === "string" ? o.note : "",
  };
}

function parseChallenge(raw: unknown, players: PlayerCount): Challenge | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as { from?: unknown; victim?: unknown; priorColor?: unknown };
  const from = o.from;
  const victim = o.victim;
  const priorColor = o.priorColor;
  const seat = (v: unknown): v is ColorSeat => v === 0 || v === 1 || v === 2 || v === 3;
  const hue = (v: unknown): v is Hue => v === "red" || v === "yellow" || v === "green" || v === "blue";
  if (!seat(from) || !seat(victim) || from >= players || victim >= players || !hue(priorColor)) return null;
  return { from, victim, priorColor };
}

function parseColors(raw: unknown): ColorsRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<ColorsRecords>) : {};
  return {
    players: asPlayers(src.players),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    best: typeof src.best === "number" ? src.best : null,
    continue: parseColorTable(src.continue),
  };
}

function parseTenCard(raw: unknown): TenCard | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<TenCard>;
  if (typeof o.id !== "number") return null;
  const rank = o.rank;
  const color = o.color;
  const isHue = color === "red" || color === "yellow" || color === "green" || color === "blue";
  if (rank === "wild") return { id: o.id, color: isHue ? color : null, rank };
  if (rank === "skip" && isHue) return { id: o.id, color, rank };
  if (typeof rank === "number" && rank >= 1 && rank <= 12 && isHue) return { id: o.id, color, rank: rank as TenCard["rank"] };
  return null;
}

function parseTenList(raw: unknown): TenCard[] | null {
  if (!Array.isArray(raw)) return null;
  const out: TenCard[] = [];
  for (const item of raw) {
    const c = parseTenCard(item);
    if (!c) return null;
    out.push(c);
  }
  return out;
}

function parseMeld(raw: unknown): Meld | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<Meld>;
  const kind = o.kind;
  if (kind !== "set" && kind !== "run" && kind !== "color") return null;
  const cards = parseTenList(o.cards);
  if (!cards || !cards.length) return null;
  const hue = o.hue === "red" || o.hue === "yellow" || o.hue === "green" || o.hue === "blue" ? o.hue : null;
  return {
    kind,
    cards,
    rank: typeof o.rank === "number" ? o.rank : null,
    hue,
    low: typeof o.low === "number" ? o.low : null,
    high: typeof o.high === "number" ? o.high : null,
  };
}

function parsePhaseTable(raw: unknown): PhaseTable | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Partial<PhaseTable>;
  const players = asPlayers(o.players);
  if (!Array.isArray(o.hands) || o.hands.length !== players) return null;
  const hands: PhaseTable["hands"] = [];
  for (const h of o.hands) {
    const list = parseTenList(h);
    if (!list) return null;
    hands.push(list);
  }
  const draw = parseTenList(o.draw);
  const discard = parseTenList(o.discard);
  if (!draw || !discard) return null;
  if (!Array.isArray(o.laid) || o.laid.length !== players) return null;
  const laid: Meld[][] = [];
  for (const group of o.laid) {
    if (!Array.isArray(group)) return null;
    const melds: Meld[] = [];
    for (const item of group) {
      const m = parseMeld(item);
      if (!m) return null;
      melds.push(m);
    }
    laid.push(melds);
  }
  const phase = Array.isArray(o.phase) ? o.phase.filter((n): n is number => typeof n === "number") : [];
  const scores = Array.isArray(o.scores) ? o.scores.filter((n): n is number => typeof n === "number") : [];
  if (phase.length !== players || scores.length !== players) return null;
  const skipped = Array.from({ length: players }, (_, i) => Boolean(Array.isArray(o.skipped) && o.skipped[i]));
  const toAct = o.toAct;
  if (toAct !== 0 && toAct !== 1 && toAct !== 2 && toAct !== 3) return null;
  if (toAct >= players) return null;
  const dealer = o.dealer === 0 || o.dealer === 1 || o.dealer === 2 || o.dealer === 3 ? o.dealer : 0;
  const stage = o.stage === "play" || o.stage === "over" ? o.stage : "draw";
  const winner = o.winner === 0 || o.winner === 1 || o.winner === 2 || o.winner === 3 ? o.winner : null;
  const matchWinner = o.matchWinner === 0 || o.matchWinner === 1 || o.matchWinner === 2 || o.matchWinner === 3 ? o.matchWinner : null;
  return {
    players,
    dealer: dealer < players ? dealer : 0,
    toAct,
    stage,
    hands,
    laid,
    phase,
    scores,
    skipped,
    draw,
    discard,
    winner: winner != null && winner < players ? winner : null,
    matchWinner: matchWinner != null && matchWinner < players ? matchWinner : null,
    note: typeof o.note === "string" ? o.note : "",
  };
}

function parsePhases(raw: unknown): PhasesRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<PhasesRecords>) : {};
  return {
    players: asPlayers(src.players),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    best: typeof src.best === "number" ? src.best : null,
    continue: parsePhaseTable(src.continue),
  };
}

function parseHangman(raw: unknown): HangmanRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<HangmanRecords>) : {};
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
  };
}

function parseCross(raw: unknown): CrossRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<CrossRecords>) : {};
  const diff = src.diff === "medium" || src.diff === "hard" ? src.diff : "easy";
  return {
    diff,
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
  };
}

function parseWordFind(raw: unknown): WordFindRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<WordFindRecords>) : {};
  const diff = src.diff === "medium" || src.diff === "hard" ? src.diff : "easy";
  const bestSrc = (src.best && typeof src.best === "object" ? src.best : {}) as Partial<Record<FindDiff, number | null>>;
  return {
    diff,
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    best: {
      easy: typeof bestSrc.easy === "number" ? bestSrc.easy : null,
      medium: typeof bestSrc.medium === "number" ? bestSrc.medium : null,
      hard: typeof bestSrc.hard === "number" ? bestSrc.hard : null,
    },
  };
}

function parseShutBox(raw: unknown): ShutBoxRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<ShutBoxRecords>) : {};
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    best: typeof src.best === "number" ? src.best : null,
  };
}

function parseReversi(raw: unknown): ReversiRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<ReversiRecords>) : {};
  const diff = src.diff === "easy" || src.diff === "hard" ? src.diff : "medium";
  return {
    diff,
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
  };
}

function parseRaven(raw: unknown): RavenRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<RavenRecords>) : {};
  const cont = src.continue && typeof src.continue === "object" ? src.continue : null;
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    continue: cont && Array.isArray(cont.hands) ? cont : null,
  };
}

function parseSort(raw: unknown): SortRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<SortRecords>) : {};
  const best = { easy: null, medium: null, hard: null } as Record<SortDiff, number | null>;
  if (src.best && typeof src.best === "object") {
    for (const k of ["easy", "medium", "hard"] as const) {
      const n = src.best[k];
      if (typeof n === "number") best[k] = n;
    }
  }
  let cont: SavedSort | null = null;
  const saved = src.continue;
  if (saved && typeof saved === "object" && Array.isArray(saved.tubes)) {
    const tubes = saved.tubes
      .filter((t): t is number[] => Array.isArray(t))
      .map((t) => t.filter((n): n is number => typeof n === "number"));
    if (tubes.length >= 4 && tubes.length <= 20) {
      cont = {
        diff: asSortDiff(saved.diff),
        tubes,
        elapsed: typeof saved.elapsed === "number" ? saved.elapsed : 0,
        moves: typeof saved.moves === "number" ? saved.moves : 0,
      };
    }
  }
  return {
    diff: asSortDiff(src.diff),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    best,
    continue: cont,
  };
}

function parseFleet(raw: unknown): FleetRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<FleetRecords>) : {};
  const diff = src.diff === "easy" || src.diff === "sharp" ? src.diff : "normal";
  return {
    diff,
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
  };
}

function parseQuartets(raw: unknown): QuartetsRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<QuartetsRecords>) : {};
  const ids = Array.isArray(src.solvedIds)
    ? src.solvedIds.filter((n): n is number => typeof n === "number")
    : [];
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    solvedIds: ids,
  };
}

function parseLetterbox(raw: unknown): LetterboxRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<LetterboxRecords>) : {};
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    bestWords: typeof src.bestWords === "number" && src.bestWords >= 0 ? src.bestWords : 0,
  };
}

function parseSquarely(raw: unknown): SquarelyRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<SquarelyRecords>) : {};
  const ids = Array.isArray(src.solvedIds)
    ? src.solvedIds.filter((n): n is number => typeof n === "number")
    : [];
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    bestGuesses: typeof src.bestGuesses === "number" && src.bestGuesses >= 0 ? src.bestGuesses : 0,
    totalGuesses: typeof src.totalGuesses === "number" && src.totalGuesses >= 0 ? src.totalGuesses : 0,
    solvedIds: ids,
  };
}

function parseWordchain(raw: unknown): WordchainRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<WordchainRecords>) : {};
  const ids = Array.isArray(src.solvedIds)
    ? src.solvedIds.filter((n): n is number => typeof n === "number")
    : [];
  return {
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    streak: typeof src.streak === "number" ? src.streak : 0,
    bestStreak: typeof src.bestStreak === "number" ? src.bestStreak : 0,
    perfect: typeof src.perfect === "number" ? src.perfect : 0,
    solvedIds: ids,
  };
}

function asCrownsDiff(v: unknown): CrownsDiff {
  return v === "medium" || v === "hard" ? v : "easy";
}

function parseCrowns(raw: unknown): CrownsRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<CrownsRecords>) : {};
  const best = { easy: null, medium: null, hard: null } as Record<CrownsDiff, number | null>;
  if (src.best && typeof src.best === "object") {
    for (const k of ["easy", "medium", "hard"] as const) {
      const n = src.best[k];
      if (typeof n === "number") best[k] = n;
    }
  }
  let cont: SavedCrowns | null = null;
  const saved = src.continue;
  if (saved && typeof saved === "object") {
    const n = saved.n;
    if (typeof n === "number" && n >= 5 && n <= 10 && Array.isArray(saved.regions) && Array.isArray(saved.marks)) {
      const regions = saved.regions.filter((x): x is number => typeof x === "number");
      const marks = saved.marks.filter((x): x is Mark => x === 0 || x === 1 || x === 2);
      if (regions.length === n * n && marks.length === n * n) {
        cont = {
          diff: asCrownsDiff(saved.diff),
          n,
          regions,
          marks,
          elapsed: typeof saved.elapsed === "number" ? saved.elapsed : 0,
          autoClear: saved.autoClear !== false,
        };
      }
    }
  }
  return {
    diff: asCrownsDiff(src.diff),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    best,
    autoClear: src.autoClear !== false,
    continue: cont,
  };
}

function asXwSize(v: unknown): XwSize {
  return v === 15 || v === "15" ? 15 : 10;
}

function asXwDiff(v: unknown): XwDiff {
  return v === "medium" || v === "hard" ? v : "easy";
}

function asXwTheme(v: unknown): XwTheme | "any" {
  return v === "animals" ||
    v === "food" ||
    v === "sports" ||
    v === "science" ||
    v === "geography" ||
    v === "random" ||
    v === "any"
    ? v
    : "any";
}

function asXwDir(v: unknown): XwDir {
  return v === "down" ? "down" : "across";
}

function parseXwFill(raw: unknown): string[][] | null {
  if (!Array.isArray(raw) || (raw.length !== 10 && raw.length !== 15)) return null;
  const n = raw.length;
  const fill: string[][] = [];
  for (const row of raw) {
    if (!Array.isArray(row) || row.length !== n) return null;
    fill.push(
      row.map((ch) => (typeof ch === "string" ? ch.replace(/[^A-Za-z]/g, "").slice(0, 1).toUpperCase() : "")),
    );
  }
  return fill;
}

function parseCrossword(raw: unknown): CrosswordRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<CrosswordRecords>) : {};
  const best = { mini: null, standard: null } as CrosswordRecords["best"];
  if (src.best && typeof src.best === "object") {
    if (typeof src.best.mini === "number") best.mini = src.best.mini;
    if (typeof src.best.standard === "number") best.standard = src.best.standard;
  }
  const seen = Array.isArray(src.seen) ? src.seen.filter((id): id is string => typeof id === "string") : [];
  let cont: SavedCrossword | null = null;
  const saved = src.continue;
  if (saved && typeof saved === "object" && typeof saved.id === "string") {
    const fill = parseXwFill(saved.fill);
    if (fill) {
      const n = fill.length;
      const r = typeof saved.r === "number" ? Math.max(0, Math.min(n - 1, Math.floor(saved.r))) : 0;
      const c = typeof saved.c === "number" ? Math.max(0, Math.min(n - 1, Math.floor(saved.c))) : 0;
      cont = {
        id: saved.id,
        fill,
        dir: asXwDir(saved.dir),
        r,
        c,
        elapsed: typeof saved.elapsed === "number" && saved.elapsed >= 0 ? saved.elapsed : 0,
      };
    }
  }
  return {
    size: asXwSize(src.size),
    diff: asXwDiff(src.diff),
    theme: asXwTheme(src.theme),
    wins: typeof src.wins === "number" ? src.wins : 0,
    games: typeof src.games === "number" ? src.games : 0,
    seen,
    best,
    continue: cont,
    checkErrors: src.checkErrors !== false,
  };
}

function asBoggleMode(v: unknown): BoggleMode {
  return v === "free" ? "free" : "timed";
}

function asBoggleDice(v: unknown): BoggleDice {
  return v === "classic" ? "classic" : "new";
}

function parseBoggle(raw: unknown): BoggleRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<BoggleRecords>) : {};
  const best = { timed: null, free: null } as BoggleRecords["best"];
  if (src.best && typeof src.best === "object") {
    if (typeof src.best.timed === "number") best.timed = src.best.timed;
    if (typeof src.best.free === "number") best.free = src.best.free;
  }
  let cont: SavedBoggle | null = null;
  const saved = src.continue;
  if (saved && typeof saved === "object" && Array.isArray(saved.cells) && saved.cells.length === 16) {
    const cells = saved.cells.map((ch) => {
      if (typeof ch !== "string") return "";
      if (ch === "Qu" || ch === "QU" || ch === "Q") return "Qu";
      const letter = ch.replace(/[^A-Za-z]/g, "").slice(0, 1).toUpperCase();
      return letter;
    });
    if (cells.every((ch) => ch === "Qu" || /^[A-Z]$/.test(ch))) {
      const found = Array.isArray(saved.found)
        ? saved.found.filter((w): w is string => typeof w === "string").map((w) => w.toUpperCase())
        : [];
      cont = {
        cells,
        found,
        elapsed: typeof saved.elapsed === "number" && saved.elapsed >= 0 ? saved.elapsed : 0,
        mode: asBoggleMode(saved.mode),
        dice: asBoggleDice(saved.dice),
      };
    }
  }
  return {
    mode: asBoggleMode(src.mode),
    dice: asBoggleDice(src.dice),
    games: typeof src.games === "number" ? src.games : 0,
    best,
    continue: cont,
  };
}

function tangleEndpoints(v: unknown): number[] | null {
  if (!Array.isArray(v) || v.length !== 12) return null;
  if (!v.every((n) => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < 12)) return null;
  if (new Set(v).size !== 12) return null;
  return v.slice();
}

function parseTangle(raw: unknown): TangleRecords {
  const src = raw && typeof raw === "object" ? (raw as Partial<TangleRecords>) : {};
  const best = typeof src.best === "number" && src.best >= 0 ? Math.floor(src.best) : null;
  const games = typeof src.games === "number" && src.games >= 0 ? Math.floor(src.games) : 0;
  let cont: SavedTangle | null = null;
  const saved = src.continue;
  if (saved && typeof saved === "object" && Array.isArray(saved.board) && Array.isArray(saved.queue)) {
    const board: SavedTangleTile[] = [];
    let boardOk = saved.board.length <= 36;
    const seen = new Set<string>();
    for (const tile of saved.board) {
      if (!tile || typeof tile !== "object") { boardOk = false; break; }
      const key = typeof tile.key === "string" ? tile.key : "";
      const match = /^(-?\d+),(-?\d+)$/.exec(key);
      const endpoints = tangleEndpoints(tile.endpoints);
      const rotation = tile.rotation;
      const id = tile.id;
      if (!match || !endpoints || typeof rotation !== "number" || typeof id !== "number") { boardOk = false; break; }
      const coord = { q: Number(match[1]), r: Number(match[2]) };
      if (hexDistance(coord) < 1 || hexDistance(coord) > 3 || seen.has(key)) { boardOk = false; break; }
      seen.add(key);
      board.push({ key, endpoints, rotation: ((rotation % 6) + 6) % 6, id });
    }
    const queue: number[][] = [];
    let queueOk = saved.queue.length > 0 && saved.queue.length <= 172;
    for (const endpoints of saved.queue) {
      const parsed = tangleEndpoints(endpoints);
      if (!parsed) { queueOk = false; break; }
      queue.push(parsed);
    }
    const queueIndex = saved.queueIndex;
    const rotation = saved.rotation;
    if (
      boardOk && queueOk &&
      typeof queueIndex === "number" && queueIndex >= 0 && queueIndex < queue.length &&
      typeof rotation === "number" &&
      typeof saved.score === "number" && saved.score >= 0 &&
      typeof saved.longestPath === "number" && saved.longestPath >= 0 &&
      typeof saved.placements === "number" && saved.placements >= 0
    ) {
      const swap = tangleEndpoints(saved.swap);
      const swapRotation = typeof saved.swapRotation === "number"
        ? ((saved.swapRotation % 6) + 6) % 6
        : 0;
      cont = {
        board,
        queue,
        queueIndex,
        rotation: ((rotation % 6) + 6) % 6,
        ...(swap ? { swap, swapRotation } : {}),
        score: Math.floor(saved.score),
        longestPath: Math.floor(saved.longestPath),
        placements: Math.floor(saved.placements),
      };
    }
  }
  return { games, best, continue: cont, touchSeen: src.touchSeen === true, boardTap: src.boardTap === true };
}

export function normalizeRecords(parsed: Partial<Records>): Records {
  const bestTimes = mergeTimes(parsed.bestTimes, typeof parsed.bestTime === "number" ? parsed.bestTime : null);
  return {
    ...defaultRecords,
    ...parsed,
    version: 1,
    bestTimes,
    bestTime: bestTimes.classic.full,
    tileSet: asSet(parsed.tileSet),
    size: asSize(parsed.size),
    zen: Boolean(parsed.zen),
    tableTheme: asTheme(parsed.tableTheme, asSet(parsed.tileSet)),
    tileFace: asFace(parsed.tileFace),
    muted: Boolean(parsed.muted),
    wins: typeof parsed.wins === "number" ? parsed.wins : 0,
    games: typeof parsed.games === "number" ? parsed.games : 0,
    continue: parseContinue(parsed.continue),
    dailyBest:
      parsed.dailyBest && typeof parsed.dailyBest.date === "string"
        ? {
            date: parsed.dailyBest.date,
            classic: typeof parsed.dailyBest.classic === "number" ? parsed.dailyBest.classic : null,
            kids: typeof parsed.dailyBest.kids === "number" ? parsed.dailyBest.kids : null,
          }
        : null,
    activeGame: asGame(parsed.activeGame),
    klondike: parseKlondike(parsed.klondike),
    word: parseWord(parsed.word),
    dicezee: parseDicezee(parsed.dicezee),
    sudoku: parseSudoku(parsed.sudoku),
    golf: parseGolf(parsed.golf),
    tripeaks: parseTripeaks(parsed.tripeaks),
    arrows: parseArrows(parsed.arrows),
    hangman: parseHangman(parsed.hangman),
    crosssums: parseCross(parsed.crosssums),
    wordfind: parseWordFind(parsed.wordfind),
    shutbox: parseShutBox(parsed.shutbox),
    reversi: parseReversi(parsed.reversi),
    raven: parseRaven(parsed.raven),
    wordmix: parseWordmix(parsed.wordmix),
    flow: parseFlow(parsed.flow),
    drop: parseDrop(parsed.drop),
    gridlock: parseGridlock(parsed.gridlock),
    code: parseCode(parsed.code),
    trivia: parseTrivia(parsed.trivia),
    mines: parseMines(parsed.mines),
    blackjack: parseBlackjack(parsed.blackjack),
    shanghai: parseShanghai(parsed.shanghai),
    bridges: parseBridges(parsed.bridges),
    colors: parseColors(parsed.colors),
    phases: parsePhases(parsed.phases),
    pipes: parsePipes(parsed.pipes),
    dominoes: parseDominoes(parsed.dominoes),
    fleet: parseFleet(parsed.fleet),
    sort: parseSort(parsed.sort),
    quartets: parseQuartets(parsed.quartets),
    letterbox: parseLetterbox(parsed.letterbox),
    squarely: parseSquarely(parsed.squarely),
    wordchain: parseWordchain(parsed.wordchain),
    crowns: parseCrowns(parsed.crowns),
    crossword: parseCrossword(parsed.crossword),
    boggle: parseBoggle(parsed.boggle),
    tangle: parseTangle(parsed.tangle),
  };
}

export function loadRecords(): Records {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaultRecords, bestTimes: emptyTimes(), klondike: { ...defaultKlondike, best: emptyKlondikeBest() }, word: { ...defaultWord } };
    const parsed = JSON.parse(raw) as Partial<Records>;
    if (parsed.version !== 1) return { ...defaultRecords, bestTimes: emptyTimes(), klondike: { ...defaultKlondike, best: emptyKlondikeBest() }, word: { ...defaultWord } };
    return normalizeRecords(parsed);
  } catch {
    return { ...defaultRecords, bestTimes: emptyTimes(), klondike: { ...defaultKlondike, best: emptyKlondikeBest() }, word: { ...defaultWord } };
  }
}

export function saveRecords(records: Records) {
  try {
    localStorage.setItem(KEY, JSON.stringify(records));
  } catch {
    /* private mode / quota */
  }
}

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function bestFor(records: Records, tileSet: TileSet, size: BoardSize): number | null {
  return records.bestTimes[tileSet][size];
}
