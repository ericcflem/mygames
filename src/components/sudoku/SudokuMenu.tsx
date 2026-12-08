import { type ReactNode } from "react";
import { DIFFS, DIFF_LABEL } from "@/game/sudoku";
import { useSudoku } from "@/game/sudoku-store";
import { formatTime } from "@/game/persist";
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

export function SudokuMenu() {
  const deal = useSudoku((s) => s.deal);
  const continueRun = useSudoku((s) => s.continueRun);
  const setDiff = useSudoku((s) => s.setDiff);
  const setCheckErrors = useSudoku((s) => s.setCheckErrors);
  const setHelpOpen = useSudoku((s) => s.setHelpOpen);
  const setStatsOpen = useSudoku((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.sudoku);
  const saved = rec.continue;

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Sudoku</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Nine by nine</p>
        <div className="sudoku-preview mt-4 mb-3" aria-hidden>
          {[5, 3, 0, 0, 7, 0, 0, 0, 0].map((n, i) => (
            <div key={i} className="sudoku-preview-cell">
              {n || ""}
            </div>
          ))}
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
        <label className="mb-2 flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-sm text-muted-strong ring-1 ring-ivory/15">
          Check errors
          <input
            type="checkbox"
            checked={rec.checkErrors}
            onChange={(e) => setCheckErrors(e.target.checked)}
            className="size-4 accent-[var(--color-ivory)]"
          />
        </label>
        <PrimaryBtn onClick={() => deal()}>Deal a puzzle</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue {DIFF_LABEL[saved.diff]} · {formatTime(saved.elapsed)}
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

export function SudokuHelp() {
  const setHelpOpen = useSudoku((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Fill the grid so every row, column, and 3×3 box has the digits 1 to 9 once.</li>
          <li>Given numbers stay put. Tap a cell, then a digit.</li>
          <li>Notes puts small pencil marks in a cell. Tap Notes again to write a full number.</li>
          <li>A clash in a row, column, or box is marked. With Check errors on, a wrong digit is marked too.</li>
          <li>Hint fills one empty cell. There is no clock pressure — the timer is only for your own best.</li>
        </ol>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function SudokuStats() {
  const rec = useGame((s) => s.records.sudoku);
  const setStatsOpen = useSudoku((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 grid w-full grid-cols-2 gap-2">
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Played</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.games}</dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Won</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.wins}</dd>
          </div>
        </dl>
        <ul className="mt-3 w-full space-y-1 text-sm">
          {DIFFS.map((d) => (
            <li key={d} className="flex justify-between text-muted-strong">
              <span>{DIFF_LABEL[d]}</span>
              <span className="tabular-nums text-ivory">{rec.best[d] == null ? "—" : formatTime(rec.best[d]!)}</span>
            </li>
          ))}
        </ul>
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function SudokuPause() {
  const resume = useSudoku((s) => s.resume);
  const deal = useSudoku((s) => s.deal);
  const backToMenu = useSudoku((s) => s.backToMenu);
  const setHelpOpen = useSudoku((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New puzzle</GhostBtn>
        </div>
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="mt-2 inline-flex min-h-11 items-center px-3 text-sm text-muted-strong transition-colors duration-150 hover:text-ivory"
        >
          How to play
        </button>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function SudokuOver() {
  const elapsed = useSudoku((s) => s.elapsed);
  const diff = useSudoku((s) => s.diff);
  const deal = useSudoku((s) => s.deal);
  const backToMenu = useSudoku((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">Clear</p>
        <h2 className="font-display text-3xl text-ivory">You got it</h2>
        <p className="mt-2 font-sans text-lg tabular-nums text-ivory">
          {DIFF_LABEL[diff]} · {formatTime(elapsed)}
        </p>
        <PrimaryBtn onClick={() => deal()}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
