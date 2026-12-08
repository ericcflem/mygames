import { type ReactNode } from "react";
import { leftover } from "@/game/golf";
import { useGolf } from "@/game/golf-store";
import type { Card } from "@/game/klondike";
import { formatTime } from "@/game/persist";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { CardFace } from "../solitaire/PlayingCard";
import { AllGames } from "../shell/GameNav";

function Panel({ children }: { children: ReactNode }) {
  return <div className="flex w-full max-w-md flex-col items-center px-5 py-6">{children}</div>;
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

function CardArtCredit() {
  const link =
    "underline decoration-ivory/20 underline-offset-2 transition-colors duration-150 hover:text-ivory hover:decoration-ivory/50";
  return (
    <p className="text-left text-xs leading-relaxed text-muted">
      Vectorized Playing Cards 3.2
      <br />
      <a href="https://totalnonsense.com/open-source-vector-playing-cards/" target="_blank" rel="noreferrer" className={link}>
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

export function GolfMenu() {
  const deal = useGolf((s) => s.deal);
  const continueRun = useGolf((s) => s.continueRun);
  const setHelpOpen = useGolf((s) => s.setHelpOpen);
  const setWrap = useGolf((s) => s.setWrap);
  const rec = useGame((s) => s.records.golf);
  const saved = rec.continue;
  const best = rec.wrap ? rec.bestLeft.wrap : rec.bestLeft.plain;

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Golf</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Solitaire</p>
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
        <div className="mb-3 flex w-full gap-2" role="radiogroup" aria-label="Ace and king wrap">
          {(
            [
              [true, "Aces wrap"],
              [false, "No wrap"],
            ] as const
          ).map(([on, label]) => (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={rec.wrap === on}
              onClick={() => setWrap(on)}
              className={cn(
                "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                rec.wrap === on ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <PrimaryBtn onClick={deal}>Deal cards</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue · {leftover(saved.state)} left · {formatTime(saved.elapsed)}
            </GhostBtn>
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
            <dt className="text-xs text-muted">Cleared</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">
              {rec.wins}
              <span className="text-muted"> / {rec.games}</span>
            </dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Best left</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{best == null ? "—" : best}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function GolfHelp() {
  const setHelpOpen = useGolf((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Seven columns of five cards, all face up. The card in the hole is the one you play to.</li>
          <li>Tap a column’s top card if it is one rank higher or one rank lower than the hole. Suit does not matter.</li>
          <li>Aces wrap lets a king play on an ace and an ace on a king. No wrap treats those as blockers.</li>
          <li>If you cannot play, tap the stock to turn a new hole card. The stock is once through.</li>
          <li>Clear every column to win. Fewer cards left is a better round.</li>
        </ol>
        <div className="mb-5">
          <CardArtCredit />
        </div>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function GolfPause() {
  const resume = useGolf((s) => s.resume);
  const deal = useGolf((s) => s.deal);
  const backToMenu = useGolf((s) => s.backToMenu);
  const setHelpOpen = useGolf((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={deal}>Deal cards</GhostBtn>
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

export function GolfOver({ won }: { won: boolean }) {
  const left = useGolf((s) => (s.state ? leftover(s.state) : 0));
  const deal = useGolf((s) => s.deal);
  const backToMenu = useGolf((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{won ? "Clear" : "Round over"}</p>
        <h2 className="font-display text-3xl text-ivory">{won ? "You cleared the course" : "End of the round"}</h2>
        <p className="mt-2 font-sans text-lg tabular-nums text-ivory">{won ? "0 left" : `${left} left`}</p>
        <PrimaryBtn onClick={deal}>Deal cards</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
