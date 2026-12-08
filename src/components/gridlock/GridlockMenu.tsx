import { type ReactNode } from "react";
import { LOCK_DIFFS, LOCK_LABEL, type LockDiff } from "@/game/gridlock";
import { useGridlock } from "@/game/gridlock-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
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

export function GridlockPreview({ compact }: { compact?: boolean } = {}) {
  const w = compact ? 72 : 120;
  return (
    <svg width={w} height={w} viewBox="0 0 6 6" aria-hidden className="lock-preview">
      <rect x="0" y="0" width="6" height="6" rx="0.35" className="lock-preview-lot" />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <line x1={0} y1={i} x2={6} y2={i} className="lock-preview-line" />
          <line x1={i} y1={0} x2={i} y2={6} className="lock-preview-line" />
        </g>
      ))}
      <rect x="4.85" y="2.08" width="1.15" height="0.84" className="lock-preview-gap" />
      <rect x="0.12" y="2.12" width="1.76" height="0.76" rx="0.18" className="lock-preview-hero" />
      <rect x="3.12" y="0.12" width="0.76" height="1.76" rx="0.18" className="lock-preview-car" data-tone="1" />
      <rect x="4.12" y="1.12" width="0.76" height="2.76" rx="0.18" className="lock-preview-car" data-tone="2" />
      <rect x="0.12" y="4.12" width="2.76" height="0.76" rx="0.18" className="lock-preview-car" data-tone="3" />
      <rect x="3.12" y="4.12" width="1.76" height="0.76" rx="0.18" className="lock-preview-car" data-tone="4" />
    </svg>
  );
}

export function GridlockMenu() {
  const diff = useGridlock((s) => s.diff);
  const setDiff = useGridlock((s) => s.setDiff);
  const deal = useGridlock((s) => s.deal);
  const setHelpOpen = useGridlock((s) => s.setHelpOpen);
  const setStatsOpen = useGridlock((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.gridlock);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Gridlock</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Escape the parking lot</p>
        <div className="mt-4 mb-3">
          <GridlockPreview />
        </div>
        <div className="mb-1 flex w-full gap-2" role="radiogroup" aria-label="Difficulty">
          {LOCK_DIFFS.map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={diff === d}
              onClick={() => setDiff(d as LockDiff)}
              className={cn(
                "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                diff === d ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {LOCK_LABEL[d]}
            </button>
          ))}
        </div>
        <PrimaryBtn onClick={() => deal()}>Deal a lot</PrimaryBtn>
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

export function GridlockHelp() {
  const setHelpOpen = useGridlock((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Slide cars along their lanes — they can’t turn, and they can’t hop over each other.</li>
          <li>Get the orange car out the gap on the right. That’s the only one that needs to leave.</li>
          <li>A move is sliding one car any distance. Par is the shortest way out; hint flashes a car worth moving.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function GridlockStats() {
  const rec = useGame((s) => s.records.gridlock);
  const setStatsOpen = useGridlock((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 mb-6 grid w-full grid-cols-2 gap-3 text-center text-sm">
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Played</dt>
            <dd className="font-display text-2xl text-ivory">{rec.games}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Won</dt>
            <dd className="font-display text-2xl text-ivory">{rec.wins}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Streak</dt>
            <dd className="font-display text-2xl text-ivory">{rec.streak}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Best streak</dt>
            <dd className="font-display text-2xl text-ivory">{rec.bestStreak}</dd>
          </div>
        </dl>
        <GhostBtn onClick={() => setStatsOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function GridlockPause() {
  const resume = useGridlock((s) => s.resume);
  const deal = useGridlock((s) => s.deal);
  const backToMenu = useGridlock((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>Deal a new lot</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function GridlockOver() {
  const moves = useGridlock((s) => s.moves);
  const puzzle = useGridlock((s) => s.puzzle);
  const deal = useGridlock((s) => s.deal);
  const backToMenu = useGridlock((s) => s.backToMenu);
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
      <div className="look-sheet pointer-events-auto w-full max-w-[16.5rem] rounded-md p-4 shadow-tile ring-1 ring-ivory/10">
        <h2 className="text-center font-display text-xl text-ivory">Out of the lot</h2>
        <p className="mt-1 text-center text-sm text-muted tabular-nums">
          {moves} move{moves === 1 ? "" : "s"}
          {puzzle ? ` · par ${puzzle.par}` : ""}
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => deal()}
            className="inline-flex h-11 w-full items-center justify-center rounded-md bg-ivory px-5 font-medium text-ink transition-opacity duration-150 hover:opacity-90"
          >
            Deal another
          </button>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </div>
    </div>
  );
}
