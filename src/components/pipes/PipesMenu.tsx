import { type ReactNode } from "react";
import { PIPES_LEVELS, PIPES_ORDER, type PipesDiff } from "@/game/pipes";
import { usePipes } from "@/game/pipes-store";
import { formatTime } from "@/game/persist";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { PipesPreview } from "./PipesBoard";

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

export function PipesMenu() {
  const deal = usePipes((s) => s.deal);
  const continueRun = usePipes((s) => s.continueRun);
  const diff = usePipes((s) => s.diff);
  const setDiff = usePipes((s) => s.setDiff);
  const setHelpOpen = usePipes((s) => s.setHelpOpen);
  const rec = useGame((s) => s.records.pipes);
  const saved = rec.continue;
  const best = rec.best[diff];

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Pipes</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Turn until they connect</p>
        <div className="mt-4 mb-3">
          <PipesPreview />
        </div>
        <div className="mb-1 flex w-full gap-2" role="radiogroup" aria-label="Difficulty">
          {PIPES_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={diff === id}
              onClick={() => setDiff(id as PipesDiff)}
              className={cn(
                "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                diff === id ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {PIPES_LEVELS[id].label}
            </button>
          ))}
        </div>
        <PrimaryBtn onClick={() => deal(diff)}>Deal a grid</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue {PIPES_LEVELS[saved.diff].label} · {formatTime(saved.elapsed)}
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
            <dt className="text-xs text-muted">Best {PIPES_LEVELS[diff].label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{best == null ? "—" : formatTime(best)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function PipesHelp() {
  const setHelpOpen = usePipes((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Every square is a pipe. Tap it to turn 90 degrees.</li>
          <li>Join every pipe into one network. No open ends, and no loops — it should be one connected system.</li>
          <li>A segment lights when it meets a neighbor. Ends are the little nodes.</li>
          <li>Hint turns one pipe to its correct facing. Undo takes back a tap.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function PipesPause() {
  const resume = usePipes((s) => s.resume);
  const deal = usePipes((s) => s.deal);
  const backToMenu = usePipes((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New grid</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function PipesOver() {
  const deal = usePipes((s) => s.deal);
  const backToMenu = usePipes((s) => s.backToMenu);
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
      <div className="look-sheet pointer-events-auto w-full max-w-[16.5rem] rounded-md p-4 shadow-tile ring-1 ring-ivory/10">
        <h2 className="text-center font-display text-xl text-ivory">All connected</h2>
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
