import { type ReactNode } from "react";
import { CHAIN_COUNT } from "@/game/wordchain-data";
import { useWordchain } from "@/game/wordchain-store";
import { useGame } from "@/game/store";
import { AllGames } from "../shell/GameNav";

function Panel({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <div
      className={
        wide
          ? "w-full max-w-sm rounded-lg bg-felt-deep px-5 py-6 ring-1 ring-ivory/15"
          : "w-full max-w-xs rounded-lg bg-felt-deep px-5 py-5 ring-1 ring-ivory/15"
      }
    >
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

export function WordchainPreview({ compact }: { compact?: boolean } = {}) {
  const words = compact ? ["WAGON", "WHEEL", "HOUSE"] : ["WAGON", "WHEEL", "HOUSE", "PARTY"];
  return (
    <div className="wc-preview" aria-hidden>
      {words.map((w, i) => (
        <span key={w} className="wc-preview-word">
          {i > 0 ? <span className="wc-preview-link" /> : null}
          {w}
        </span>
      ))}
    </div>
  );
}

export function WordchainMenu() {
  const deal = useWordchain((s) => s.deal);
  const setHelpOpen = useWordchain((s) => s.setHelpOpen);
  const setStatsOpen = useWordchain((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.wordchain);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Word Chain</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Compound phrases</p>
        <div className="mt-4 mb-3">
          <WordchainPreview />
        </div>
        <PrimaryBtn onClick={() => deal()}>Play</PrimaryBtn>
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
        <p className="mt-3 text-xs text-muted">
          {rec.wins} won · {rec.solvedIds.length} of {CHAIN_COUNT}
        </p>
      </div>
    </div>
  );
}

export function WordchainHelp() {
  const setHelpOpen = useWordchain((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel wide>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>You are given the first word. The next word starts with the letter shown and makes a compound or common phrase with the one before it.</li>
          <li>Type the missing letters. Wagon + W is wheel — wagon wheel. Then house, because wheelhouse.</li>
          <li>Seven words make a chain. Three misses on a step fills it in and moves on. Skip does the same.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function WordchainStats() {
  const rec = useGame((s) => s.records.wordchain);
  const setStatsOpen = useWordchain((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel wide>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 mb-6 grid w-full grid-cols-2 gap-3 text-center text-sm">
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-xs text-muted">Won</dt>
            <dd className="font-display text-2xl tabular-nums text-ivory">{rec.wins}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-xs text-muted">Played</dt>
            <dd className="font-display text-2xl tabular-nums text-ivory">{rec.games}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-xs text-muted">Streak</dt>
            <dd className="font-display text-2xl tabular-nums text-ivory">{rec.streak}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-xs text-muted">Perfect</dt>
            <dd className="font-display text-2xl tabular-nums text-ivory">{rec.perfect}</dd>
          </div>
        </dl>
        <p className="mb-4 text-xs text-muted">
          {rec.solvedIds.length} of {CHAIN_COUNT} chains finished
        </p>
        <GhostBtn onClick={() => setStatsOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function WordchainPause() {
  const resume = useWordchain((s) => s.resume);
  const deal = useWordchain((s) => s.deal);
  const backToMenu = useWordchain((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={deal}>New chain</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function WordchainOver() {
  const puzzle = useWordchain((s) => s.puzzle);
  const revealed = useWordchain((s) => s.revealed);
  const deal = useWordchain((s) => s.deal);
  const backToMenu = useWordchain((s) => s.backToMenu);
  const words = puzzle?.words ?? [];
  const skipped = revealed.slice(1).filter(Boolean).length;
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{skipped ? "Chain complete" : "Perfect"}</p>
        <h2 className="font-display text-3xl text-ivory">{skipped ? "All seven" : "No misses"}</h2>
        <ol className="wc-over-list mt-4 mb-5 w-full text-left text-sm text-muted-strong">
          {words.slice(0, -1).map((w, i) => (
            <li key={`${w}-${i}`} className={revealed[i + 1] ? "is-skip" : undefined}>
              <span>{w}</span>
              <span> {words[i + 1]}</span>
            </li>
          ))}
        </ol>
        <PrimaryBtn onClick={deal}>Another chain</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
