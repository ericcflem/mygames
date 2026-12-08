import { type ReactNode } from "react";
import { START_BANK } from "@/game/blackjack";
import { useBlackjack } from "@/game/blackjack-store";
import { useGame } from "@/game/store";
import { AllGames } from "../shell/GameNav";
import { BlackjackPreview } from "./BlackjackBoard";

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

function BlackjackStats() {
  const rec = useGame((s) => s.records.blackjack);
  const pct = rec.games === 0 ? "—" : `${Math.round((100 * rec.wins) / rec.games)}%`;
  return (
    <dl className="mt-4 grid w-full grid-cols-2 gap-2 text-left">
      {(
        [
          ["Hands", rec.games],
          ["Won", pct],
          ["Blackjacks", rec.blackjacks],
          ["Best stack", rec.bestBank.toLocaleString()],
        ] as const
      ).map(([label, value]) => (
        <div key={label} className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="font-sans text-lg tabular-nums text-ivory">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BlackjackMenu() {
  const deal = useBlackjack((s) => s.deal);
  const continueRun = useBlackjack((s) => s.continueRun);
  const setHelpOpen = useBlackjack((s) => s.setHelpOpen);
  const setStatsOpen = useBlackjack((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.blackjack);
  const saved = rec.continue;
  const midHand = Boolean(saved && saved.phase !== "bet");

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Blackjack</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Beat the dealer</p>
        <div className="mt-4 mb-3">
          <BlackjackPreview />
        </div>
        <PrimaryBtn onClick={deal}>Deal a table</PrimaryBtn>
        {saved && (midHand || saved.bank >= 10) ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue · {saved.bank.toLocaleString()} chips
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
        <button
          type="button"
          onClick={() => setStatsOpen(true)}
          className="inline-flex min-h-11 items-center px-3 text-sm text-muted-strong transition-colors duration-150 hover:text-ivory"
        >
          Statistics
        </button>
        <dl className="mt-4 grid w-full grid-cols-2 gap-2 text-left">
          <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Stack</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.bank.toLocaleString()}</dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Won</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">
              {rec.wins}
              <span className="text-muted"> / {rec.games}</span>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function BlackjackHelp() {
  const setHelpOpen = useBlackjack((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Get closer to 21 than the dealer without going over. Ace is 1 or 11. Face cards are 10.</li>
          <li>Hit for another card, stand to keep your total, or double for one last card at twice the bet.</li>
          <li>A pair can be split once into two hands. Split aces get one card each.</li>
          <li>The dealer stands on 17, including a soft 17 (Ace and 6).</li>
          <li>Ace plus a 10-value on the first two cards is blackjack and pays 3 to 2. There is no insurance.</li>
          <li>On a computer: H hit, S stand, D double, P split, Enter to deal.</li>
        </ol>
        <div className="mb-5">
          <CardArtCredit />
        </div>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function BlackjackStatsOverlay() {
  const setStatsOpen = useBlackjack((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <BlackjackStats />
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function BlackjackPause() {
  const resume = useBlackjack((s) => s.resume);
  const deal = useBlackjack((s) => s.deal);
  const backToMenu = useBlackjack((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={deal}>New table</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function BlackjackBroke() {
  const deal = useBlackjack((s) => s.deal);
  const backToMenu = useBlackjack((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">Table closed</p>
        <h2 className="font-display text-3xl text-ivory">Out of chips</h2>
        <p className="mt-2 font-sans text-sm text-muted-strong">A new table starts at {START_BANK.toLocaleString()}.</p>
        <BlackjackStats />
        <PrimaryBtn onClick={deal}>Deal a new table</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
