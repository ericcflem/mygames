import { type ReactNode } from "react";
import { useDrop } from "@/game/drop-store";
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

export function DropPreview({ compact }: { compact?: boolean } = {}) {
  const size = compact ? "2.15rem" : "2.7rem";
  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      {[2, 4, 8].map((v) => (
        <span key={v} className="drop-tile" data-v={v} style={{ width: size, height: size, fontSize: compact ? "0.85rem" : "1.05rem" }}>
          {v}
        </span>
      ))}
    </div>
  );
}

export function DropMenu() {
  const deal = useDrop((s) => s.deal);
  const setHelpOpen = useDrop((s) => s.setHelpOpen);
  const setStatsOpen = useDrop((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.drop);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">2048</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Drop and merge</p>
        <div className="mt-4 mb-3">
          <DropPreview />
        </div>
        <PrimaryBtn onClick={deal}>Deal a well</PrimaryBtn>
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
          {rec.games} played · best {rec.best ?? "—"}
        </p>
      </div>
    </div>
  );
}

export function DropHelp() {
  const setHelpOpen = useDrop((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>A number waits at the top. Tap a column (or use the arrows and Enter) to drop it in.</li>
          <li>Matching neighbors merge into the next number — 2+2 becomes 4, and that 4 can eat another 4.</li>
          <li>Three of a kind in a line or an L jump one extra step: three 8s become 32, sitting on the tile you just dropped.</li>
          <li>Only the incoming tile moves. The well stays put until a merge leaves a hole, then everything falls.</li>
          <li>Reach 2048 if you can, then keep going. The well is full when a number has nowhere to land.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function DropStats() {
  const rec = useGame((s) => s.records.drop);
  const setStatsOpen = useDrop((s) => s.setStatsOpen);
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
            <dt className="text-muted">Best score</dt>
            <dd className="font-display text-2xl text-ivory">{rec.best ?? "—"}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Best tile</dt>
            <dd className="font-display text-2xl text-ivory">{rec.bestTile || "—"}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">2048s</dt>
            <dd className="font-display text-2xl text-ivory">{rec.reached}</dd>
          </div>
        </dl>
        <GhostBtn onClick={() => setStatsOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function DropPause() {
  const resume = useDrop((s) => s.resume);
  const deal = useDrop((s) => s.deal);
  const backToMenu = useDrop((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>Deal a new well</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function DropOver() {
  const score = useDrop((s) => s.score);
  const bestTile = useDrop((s) => s.bestTile);
  const deal = useDrop((s) => s.deal);
  const backToMenu = useDrop((s) => s.backToMenu);
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
      <div className="look-sheet pointer-events-auto w-full max-w-[16.5rem] rounded-md p-4 shadow-tile ring-1 ring-ivory/10">
        <h2 className="text-center font-display text-xl text-ivory">Well is full</h2>
        <p className="mt-1 text-center text-sm text-muted tabular-nums">
          {score} · {bestTile}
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
