import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { hydrateMute, useGame } from "@/game/store";
import { preloadClassicTiles, TileFace } from "@/components/game/TileFace";
import { CardFace, preloadCardArt } from "@/components/solitaire/PlayingCard";
import type { Card } from "@/game/klondike";
import type { ActiveGame } from "@/game/persist";
import { ArrowPaths } from "@/components/arrows/ArrowsBoard";
import { CrossPreview } from "@/components/crosssums/CrossSumsMenu";
import { FindPreview } from "@/components/wordfind/WordFindMenu";
import { BoxPreview } from "@/components/shutbox/ShutBoxMenu";
import { ReversiPreview } from "@/components/reversi/ReversiMenu";
import { RavenPreview } from "@/components/raven/RavenMenu";
import { MixPreview } from "@/components/wordmix/WordmixMenu";
import { FlowPreview } from "@/components/flow/FlowMenu";
import { DropPreview } from "@/components/drop/DropMenu";
import { GridlockPreview } from "@/components/gridlock/GridlockMenu";
import { CodePreview } from "@/components/code/CodeMenu";
import { TriviaPreview } from "@/components/trivia/TriviaBoard";
import { MinesPreview } from "@/components/mines/MinesBoard";
import { BlackjackPreview } from "@/components/blackjack/BlackjackBoard";
import { ShanghaiPreview } from "@/components/shanghai/ShanghaiBoard";
import { BridgesPreview } from "@/components/bridges/BridgesBoard";
import { ColorsPreview } from "@/components/colors/ColorsBoard";
import { preloadFourArt } from "@/components/colors/FourCard";
import { PhasesPreview } from "@/components/phases/PhasesBoard";
import { preloadPhaseArt } from "@/components/phases/PhaseCard";
import { PipesPreview } from "@/components/pipes/PipesBoard";
import { DominoesPreview } from "@/components/dominoes/DominoesBoard";
import { preloadDominoArt } from "@/components/dominoes/DominoTile";
import { FleetPreview } from "@/components/fleet/FleetBoard";
import { SortPreview } from "@/components/sort/SortBoard";
import { QuartetsPreview } from "@/components/quartets/QuartetsMenu";
import { LetterboxPreview } from "@/components/letterbox/LetterboxMenu";
import { SquarelyPreview } from "@/components/squarely/SquarelyMenu";
import { WordchainPreview } from "@/components/wordchain/WordchainMenu";
import { CrownsPreview } from "@/components/crowns/CrownsBoard";
import { CrosswordPreview } from "@/components/crossword/CrosswordBoard";
import { BogglePreview } from "@/components/boggle/BoggleBoard";
import { TanglePreview } from "@/components/tangle/TangleBoard";
import { PeaksPreview } from "@/components/tripeaks/TripeaksBoard";
import { demoBoard } from "@/game/arrows";
import { FullscreenButton } from "./FullscreenButton";

const CARDS: Card[] = [
  { id: 1, suit: "spades", rank: 1, faceUp: true },
  { id: 2, suit: "hearts", rank: 12, faceUp: true },
  { id: 3, suit: "clubs", rank: 13, faceUp: true },
];

const GOLF_CARDS: Card[] = [
  { id: 11, suit: "hearts", rank: 5, faceUp: true },
  { id: 12, suit: "clubs", rank: 6, faceUp: true },
  { id: 13, suit: "diamonds", rank: 7, faceUp: true },
];

