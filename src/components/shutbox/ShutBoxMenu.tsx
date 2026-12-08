import { type ReactNode } from "react";
import { useShutBox } from "@/game/shutbox-store";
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

export function BoxPreview({ n = [1, 2, 3] }: { n?: number[] }) {
  return (
    <div className="flex gap-1.5" aria-hidden>
      {n.map((v) => (
        <div key={v} className="box-lid box-lid-sm">
          {v}
        </div>
      ))}
    </div>
  );
}

export function ShutBoxMenu() {
  const deal = useShutBox((s) => s.deal);
  const setHelpOpen = useShutBox((s) => s.setHelpOpen);
  const setStatsOpen = useShutBox((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.shutbox);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Shut the Box</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Dice and lids</p>
        <div className="mt-4 mb-3">
          <BoxPreview n={[7, 8, 9]} />
        </div>
        <div className="flex w-full gap-2">
          <button
            type="button"
            onClick={() => deal(9)}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-md bg-ivory px-3 font-medium text-ink transition-opacity duration-150 hover:opacity-90"
          >
            Deal 9
          </button>
          <button
            type="button"
            onClick={() => deal(12)}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-md bg-ivory px-3 font-medium text-ink transition-opacity duration-150 hover:opacity-90"
          >
            Deal 12
          </button>
        </div>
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
          {rec.wins} shut · {rec.games} played
          {rec.best != null ? ` · best left ${rec.best}` : ""}
        </p>
      </div>
    </div>
  );
}

export function ShutBoxHelp() {
  const setHelpOpen = useShutBox((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Roll the dice, then tap open lids that add up to that total. They shut.</li>
          <li>You can shut one lid or several — 8, or 3 and 5, or 1, 2, and 5, and so on.</li>
          <li>Nine lids: once 7, 8, and 9 are shut, you roll a single die.</li>
          <li>Twelve lids: two dice on every roll, even after the high numbers are gone.</li>
          <li>If you can’t make the number, the leftover lids are your score. Lower is better. Shut them all to win.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function ShutBoxStats() {
  const rec = useGame((s) => s.records.shutbox);
  const setStatsOpen = useShutBox((s) => s.setStatsOpen);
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
            <dt className="text-muted">Shut</dt>
            <dd className="font-display text-2xl text-ivory">{rec.wins}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Best left</dt>
            <dd className="font-display text-2xl text-ivory">{rec.best == null ? "—" : rec.best}</dd>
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

export function ShutBoxPause() {
  const resume = useShutBox((s) => s.resume);
  const deal = useShutBox((s) => s.deal);
  const backToMenu = useShutBox((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>Deal a new box</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function ShutBoxOver() {
  const phase = useShutBox((s) => s.phase);
  const open = useShutBox((s) => s.open);
  const deal = useShutBox((s) => s.deal);
  const backToMenu = useShutBox((s) => s.backToMenu);
  const left = open.reduce((s, on, n) => s + (on ? n : 0), 0);
  const win = phase === "won";
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">{win ? "You shut the box" : "No more moves"}</h2>
        <p className="mt-2 font-sans text-sm tabular-nums text-muted-strong">{win ? "Every lid is down." : `Left on the box: ${left}`}</p>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={() => deal()}>Deal another</PrimaryBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
