import { type ReactNode } from "react";
import {
  XW_DIFFS,
  XW_DIFF_LABEL,
  XW_PACK,
  XW_SIZE_LABEL,
  XW_SIZES,
  XW_THEME_FILTERS,
  XW_THEME_FILTER_LABEL,
  wordAt,
  type XwClue,
  type XwDir,
} from "@/game/crossword";
import { useCrossword } from "@/game/crossword-store";
import { formatTime } from "@/game/persist";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { CrosswordPreview } from "./CrosswordBoard";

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

function CrosswordStatsGrid() {
  const rec = useGame((s) => s.records.crossword);
  return (
    <div className="mt-4 w-full text-left">
      <dl className="grid grid-cols-3 gap-2">
        {(
          [
            ["Cleared", rec.wins],
            ["Mini", rec.best.mini == null ? "—" : formatTime(rec.best.mini)],
            ["Standard", rec.best.standard == null ? "—" : formatTime(rec.best.standard)],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-center text-xs text-muted">
        {rec.seen.length} of {XW_PACK.length} puzzles seen
      </p>
    </div>
  );
}

export function CrosswordMenu() {
  const deal = useCrossword((s) => s.deal);
  const continueRun = useCrossword((s) => s.continueRun);
  const setSize = useCrossword((s) => s.setSize);
  const setDiff = useCrossword((s) => s.setDiff);
  const setTheme = useCrossword((s) => s.setTheme);
  const setCheckErrors = useCrossword((s) => s.setCheckErrors);
  const setHelpOpen = useCrossword((s) => s.setHelpOpen);
  const setStatsOpen = useCrossword((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.crossword);
  const saved = rec.continue;

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Crossword</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Across and down</p>
        <div className="mt-4 mb-3">
          <CrosswordPreview />
        </div>
        <div className="mb-2 flex w-full gap-2" role="radiogroup" aria-label="Size">
          {XW_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={rec.size === size}
              onClick={() => setSize(size)}
              className={cn(
                "inline-flex h-11 flex-1 items-center justify-center rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                rec.size === size ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {XW_SIZE_LABEL[size]}
              <span className="ml-1 text-[0.7rem] opacity-70">{size}×{size}</span>
            </button>
          ))}
        </div>
        <div className="mb-2 flex w-full gap-2" role="radiogroup" aria-label="Difficulty">
          {XW_DIFFS.map((d) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={rec.diff === d}
              onClick={() => setDiff(d)}
              className={cn(
                "inline-flex h-11 flex-1 items-center justify-center rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                rec.diff === d ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {XW_DIFF_LABEL[d]}
            </button>
          ))}
        </div>
        <div className="mb-3 grid w-full grid-cols-4 gap-1.5" role="radiogroup" aria-label="Theme">
          {XW_THEME_FILTERS.map((theme) => (
            <button
              key={theme}
              type="button"
              role="radio"
              aria-checked={rec.theme === theme}
              onClick={() => setTheme(theme)}
              className={cn(
                "inline-flex h-11 items-center justify-center rounded-md px-1 text-xs font-medium ring-1 transition-colors duration-150",
                rec.theme === theme ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {XW_THEME_FILTER_LABEL[theme]}
            </button>
          ))}
        </div>
        <label className="mb-1 flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-sm text-muted-strong ring-1 ring-ivory/15">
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
            <GhostBtn onClick={continueRun}>Continue · {formatTime(saved.elapsed)}</GhostBtn>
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

export function CrosswordHelp() {
  const setHelpOpen = useCrossword((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Fill every white square. Black squares break the words apart.</li>
          <li>Tap a square, then a letter. Tap the same square again to switch across and down.</li>
          <li>The clue for the highlighted word sits above the grid. Open the list for every clue.</li>
          <li>Hint fills one letter. With Check errors on, a wrong letter turns red.</li>
          <li>Mini is 10×10, Standard is 15×15. Thirty-six themed puzzles, shuffled as you play.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function CrosswordStats() {
  const setStatsOpen = useCrossword((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <CrosswordStatsGrid />
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function CrosswordPause() {
  const resume = useCrossword((s) => s.resume);
  const deal = useCrossword((s) => s.deal);
  const backToMenu = useCrossword((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New puzzle</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function CrosswordOver() {
  const elapsed = useCrossword((s) => s.elapsed);
  const puzzle = useCrossword((s) => s.puzzle);
  const deal = useCrossword((s) => s.deal);
  const backToMenu = useCrossword((s) => s.backToMenu);
  const sizeLabel = puzzle && (puzzle.size === 10 || puzzle.size === 15) ? XW_SIZE_LABEL[puzzle.size] : "Puzzle";
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">Clear</p>
        <h2 className="font-display text-3xl text-ivory">You got it</h2>
        <p className="mt-1 font-sans text-sm tabular-nums text-muted-strong">
          {sizeLabel} · {formatTime(elapsed)}
        </p>
        <CrosswordStatsGrid />
        <PrimaryBtn onClick={() => deal()}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

function ClueList({
  title,
  dir,
  clues,
  active,
  onPick,
}: {
  title: string;
  dir: XwDir;
  clues: XwClue[];
  active: number | null;
  onPick: (dir: XwDir, number: number) => void;
}) {
  return (
    <div className="min-h-0 min-w-0 flex-1">
      <h3 className="mb-1.5 font-display text-sm tracking-wide text-ivory">{title}</h3>
      <ul className="xw-clue-list">
        {clues.map((clue) => (
          <li key={`${dir}-${clue.number}`}>
            <button
              type="button"
              onClick={() => onPick(dir, clue.number)}
              className={cn("xw-clue-item", active === clue.number && "is-on")}
            >
              <span className="xw-clue-n">{clue.number}</span>
              <span>{clue.clue}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CrosswordClues() {
  const puzzle = useCrossword((s) => s.puzzle);
  const dir = useCrossword((s) => s.dir);
  const r = useCrossword((s) => s.r);
  const c = useCrossword((s) => s.c);
  const selectClue = useCrossword((s) => s.selectClue);
  const setCluesOpen = useCrossword((s) => s.setCluesOpen);
  if (!puzzle) return null;
  const current = wordAt(puzzle, r, c, dir);
  return (
    <div className="absolute inset-0 z-40 flex items-end justify-center bg-felt-deep/70 p-3 backdrop-blur-sm sm:items-center">
      <div className="flex max-h-[min(36rem,88dvh)] w-full max-w-lg flex-col rounded-lg bg-felt-deep/95 px-4 py-5 ring-1 ring-ivory/15">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-ivory">Clues</h2>
          <button
            type="button"
            onClick={() => setCluesOpen(false)}
            className="inline-flex h-11 items-center rounded-md px-3 text-sm font-medium text-muted-strong ring-1 ring-ivory/20 hover:bg-ivory/10"
          >
            Close
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden sm:flex-row">
          <ClueList
            title="Across"
            dir="across"
            clues={puzzle.across}
            active={dir === "across" ? current?.number ?? null : null}
            onPick={selectClue}
          />
          <ClueList
            title="Down"
            dir="down"
            clues={puzzle.down}
            active={dir === "down" ? current?.number ?? null : null}
            onPick={selectClue}
          />
        </div>
      </div>
    </div>
  );
}
