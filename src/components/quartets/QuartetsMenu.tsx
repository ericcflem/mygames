import { type ReactNode } from "react";
import { PUZZLE_COUNT } from "@/game/quartets";
import { useQuartets } from "@/game/quartets-store";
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

export function QuartetsPreview({ compact }: { compact?: boolean } = {}) {
  const n = compact ? 72 : 112;
  const rows = ["#f5d76e", "#8fbf5a", "#6e9ad8", "#b57bc4"];
  return (
    <svg width={n} height={n} viewBox="0 0 100 100" aria-hidden>
      {rows.map((fill, i) => (
        <rect key={fill} x="10" y={10 + i * 21} width="80" height="17" rx="4" fill={fill} />
      ))}
    </svg>
  );
}

export function QuartetsMenu() {
  const deal = useQuartets((s) => s.deal);
  const resetProgress = useQuartets((s) => s.resetProgress);
  const setHelpOpen = useQuartets((s) => s.setHelpOpen);
  const setStatsOpen = useQuartets((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.quartets);
  const left = Math.max(0, PUZZLE_COUNT - rec.solvedIds.length);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ivory">Quartets</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Four groups of four</p>
        <div className="mt-4 mb-2">
          <QuartetsPreview />
        </div>
        <p className="text-xs text-muted">
          {left} of {PUZZLE_COUNT} still unseen
        </p>
        <PrimaryBtn onClick={() => deal()}>Play</PrimaryBtn>
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="mt-1 inline-flex min-h-11 items-center px-3 text-sm text-muted-strong hover:text-ivory"
        >
          How to play
        </button>
        <button
          type="button"
          onClick={() => setStatsOpen(true)}
          className="inline-flex min-h-11 items-center px-3 text-sm text-muted-strong hover:text-ivory"
        >
          Statistics
        </button>
        {rec.solvedIds.length > 0 ? (
          <button
            type="button"
            onClick={resetProgress}
            className="inline-flex min-h-11 items-center px-3 text-sm text-muted-strong hover:text-ivory"
          >
            Reset progress
          </button>
        ) : null}
        <p className="mt-3 text-xs text-muted">
          {rec.wins} won · {rec.games} played
        </p>
      </div>
    </div>
  );
}

export function QuartetsHelp() {
  const setHelpOpen = useQuartets((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Sixteen words hide four groups of four. Each group shares something — a category, a phrase, or a bit of wordplay.</li>
          <li>Tap four tiles and Submit. A word can look like it belongs in more than one group; only one grouping is correct.</li>
          <li>Four misses and the board is revealed. Shuffle and Deselect are free.</li>
          <li>Solved groups are colored easy to hard: yellow, green, blue, purple.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function QuartetsStats() {
  const rec = useGame((s) => s.records.quartets);
  const setStatsOpen = useQuartets((s) => s.setStatsOpen);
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
            <dt className="text-muted">Solved</dt>
            <dd className="font-display text-2xl text-ivory">
              {rec.solvedIds.length}/{PUZZLE_COUNT}
            </dd>
          </div>
        </dl>
        <GhostBtn onClick={() => setStatsOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function QuartetsPause() {
  const resume = useQuartets((s) => s.resume);
  const deal = useQuartets((s) => s.deal);
  const backToMenu = useQuartets((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>New puzzle</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function QuartetsOver({ won }: { won: boolean }) {
  const deal = useQuartets((s) => s.deal);
  const backToMenu = useQuartets((s) => s.backToMenu);
  return (
    <div className="qt-over mt-2 rounded-lg bg-felt-deep/90 px-5 py-5 ring-1 ring-ivory/15">
      <h2 className="font-display text-2xl text-ivory">{won ? "All four" : "Next time"}</h2>
      <p className="mt-2 font-sans text-sm text-muted-strong">
        {won ? "Every group is on the table." : "Four misses. The groups are shown above."}
      </p>
      <div className="mt-4 flex w-full flex-col gap-2">
        <PrimaryBtn onClick={() => deal()}>Next puzzle</PrimaryBtn>
        <GhostBtn onClick={backToMenu}>Home</GhostBtn>
      </div>
    </div>
  );
}
