import { type ReactNode } from "react";
import { DIFFS, DIFF_LABEL, demoBoard } from "@/game/arrows";
import { useArrows } from "@/game/arrows-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { ArrowPaths } from "./ArrowsBoard";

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

export function ArrowsMenu() {
  const deal = useArrows((s) => s.deal);
  const setDiff = useArrows((s) => s.setDiff);
  const setHelpOpen = useArrows((s) => s.setHelpOpen);
  const setStatsOpen = useArrows((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.arrows);
  const demo = demoBoard();

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Arrows</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Clear the grid</p>
        <div className="mt-4 mb-3" aria-hidden>
          <ArrowPaths pieces={demo.pieces} rows={demo.rows} cols={demo.cols} cell={16} />
        </div>
        <div className="mb-3 flex w-full gap-2" role="radiogroup" aria-label="Difficulty">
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
        <PrimaryBtn onClick={() => deal()}>Deal a grid</PrimaryBtn>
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
      </div>
    </div>
  );
}

export function ArrowsHelp() {
  const setHelpOpen = useArrows((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Each line is one arrow. Tap it and it slides off in the direction of the tip, as long as that lane is empty.</li>
          <li>If something sits in front of the tip, the arrow runs into it, bounces back, and turns red. Three bumps and the round is over.</li>
          <li>A red arrow leaves on its own as soon as the lane to the edge is clear.</li>
          <li>Clear every line to win. Hint shows one that can leave. Undo takes back a tap or a bump.</li>
        </ol>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function ArrowsStats() {
  const rec = useGame((s) => s.records.arrows);
  const setStatsOpen = useArrows((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 grid w-full grid-cols-2 gap-2">
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Cleared</dt>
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

export function ArrowsPause() {
  const resume = useArrows((s) => s.resume);
  const deal = useArrows((s) => s.deal);
  const backToMenu = useArrows((s) => s.backToMenu);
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

export function ArrowsOver({ won }: { won: boolean }) {
  const deal = useArrows((s) => s.deal);
  const backToMenu = useArrows((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{won ? "Clear" : "Bumped out"}</p>
        <h2 className="font-display text-3xl text-ivory">{won ? "All gone" : "Three bumps"}</h2>
        <PrimaryBtn onClick={() => deal()}>Deal a grid</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
