import { type ReactNode } from "react";
import { MINES_LEVELS, MINES_ORDER, formatMinesTime } from "@/game/mines";
import { useMines } from "@/game/mines-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { MinesPreview } from "./MinesBoard";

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

function MinesStats() {
  const rec = useGame((s) => s.records.mines);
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
        {MINES_ORDER.map((level) => (
          <div key={level} className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">{MINES_LEVELS[level].label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">
              {rec.best[level] == null ? "—" : formatMinesTime(rec.best[level]!)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function MinesMenu() {
  const deal = useMines((s) => s.deal);
  const continueRun = useMines((s) => s.continueRun);
  const level = useMines((s) => s.level);
  const setLevel = useMines((s) => s.setLevel);
  const setHelpOpen = useMines((s) => s.setHelpOpen);
  const setStatsOpen = useMines((s) => s.setStatsOpen);
  const saved = useGame((s) => s.records.mines.continue);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Minesweeper</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Find the mines</p>
        <div className="mt-4 mb-3">
          <MinesPreview />
        </div>
        <div className="flex w-full gap-2">
          {MINES_ORDER.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setLevel(d)}
              className={cn(
                "inline-flex h-11 flex-1 items-center justify-center rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                level === d ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {MINES_LEVELS[d].label}
            </button>
          ))}
        </div>
        <PrimaryBtn onClick={() => deal(level)}>Deal a board</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue {MINES_LEVELS[saved.level].label} · {formatMinesTime(saved.elapsed)}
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

export function MinesHelp() {
  const setHelpOpen = useMines((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Open every square that is not a mine. Numbers say how many mines touch that square.</li>
          <li>On a computer: left click opens, right click flags. Click a number whose flags already match to open the rest around it.</li>
          <li>On a phone: tap to open, long-press to flag, or use the flag button at the bottom and tap to plant flags. Tap a satisfied number to open around it.</li>
          <li>The first square you open is always safe. There is no clock pressure — the timer is just for your best time.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function MinesStatsOverlay() {
  const setStatsOpen = useMines((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <MinesStats />
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function MinesPause() {
  const resume = useMines((s) => s.resume);
  const deal = useMines((s) => s.deal);
  const backToMenu = useMines((s) => s.backToMenu);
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

export function MinesOver({ won }: { won: boolean }) {
  const deal = useMines((s) => s.deal);
  const backToMenu = useMines((s) => s.backToMenu);
  const elapsed = useMines((s) => s.elapsed);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{won ? "Cleared" : "Boom"}</p>
        <h2 className="font-display text-3xl text-ivory">{won ? formatMinesTime(elapsed) : "Next time"}</h2>
        <MinesStats />
        <PrimaryBtn onClick={() => deal()}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
