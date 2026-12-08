import { type ReactNode } from "react";
import { formatTime } from "@/game/persist";
import { SORT_LEVELS, SORT_ORDER, type SortDiff } from "@/game/sort";
import { useSort } from "@/game/sort-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { SortPreview } from "./SortBoard";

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

export function SortMenu() {
  const deal = useSort((s) => s.deal);
  const continueRun = useSort((s) => s.continueRun);
  const diff = useSort((s) => s.diff);
  const setDiff = useSort((s) => s.setDiff);
  const setHelpOpen = useSort((s) => s.setHelpOpen);
  const rec = useGame((s) => s.records.sort);
  const saved = rec.continue;
  const best = rec.best[diff];

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Water Sort</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Pour until they match</p>
        <div className="mt-4 mb-3">
          <SortPreview />
        </div>
        <div className="mb-1 flex w-full gap-2" role="radiogroup" aria-label="Difficulty">
          {SORT_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={diff === id}
              onClick={() => setDiff(id as SortDiff)}
              className={cn(
                "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                diff === id ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {SORT_LEVELS[id].label}
            </button>
          ))}
        </div>
        <p className="mb-1 text-xs text-muted">{best != null ? `Best ${formatTime(best)}` : "No best time yet"}</p>
        <PrimaryBtn onClick={() => deal(diff)}>Deal tubes</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue {SORT_LEVELS[saved.diff].label} · {formatTime(saved.elapsed)}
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
      </div>
    </div>
  );
}

export function SortHelp() {
  const setHelpOpen = useSort((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Tap a tube, then tap another to pour. You can only pour onto the same color, or into an empty tube.</li>
          <li>The whole top run of a color pours, until the other tube is full.</li>
          <li>A tube is done when it holds four of the same color. Empty tubes are fine.</li>
          <li>Undo takes back a pour. Hint lifts a tube that can pour, and outlines where it can go.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function SortPause() {
  const resume = useSort((s) => s.resume);
  const deal = useSort((s) => s.deal);
  const backToMenu = useSort((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New tubes</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function SortOver() {
  const elapsed = useSort((s) => s.elapsed);
  const moves = useSort((s) => s.moves);
  const deal = useSort((s) => s.deal);
  const backToMenu = useSort((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">Sorted</p>
        <h2 className="font-display text-3xl text-ivory">{formatTime(elapsed)}</h2>
        <p className="mt-1 text-sm text-muted-strong">{moves} pours</p>
        <PrimaryBtn onClick={() => deal()}>Deal again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
