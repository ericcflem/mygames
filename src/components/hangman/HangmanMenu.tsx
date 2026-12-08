import { type ReactNode } from "react";
import { MAX_WRONG } from "@/game/hangman";
import { useHangman } from "@/game/hangman-store";
import { useGame } from "@/game/store";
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

export function HangmanMenu() {
  const deal = useHangman((s) => s.deal);
  const setHelpOpen = useHangman((s) => s.setHelpOpen);
  const setStatsOpen = useHangman((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.hangman);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Hangman</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Guess the word</p>
        <div className="mt-4 mb-3" aria-hidden>
          <Gallows wrong={3} compact />
        </div>
        <PrimaryBtn onClick={deal}>Deal a word</PrimaryBtn>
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
          {rec.wins} won · {rec.games} played
        </p>
      </div>
    </div>
  );
}

export function Gallows({ wrong, compact }: { wrong: number; compact?: boolean }) {
  const w = compact ? 120 : 180;
  const h = compact ? 140 : 210;
  const ink = "var(--color-ivory)";
  return (
    <svg width={w} height={h} viewBox="0 0 120 150" aria-hidden className="mx-auto">
      <line x1="10" y1="140" x2="90" y2="140" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <line x1="30" y1="140" x2="30" y2="12" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <line x1="30" y1="12" x2="78" y2="12" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <line x1="78" y1="12" x2="78" y2="28" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      {wrong >= 1 ? <circle cx="78" cy="42" r="12" fill="none" stroke={ink} strokeWidth="3" /> : null}
      {wrong >= 2 ? <line x1="78" y1="54" x2="78" y2="92" stroke={ink} strokeWidth="3" /> : null}
      {wrong >= 3 ? <line x1="78" y1="64" x2="62" y2="80" stroke={ink} strokeWidth="3" strokeLinecap="round" /> : null}
      {wrong >= 4 ? <line x1="78" y1="64" x2="94" y2="80" stroke={ink} strokeWidth="3" strokeLinecap="round" /> : null}
      {wrong >= 5 ? <line x1="78" y1="92" x2="64" y2="118" stroke={ink} strokeWidth="3" strokeLinecap="round" /> : null}
      {wrong >= 6 ? <line x1="78" y1="92" x2="92" y2="118" stroke={ink} strokeWidth="3" strokeLinecap="round" /> : null}
    </svg>
  );
}

export function HangmanHelp() {
  const setHelpOpen = useHangman((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>A hidden word. Guess letters from the keyboard.</li>
          <li>A right letter fills every place it belongs. A miss draws the next line on the gallows.</li>
          <li>{MAX_WRONG} misses and the round is over. Fill the word before that.</li>
        </ol>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function HangmanStats() {
  const rec = useGame((s) => s.records.hangman);
  const setStatsOpen = useHangman((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 grid w-full grid-cols-2 gap-2">
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Won</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.wins}</dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Played</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.games}</dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Streak</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.streak}</dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Best streak</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.bestStreak}</dd>
          </div>
        </dl>
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function HangmanPause() {
  const resume = useHangman((s) => s.resume);
  const deal = useHangman((s) => s.deal);
  const backToMenu = useHangman((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={deal}>New word</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function HangmanOver({ won }: { won: boolean }) {
  const word = useHangman((s) => s.word);
  const deal = useHangman((s) => s.deal);
  const backToMenu = useHangman((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{won ? "Saved" : "Out"}</p>
        <h2 className="font-display text-3xl text-ivory">{won ? "You got it" : "The word was"}</h2>
        <p className="mt-2 font-display text-2xl tracking-widest text-ivory uppercase">{word}</p>
        <PrimaryBtn onClick={deal}>Deal a word</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
