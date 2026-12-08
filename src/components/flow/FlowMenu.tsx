import { type ReactNode } from "react";
import { FLOW_COLORS, FLOW_SIZES, FLOW_LABEL, type FlowSize } from "@/game/flow";
import { useFlow } from "@/game/flow-store";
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

export function FlowPreview({ compact }: { compact?: boolean }) {
  const w = compact ? 72 : 120;
  const C = FLOW_COLORS;
  return (
    <svg width={w} height={w} viewBox="0 0 4 4" aria-hidden className="flow-preview">
      <rect x="0" y="0" width="4" height="4" fill="#0b1210" rx="0.18" />
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i}>
          <line x1={0} y1={i} x2={4} y2={i} className="flow-gridline" />
          <line x1={i} y1={0} x2={i} y2={4} className="flow-gridline" />
        </g>
      ))}
      <path d="M0.5 0.5 H2.5" fill="none" stroke={C[0]} strokeWidth="0.22" strokeLinecap="round" />
      <path d="M3.5 0.5 V2.5" fill="none" stroke={C[1]} strokeWidth="0.22" strokeLinecap="round" />
      <path d="M0.5 1.5 V3.5" fill="none" stroke={C[2]} strokeWidth="0.22" strokeLinecap="round" />
      <path d="M1.5 1.5 H2.5 V2.5" fill="none" stroke={C[3]} strokeWidth="0.22" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M1.5 2.5 V3.5 H3.5" fill="none" stroke={C[5]} strokeWidth="0.22" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="0.5" cy="0.5" r="0.32" fill={C[0]} />
      <circle cx="2.5" cy="0.5" r="0.32" fill={C[0]} />
      <circle cx="3.5" cy="0.5" r="0.32" fill={C[1]} />
      <circle cx="3.5" cy="2.5" r="0.32" fill={C[1]} />
      <circle cx="0.5" cy="1.5" r="0.32" fill={C[2]} />
      <circle cx="0.5" cy="3.5" r="0.32" fill={C[2]} />
      <circle cx="1.5" cy="1.5" r="0.32" fill={C[3]} />
      <circle cx="2.5" cy="2.5" r="0.32" fill={C[3]} />
      <circle cx="1.5" cy="2.5" r="0.32" fill={C[5]} />
      <circle cx="3.5" cy="3.5" r="0.32" fill={C[5]} />
    </svg>
  );
}

export function FlowMenu() {
  const size = useFlow((s) => s.size);
  const setSize = useFlow((s) => s.setSize);
  const deal = useFlow((s) => s.deal);
  const setHelpOpen = useFlow((s) => s.setHelpOpen);
  const setStatsOpen = useFlow((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.flow);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Flow</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Connect the colors</p>
        <div className="mt-4 mb-3">
          <FlowPreview />
        </div>
        <div className="mb-1 flex w-full gap-2" role="radiogroup" aria-label="Board size">
          {FLOW_SIZES.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={size === n}
              onClick={() => setSize(n as FlowSize)}
              className={cn(
                "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                size === n ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {FLOW_LABEL[n]}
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
        <p className="mt-3 text-xs text-muted">
          {rec.wins} won · {rec.games} played
        </p>
      </div>
    </div>
  );
}

export function FlowHelp() {
  const setHelpOpen = useFlow((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Drag from a colored dot to its matching dot. Pipes can’t share a square.</li>
          <li>Fill every square on the board — leftover empty cells mean you’re not done yet.</li>
          <li>Dragging over another color’s pipe clears it. Undo backs up; hint fills one pair.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function FlowStats() {
  const rec = useGame((s) => s.records.flow);
  const setStatsOpen = useFlow((s) => s.setStatsOpen);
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

export function FlowPause() {
  const resume = useFlow((s) => s.resume);
  const deal = useFlow((s) => s.deal);
  const backToMenu = useFlow((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>Deal a new grid</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function FlowOver() {
  const deal = useFlow((s) => s.deal);
  const backToMenu = useFlow((s) => s.backToMenu);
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