const GAMES: { id: ActiveGame; title: string; blurb: string }[] = [
  { id: "mahjong", title: "Mahjong", blurb: "Connect" },
  { id: "shanghai", title: "Mahjong", blurb: "Solitaire" },
  { id: "solitaire", title: "Klondike", blurb: "Solitaire" },
  { id: "golf", title: "Golf", blurb: "Solitaire" },
  { id: "tripeaks", title: "Tripeaks", blurb: "Solitaire" },
  { id: "revpeaks", title: "Reverse Tripeaks", blurb: "Solitaire" },
  { id: "trivia", title: "Trivia", blurb: "Ask away" },
  { id: "word", title: "Letterly", blurb: "Five letters" },
  { id: "squarely", title: "Squarely", blurb: "Five words at once" },
  { id: "blackjack", title: "Blackjack", blurb: "Beat the dealer" },
  { id: "colors", title: "Four Colors", blurb: "First to 500" },
  { id: "phases", title: "Ten Phases", blurb: "Complete all ten" },
  { id: "crowns", title: "Crowns", blurb: "One per color" },
  { id: "boggle", title: "Boggle", blurb: "Shake the dice" },
  { id: "crosssums", title: "Sum-It", blurb: "Row and column totals" },
  { id: "raven", title: "Raven", blurb: "You and a partner" },
  { id: "flow", title: "Flow", blurb: "Connect the colors" },
  { id: "bridges", title: "Bridges", blurb: "Connect the islands" },
  { id: "tangle", title: "Tangle", blurb: "Build one continuous path" },
  { id: "gridlock", title: "Gridlock", blurb: "Escape the parking lot" },
  { id: "dicezee", title: "Dicezee", blurb: "You vs computer" },
  { id: "dominoes", title: "Dominoes", blurb: "Match the ends" },
  { id: "wordchain", title: "Word Chain", blurb: "Compound phrases" },
  { id: "sudoku", title: "Sudoku", blurb: "Nine by nine" },
  { id: "arrows", title: "Arrows", blurb: "Clear the grid" },
  { id: "hangman", title: "Hangman", blurb: "Guess the word" },
  { id: "crossword", title: "Crossword", blurb: "Across and down" },
  { id: "wordfind", title: "Word Find", blurb: "Hunt the list" },
  { id: "shutbox", title: "Shut the Box", blurb: "Dice and lids" },
  { id: "reversi", title: "Reversi", blurb: "You vs computer" },
  { id: "fleet", title: "Sea Battle", blurb: "Find the fleet" },
  { id: "pipes", title: "Pipes", blurb: "Turn until they connect" },
  { id: "wordmix", title: "Wordmix", blurb: "Letters in a circle" },
  { id: "letterbox", title: "Letterbox", blurb: "Around the square" },
  { id: "sort", title: "Water Sort", blurb: "Pour until they match" },
  { id: "quartets", title: "Quartets", blurb: "Four groups of four" },
  { id: "drop", title: "2048", blurb: "Drop and merge" },
  { id: "code", title: "Codely", blurb: "Break the code" },
  { id: "mines", title: "Minesweeper", blurb: "Find the mines" },
];

function MahjongPreview() {
  const tileSet = useGame((s) => s.records.tileSet);
  const samples = tileSet === "kids" ? [0, 3, 9] : [27, 28, 18];
  return (
    <div className="flex gap-1.5" aria-hidden>
      {samples.map((id) => (
        <div
          key={`${tileSet}-${id}`}
          className={`mahjong-tile h-14 w-10 ${tileSet === "classic" ? "tile-art" : ""}`}
          style={{ padding: tileSet === "classic" ? 0 : undefined }}
        >
          <TileFace id={id} />
        </div>
      ))}
    </div>
  );
}

function SolitairePreview({ cards = CARDS }: { cards?: Card[] }) {
  return (
    <div className="flex gap-1.5" aria-hidden>
      {cards.map((card) => (
        <div key={card.id} className="playing-card h-14 w-10 overflow-hidden rounded-[0.28rem]">
          <CardFace card={card} />
        </div>
      ))}
    </div>
  );
}

function LetterlyPreview() {
  const demo: { ch: string; mark?: "correct" | "present" | "absent" }[] = [
    { ch: "L", mark: "correct" },
    { ch: "E", mark: "present" },
    { ch: "T", mark: "absent" },
  ];
  return (
    <div className="flex gap-1" aria-hidden>
      {demo.map((t) => (
        <div key={t.ch} className="letter-tile h-12 w-12 text-base" data-mark={t.mark}>
          {t.ch}
        </div>
      ))}
    </div>
  );
}

