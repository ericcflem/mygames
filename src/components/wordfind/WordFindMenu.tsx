import { type ReactNode } from "react";
import { DIFFS, DIFF_LABEL, HINT_PENALTY } from "@/game/wordfind";
import { useWordFind } from "@/game/wordfind-store";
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

export function FindPreview({ compact }: { compact?: boolean }) {
  const letters = "WORDFIND".split("");
  return (
    <div className={cn("find-preview", compact && "find-preview-sm")} aria-hidden>
      {letters.map((ch, i) => (
        <div key={i} className="find-preview-cell" data-on={i < 4 ? "1" : undefined}>
          {ch}
        </div>
      ))}
    </div>
  );
}

export function WordFindMenu() {
  const deal = useWordFind((s) => s.deal);
  const setDiff = useWordFind((s) => s.setDiff);
  const setHelpOpen = useWordFind((s) => s.setHelpOpen);
  const setStatsOpen = useWordFind((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.wordfind);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Word Find</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Hunt the list</p>
        <div className="mt-4 mb-3">
          <FindPreview />
        </div>
        <div className="mb-1 flex w-full gap-2" role="radiogroup" aria-label="Difficulty">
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
        <PrimaryBtn onClick={() => deal()}>Deal a puzzle</PrimaryBtn>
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

export function WordFindHelp() {
  const setHelpOpen = useWordFind((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Words hide in the grid — across, up and down, and on harder boards, diagonally too.</li>
          <li>Press the first letter and drag in a straight line to the last. The path lights up as you go. Lift to try the word.</li>
          <li>Hint shows the first letter of one leftover word, and adds {HINT_PENALTY} seconds.</li>
          <li>Find every word on the list to win.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function WordFindStats() {
  const rec = useGame((s) => s.records.wordfind);
  const setStatsOpen = useWordFind((s) => s.setStatsOpen);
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
            <dt className="text-muted">Best easy</dt>
            <dd className="font-display text-2xl text-ivory">{rec.best.easy == null ? "—" : formatTime(rec.best.easy)}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Best hard</dt>
            <dd className="font-display text-2xl text-ivory">{rec.best.hard == null ? "—" : formatTime(rec.best.hard)}</dd>
          </div>
        </dl>
        <GhostBtn onClick={() => setStatsOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function WordFindPause() {
  const resume = useWordFind((s) => s.resume);
  const deal = useWordFind((s) => s.deal);
  const backToMenu = useWordFind((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>Deal a new puzzle</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function WordFindOver() {
  const elapsed = useWordFind((s) => s.elapsed);
  const deal = useWordFind((s) => s.deal);
  const backToMenu = useWordFind((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">All found</h2>
        <p className="mt-2 font-sans text-sm tabular-nums text-muted-strong">{formatTime(elapsed)}</p>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={() => deal()}>Deal another</PrimaryBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
