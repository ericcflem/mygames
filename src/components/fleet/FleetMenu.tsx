import { type ReactNode } from "react";
import { DIFFS, DIFF_LABEL } from "@/game/fleet";
import { useFleet } from "@/game/fleet-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { FleetPreview } from "./FleetBoard";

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

export function FleetMenu() {
  const deal = useFleet((s) => s.deal);
  const setDiff = useFleet((s) => s.setDiff);
  const setHelpOpen = useFleet((s) => s.setHelpOpen);
  const setStatsOpen = useFleet((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.fleet);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Sea Battle</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Find the fleet</p>
        <div className="mt-4 mb-3">
          <FleetPreview />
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
        <PrimaryBtn onClick={deal}>Place your fleet</PrimaryBtn>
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

export function FleetHelp() {
  const setHelpOpen = useFleet((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Place five ships on your 10×10 grid. They may sit edge to edge, but not on top of each other. Scatter will lay them out for you.</li>
          <li>Take turns firing at a square. A miss is a white peg. A hit is red. When every square of a ship is hit, it sinks and you’ll hear which one.</li>
          <li>First to sink the other fleet wins. You fire first.</li>
          <li>Easy hunts almost at random. Normal follows a hit along the ship. Sharp uses a checkerboard hunt, then finishes ships cleanly — still beatable.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function FleetStats() {
  const rec = useGame((s) => s.records.fleet);
  const setStatsOpen = useFleet((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 mb-6 grid w-full grid-cols-2 gap-3 text-center text-sm">
          {(
            [
              ["Played", rec.games],
              ["Wins", rec.wins],
              ["Streak", rec.streak],
              ["Best streak", rec.bestStreak],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="rounded-md bg-ivory/8 px-3 py-3">
              <dt className="text-muted">{label}</dt>
              <dd className="font-display text-2xl text-ivory">{value}</dd>
            </div>
          ))}
        </dl>
        <GhostBtn onClick={() => setStatsOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function FleetPause() {
  const resume = useFleet((s) => s.resume);
  const deal = useFleet((s) => s.deal);
  const backToMenu = useFleet((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={deal}>New game</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function FleetOver() {
  const phase = useFleet((s) => s.phase);
  const deal = useFleet((s) => s.deal);
  const backToMenu = useFleet((s) => s.backToMenu);
  const win = phase === "won";
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{win ? "Victory" : "Fleet lost"}</p>
        <h2 className="font-display text-3xl text-ivory">{win ? "You sank them" : "They sank you"}</h2>
        <PrimaryBtn onClick={deal}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