function DicezeePreview() {
  const faces = [5, 3, 6];
  const pips: Record<number, number[]> = {
    5: [0, 2, 4, 6, 8],
    3: [0, 4, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  return (
    <div className="flex gap-1.5" aria-hidden>
      {faces.map((n, i) => (
        <div key={i} className="die" style={{ width: "2.6rem", height: "2.6rem" }}>
          <span className="die-face">
            {Array.from({ length: 9 }, (_, p) => (
              <span key={p} className={`die-pip ${pips[n]?.includes(p) ? "on" : ""}`} />
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

function SudokuPreview() {
  const cells = [5, 3, 0, 0, 7, 0, 0, 0, 0];
  return (
    <div className="sudoku-preview" aria-hidden>
      {cells.map((n, i) => (
        <div key={i} className="sudoku-preview-cell">
          {n || ""}
        </div>
      ))}
    </div>
  );
}

function ArrowsPreview() {
  const demo = demoBoard();
  return (
    <div aria-hidden>
      <ArrowPaths pieces={demo.pieces} rows={demo.rows} cols={demo.cols} cell={12} />
    </div>
  );
}

function HangmanPreview() {
  return (
    <div className="flex h-14 items-end gap-1" aria-hidden>
      {"GAM_S".split("").map((ch, i) => (
        <span
          key={i}
          className="inline-flex min-h-[1.2rem] min-w-[0.72rem] items-end justify-center border-b-2 border-ivory/60 pb-0.5 font-sans text-base font-semibold text-ivory"
        >
          {ch === "_" ? "" : ch}
        </span>
      ))}
    </div>
  );
}

function HubArt({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);

  useLayoutEffect(() => {
    const b = box.current;
    const n = inner.current;
    if (!b || !n) return;
    const measure = () => {
      n.style.transform = "none";
      const cs = getComputedStyle(b);
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const pw = Math.max(0, b.clientWidth - padX);
      const ph = Math.max(0, b.clientHeight - padY);
      const iw = n.scrollWidth;
      const ih = n.scrollHeight;
      const sx = pw > 0 && iw > 0 ? pw / iw : 1;
      const sy = ph > 0 && ih > 0 ? ph / ih : 1;
      const next = Math.min(1, sx, sy);
      n.style.transform = "";
      setS(Number.isFinite(next) && next > 0 ? next : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="hub-art">
      <div ref={inner} className="hub-art-inner" style={{ transform: `scale(${s})` }}>
        {children}
      </div>
    </div>
  );
}

function Preview({ id }: { id: ActiveGame }) {
  if (id === "solitaire") return <SolitairePreview />;
  if (id === "word") return <LetterlyPreview />;
  if (id === "dicezee") return <DicezeePreview />;
  if (id === "sudoku") return <SudokuPreview />;
  if (id === "golf") return <SolitairePreview cards={GOLF_CARDS} />;
  if (id === "tripeaks" || id === "revpeaks") return <PeaksPreview />;
  if (id === "arrows") return <ArrowsPreview />;
  if (id === "hangman") return <HangmanPreview />;
  if (id === "crosssums") return <CrossPreview compact />;
  if (id === "wordfind") return <FindPreview compact />;
  if (id === "shutbox") return <BoxPreview />;
  if (id === "reversi") return <ReversiPreview />;
  if (id === "raven") return <RavenPreview />;
  if (id === "wordmix") return <MixPreview compact />;
  if (id === "flow") return <FlowPreview compact />;
  if (id === "drop") return <DropPreview compact />;
  if (id === "gridlock") return <GridlockPreview compact />;
  if (id === "code") return <CodePreview compact />;
  if (id === "trivia") return <TriviaPreview compact />;
  if (id === "mines") return <MinesPreview compact />;
  if (id === "blackjack") return <BlackjackPreview />;
  if (id === "shanghai") return <ShanghaiPreview />;
  if (id === "bridges") return <BridgesPreview compact />;
  if (id === "colors") return <ColorsPreview compact />;
  if (id === "phases") return <PhasesPreview compact />;
  if (id === "pipes") return <PipesPreview compact />;
  if (id === "tangle") return <TanglePreview compact />;
  if (id === "dominoes") return <DominoesPreview compact />;
  if (id === "fleet") return <FleetPreview compact />;
  if (id === "sort") return <SortPreview compact />;
  if (id === "quartets") return <QuartetsPreview compact />;
  if (id === "letterbox") return <LetterboxPreview compact />;
  if (id === "squarely") return <SquarelyPreview compact />;
  if (id === "wordchain") return <WordchainPreview compact />;
  if (id === "crowns") return <CrownsPreview compact />;
  if (id === "crossword") return <CrosswordPreview compact />;
  if (id === "boggle") return <BogglePreview compact />;
  return <MahjongPreview />;
}

export function GameHub() {
  const openGame = useGame((s) => s.openGame);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
    preloadClassicTiles();
    preloadCardArt();
    preloadFourArt();
    preloadPhaseArt();
    preloadDominoArt();
  }, []);

  return (
    <div className="felt-table relative h-dvh overflow-hidden text-ivory" data-theme={tableTheme} data-face={tileFace}>
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 h-full min-h-0 overflow-y-auto px-4">
        <div className="rise-in mx-auto flex min-h-full w-full max-w-lg flex-col justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] md:max-w-3xl">
          <div className="-mt-2 mb-1 flex justify-end empty:hidden">
            <FullscreenButton />
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {GAMES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => openGame(g.id)}
                className="hub-tile flex min-h-44 min-w-0 flex-col overflow-hidden rounded-lg p-3 text-left ring-1 ring-ivory/12 transition-colors duration-150 hover:bg-ivory/5 hover:ring-ivory/25"
              >
                <p className="font-display text-lg leading-tight text-ivory">{g.title}</p>
                <p className="text-xs text-muted">{g.blurb}</p>
                <div className="mt-3 flex min-h-0 min-w-0 flex-1 items-stretch justify-center">
                  <HubArt>
                    <Preview id={g.id} />
                  </HubArt>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
