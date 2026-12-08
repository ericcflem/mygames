import { type ReactNode } from "react";
import { BRIDGES_LEVELS, BRIDGES_ORDER, type BridgesDiff } from "@/game/bridges";
import { useBridges } from "@/game/bridges-store";
import { formatTime } from "@/game/persist";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { BridgesPreview } from "./BridgesBoard";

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

export function BridgesMenu() {
  const deal = useBridges((s) => s.deal);
  const continueRun = useBridges((s) => s.continueRun);
  const diff = useBridges((s) => s.diff);
  const setDiff = useBridges((s) => s.setDiff);
  const setHelpOpen = useBridges((s) => s.setHelpOpen);
  const rec = useGame((s) => s.records.bridges);
  const saved = rec.continue;
  const best = rec.best[diff];

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Bridges</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Connect the islands</p>
        <div className="mt-4 mb-3">
          <BridgesPreview />
        </div>
        <div className="mb-1 flex w-full gap-2" role="radiogroup" aria-label="Difficulty">
          {BRIDGES_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={diff === id}
              onClick={() => setDiff(id as BridgesDiff)}
              className={cn(
                "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                diff === id ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {BRIDGES_LEVELS[id].label}
            </button>
          ))}
        </div>
        <PrimaryBtn onClick={() => deal(diff)}>Deal a table</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue {BRIDGES_LEVELS[saved.diff].label} · {formatTime(saved.elapsed)}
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
            <dt className="text-xs text-muted">Best {BRIDGES_LEVELS[diff].label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{best == null ? "—" : formatTime(best)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function BridgesHelp() {
  const setHelpOpen = useBridges((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Hashi: join numbered islands with straight bridges. Each island’s number is how many bridges touch it.</li>
          <li>Tap two islands in the same row or column, or drag from one to the other. Tap again to add a second plank, then once more to take them down.</li>
          <li>Bridges cannot cross, and every island must end up in one connected group.</li>
          <li>A filled island has the right count. Hint adds a correct plank, or takes down a wrong one.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function BridgesPause() {
  const resume = useBridges((s) => s.resume);
  const deal = useBridges((s) => s.deal);
  const backToMenu = useBridges((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New table</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function BridgesOver() {
  const deal = useBridges((s) => s.deal);
  const backToMenu = useBridges((s) => s.backToMenu);
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
      <div className="look-sheet pointer-events-auto w-full max-w-[16.5rem] rounded-md p-4 shadow-tile ring-1 ring-ivory/10">
        <h2 className="text-center font-display text-xl text-ivory">All linked</h2>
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
