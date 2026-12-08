import { type ReactNode } from "react";
import { RECYCLE_PENALTY, type Card, type RecycleMode } from "@/game/klondike";
import { useKlondike } from "@/game/klondike-store";
import { formatTime, modeKey } from "@/game/persist";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { CardFace } from "./PlayingCard";
import { AllGames } from "../shell/GameNav";

function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="flex w-full max-w-md flex-col items-center px-5 py-6">
      {children}
    </div>
  );
}

function PrimaryBtn({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-md bg-ivory px-5 font-medium text-ink transition-opacity duration-150 hover:opacity-90"
    >
      {children}
    </button>
  );
}

function GhostBtn({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-11 w-full items-center justify-center rounded-md px-5 text-sm font-medium text-muted-strong ring-1 ring-ivory/25 transition-colors duration-150 hover:bg-ivory/10"
    >
      {children}
    </button>
  );
}

function CardArtCredit({ align = "center" }: { align?: "center" | "left" }) {
  const link =
    "underline decoration-ivory/20 underline-offset-2 transition-colors duration-150 hover:text-ivory hover:decoration-ivory/50";
  return (
    <p className={cn("text-xs leading-relaxed text-muted", align === "left" ? "text-left" : "text-center")}>
      Vectorized Playing Cards 3.2
      <br />
      <a
        href="https://totalnonsense.com/open-source-vector-playing-cards/"
        target="_blank"
        rel="noreferrer"
        className={link}
      >
        totalnonsense.com/open-source-vector-playing-cards
      </a>
      <br />
      Copyright 2011,2025 – Chris Aguilar – conjurenation@gmail.com
      <br />
      Licensed under:{" "}
      <a href="https://www.gnu.org/licenses/lgpl-3.0.html" target="_blank" rel="noreferrer" className={link}>
        LGPL 3.0
      </a>
    </p>
  );
}

const SAMPLE: Card[] = [
  { id: 1, suit: "spades", rank: 1, faceUp: true },
  { id: 2, suit: "hearts", rank: 12, faceUp: true },
  { id: 3, suit: "clubs", rank: 13, faceUp: true },
];

function CardSamples() {
  return (
    <div className="mt-4 mb-3 flex items-center justify-center gap-2" aria-hidden>
      {SAMPLE.map((card, i) => (
        <div
          key={card.id}
          className="playing-card h-[3.35rem] w-10 overflow-hidden rounded-[0.28rem]"
          style={{ transform: `rotate(${[-8, 2, 7][i]}deg)` }}
        >
          <CardFace card={card} />
        </div>
      ))}
    </div>
  );
}

export function SolitaireMenu() {
  const k = useGame((s) => s.records.klondike);
  const setDraw = useKlondike((s) => s.setDraw);
  const setRecycle = useKlondike((s) => s.setRecycle);
  const deal = useKlondike((s) => s.deal);
  const continueRun = useKlondike((s) => s.continueRun);
  const setHelpOpen = useKlondike((s) => s.setHelpOpen);
  const best = k.best[modeKey(k.draw, k.recycle)];
  const hasContinue = Boolean(k.continue);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Klondike</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Solitaire</p>
        <CardSamples />

      <div className="flex w-full gap-2" role="radiogroup" aria-label="Cards per turn">
        {([1, 3] as const).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={k.draw === n}
            onClick={() => setDraw(n)}
            className={cn(
              "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
              k.draw === n ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
            )}
          >
            Turn {n === 1 ? "one" : "three"}
          </button>
        ))}
      </div>

      <div className="mt-2 flex w-full gap-2" role="radiogroup" aria-label="Stock recycle">
        {(
          [
            ["unlimited", "Unlimited"],
            ["once", "Once through"],
          ] as const
        ).map(([id, label]: readonly [RecycleMode, string]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={k.recycle === id}
            onClick={() => setRecycle(id)}
            className={cn(
              "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
              k.recycle === id ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <PrimaryBtn onClick={() => deal()}>Deal cards</PrimaryBtn>
      {hasContinue ? (
        <div className="mt-2 w-full">
          <GhostBtn onClick={continueRun}>Continue — {formatTime(k.continue!.elapsed)}</GhostBtn>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setHelpOpen(true)}
        className="mt-1 inline-flex min-h-11 items-center px-3 text-sm text-muted-strong transition-colors duration-150 hover:text-ivory"
      >
        How to play
      </button>

      <dl className="mt-4 grid w-full grid-cols-2 gap-2 text-left">
        <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
          <dt className="text-xs text-muted">Best {k.draw === 1 ? "turn one" : "turn three"}</dt>
          <dd className="font-sans text-lg tabular-nums text-ivory">{best == null ? "—" : best}</dd>
        </div>
        <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
          <dt className="text-xs text-muted">Won</dt>
          <dd className="font-sans text-lg tabular-nums text-ivory">
            {k.wins}
            <span className="text-muted"> / {k.games}</span>
          </dd>
        </div>
      </dl>
      </div>
    </div>
  );
}

export function SolitaireHelp() {
  const setHelpOpen = useKlondike((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Build the four foundation piles up in suit from ace to king.</li>
          <li>On the tableau, stack cards down in alternating colors. Only a king may fill an empty column.</li>
          <li>Tap the stock to turn one or three cards, matching the house rule you chose.</li>
          <li>
            Once through means the leftover cards are not reshuffled. Unlimited lets you go around again for{" "}
            {RECYCLE_PENALTY} points each pass.
          </li>
          <li>Tap a card to send it up to an ace pile if it can go there, otherwise onto a tableau pile it can sit on. Tap an ace pile, then a tableau pile, to bring a card back down.</li>
          <li>When every tableau card is face up, tap Finish — it will turn the stock for you and fly the rest home.</li>
        </ol>
        <div className="mb-5">
          <CardArtCredit align="left" />
        </div>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function SolitairePause() {
  const resume = useKlondike((s) => s.resume);
  const deal = useKlondike((s) => s.deal);
  const backToMenu = useKlondike((s) => s.backToMenu);
  const setHelpOpen = useKlondike((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={deal}>New deal</GhostBtn>
        </div>
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="mt-2 inline-flex min-h-11 items-center px-3 text-sm text-muted-strong transition-colors duration-150 hover:text-ivory"
        >
          How to play
        </button>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function SolitaireWin() {
  const elapsed = useKlondike((s) => s.elapsed);
  const score = useKlondike((s) => s.state?.score ?? 0);
  const deal = useKlondike((s) => s.deal);
  const backToMenu = useKlondike((s) => s.backToMenu);
  const k = useGame((s) => s.records.klondike);
  const best = k.best[modeKey(k.draw, k.recycle)];
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">Clear</p>
        <h2 className="font-display text-3xl text-ivory">You won</h2>
        <p className="mt-2 font-sans text-muted-strong tabular-nums">
          {formatTime(elapsed)}
          <span className="mx-2 text-ivory/25">·</span>
          {score} points
        </p>
        {best != null ? <p className="mt-1 text-xs text-muted">Best this rule: {best}</p> : null}
        <PrimaryBtn onClick={deal}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
