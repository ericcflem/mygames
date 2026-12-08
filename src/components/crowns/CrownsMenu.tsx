import { type ReactNode } from "react";
import { CROWNS_LABELS, CROWNS_ORDER, CROWNS_SIZES, formatCrownsTime } from "@/game/crowns";
import { useCrowns } from "@/game/crowns-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { CrownsPreview } from "./CrownsBoard";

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

function CrownsStats() {
  const rec = useGame((s) => s.records.crowns);
  const pct = rec.games === 0 ? "—" : `${Math.round((100 * rec.wins) / rec.games)}%`;
  return (
    <div className="mt-4 w-full text-left">
      <dl className="grid grid-cols-3 gap-2">
        {(
          [
            ["Played", rec.games],
            ["Won", pct],
            ["Wins", rec.wins],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 mb-1.5 text-xs text-muted">Best time</p>
      <dl className="grid grid-cols-3 gap-2">
        {CROWNS_ORDER.map((level) => (
          <div key={level} className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">{CROWNS_LABELS[level]}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">
              {rec.best[level] == null ? "—" : formatCrownsTime(rec.best[level]!)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function CrownsMenu() {
  const deal = useCrowns((s) => s.deal);
  const continueRun = useCrowns((s) => s.continueRun);
  const diff = useCrowns((s) => s.diff);
  const setDiff = useCrowns((s) => s.setDiff);
  const autoClear = useCrowns((s) => s.autoClear);
  const setAutoClear = useCrowns((s) => s.setAutoClear);
  const setHelpOpen = useCrowns((s) => s.setHelpOpen);
  const setStatsOpen = useCrowns((s) => s.setStatsOpen);
  const saved = useGame((s) => s.records.crowns.continue);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Crowns</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">One per color</p>
        <div className="mt-4 mb-3">
          <CrownsPreview />
        </div>
        <div className="flex w-full gap-2">
          {CROWNS_ORDER.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDiff(d)}
              className={cn(
                "inline-flex h-11 flex-1 items-center justify-center rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                diff === d ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {CROWNS_LABELS[d]}
              <span className="ml-1 text-[0.7rem] opacity-70">{CROWNS_SIZES[d]}</span>
            </button>
          ))}
        </div>
        <PrimaryBtn onClick={() => deal(diff)}>Deal a board</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>Continue</GhostBtn>
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => setAutoClear(!autoClear)}
          className="mt-3 inline-flex min-h-11 items-center px-3 text-sm text-muted-strong transition-colors duration-150 hover:text-ivory"
          aria-pressed={autoClear}
        >
          {autoClear ? "Auto-mark neighbors on" : "Auto-mark neighbors off"}
        </button>
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="inline-flex min-h-11 items-center px-3 text-sm text-muted-strong transition-colors duration-150 hover:text-ivory"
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

export function CrownsHelp() {
  const setHelpOpen = useCrowns((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Place one crown in every row, every column, and every colored region.</li>
          <li>Crowns cannot touch, even at a corner — they need a one-cell gap.</li>
          <li>Tap a cell to mark it X. Tap it again to clear the X.</li>
          <li>Double-tap, hold, or right-click to place a crown. A second tap only counts as a double-tap if it follows right away.</li>
          <li>Drag across empty cells to mark them X, whether or not auto-mark is on.</li>
          <li>When auto-mark is on, placing a crown crosses off its row, column, region, and neighbors.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function CrownsStatsOverlay() {
  const setStatsOpen = useCrowns((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <CrownsStats />
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function CrownsPause() {
  const resume = useCrowns((s) => s.resume);
  const deal = useCrowns((s) => s.deal);
  const backToMenu = useCrowns((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New board</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function CrownsOver() {
  const elapsed = useCrowns((s) => s.elapsed);
  const deal = useCrowns((s) => s.deal);
  const backToMenu = useCrowns((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">Clear</p>
        <h2 className="font-display text-3xl text-ivory">All crowns placed</h2>
        <p className="mt-1 font-sans text-sm tabular-nums text-muted-strong">{formatCrownsTime(elapsed)}</p>
        <CrownsStats />
        <PrimaryBtn onClick={() => deal()}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
