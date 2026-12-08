import { type ReactNode } from "react";
import { DIFFS, DIFF_LABEL, MAX_WRONG } from "@/game/crosssums";
import { useCrossSums } from "@/game/crosssums-store";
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

export function CrossPreview({ compact }: { compact?: boolean }) {
  const cells = [3, 8, 1, 5, 2, 9, 4, 6, 7];
  const mark = ["lock", "idle", "erase", "idle", "lock", "idle", "erase", "idle", "lock"];
  return (
    <div className={cn("cross-preview", compact && "cross-preview-sm")} aria-hidden>
      {cells.map((n, i) => (
        <div key={i} className="cross-preview-cell" data-mark={mark[i]}>
          {n}
        </div>
      ))}
    </div>
  );
}

export function CrossSumsMenu() {
  const deal = useCrossSums((s) => s.deal);
  const setDiff = useCrossSums((s) => s.setDiff);
  const setHelpOpen = useCrossSums((s) => s.setHelpOpen);
  const setStatsOpen = useCrossSums((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.crosssums);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Sum-It</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Row and column totals</p>
        <div className="mt-4 mb-3">
          <CrossPreview />
        </div>
        <div className="mb-1 flex w-full gap-2" role="radiogroup" aria-label="Difficulty">
          {DIFFS.map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={rec.diff === d}
              onClick={() => setDiff(d)}
              className={cn(
                "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                rec.diff === d ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {DIFF_LABEL[d]}
            </button>
          ))}
        </div>
        <PrimaryBtn onClick={() => deal()}>Deal a puzzle</PrimaryBtn>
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

export function CrossSumsHelp() {
  const setHelpOpen = useCrossSums((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Each row and each column has a total on its edge.</li>
          <li>
            <strong className="text-ivory">Erase</strong> numbers that do not belong.{" "}
            <strong className="text-ivory">Lock</strong> numbers that should stay, so they add up to those totals.
          </li>
          <li>Locking an extra, or erasing a keeper, is a miss. {MAX_WRONG} misses and the puzzle is over.</li>
          <li>When every keeper is locked and every extra is gone, you win.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function CrossSumsStats() {
  const rec = useGame((s) => s.records.crosssums);
  const setStatsOpen = useCrossSums((s) => s.setStatsOpen);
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

export function CrossSumsPause() {
  const resume = useCrossSums((s) => s.resume);
  const deal = useCrossSums((s) => s.deal);
  const backToMenu = useCrossSums((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>Deal a new puzzle</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function CrossSumsOver({ won }: { won: boolean }) {
  const deal = useCrossSums((s) => s.deal);
  const backToMenu = useCrossSums((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">{won ? "All totals match" : "Out of misses"}</h2>
        <p className="mt-2 text-sm text-muted-strong">
          {won ? "Every remaining number is a keeper." : "Three misses — the keepers are the circled numbers."}
        </p>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={() => deal()}>Deal another</PrimaryBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
