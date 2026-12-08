import { type ReactNode } from "react";
import { SQUARES } from "@/game/squarely-data";
import { useSquarely } from "@/game/squarely-store";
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

export function SquarelyPreview({ compact }: { compact?: boolean } = {}) {
  const n = compact ? 72 : 112;
  return (
    <svg width={n} height={n} viewBox="0 0 100 100" aria-hidden>
      {Array.from({ length: 25 }, (_, i) => {
        const x = (i % 5) * 19 + 4;
        const y = Math.floor(i / 5) * 19 + 4;
        const on = [0, 6, 12, 18, 24, 2, 10, 14].includes(i);
        return <rect key={i} x={x} y={y} width="16" height="16" rx="3" fill={on ? "var(--color-ivory)" : "color-mix(in srgb, var(--color-ivory) 18%, transparent)"} />;
      })}
    </svg>
  );
}

export function SquarelyMenu() {
  const deal = useSquarely((s) => s.deal);
  const setHelpOpen = useSquarely((s) => s.setHelpOpen);
  const setStatsOpen = useSquarely((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.squarely);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Squarely</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Five words at once</p>
        <div className="mt-4 mb-3">
          <SquarelyPreview />
        </div>
        <PrimaryBtn onClick={() => deal()}>Play</PrimaryBtn>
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
          {rec.wins} won · {SQUARES.length} squares
        </p>
      </div>
    </div>
  );
}

export function SquarelyHelp() {
  const setHelpOpen = useSquarely((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Five hidden five-letter words sit in a square — one per row. Each guess is scored against all five, like five games of Letterly at once.</li>
          <li>A letter in the right spot turns green and stays on the board.</li>
          <li>A letter that belongs in the word, but not in that spot, leaves the grid. It shows up in the gold tile at the end of the row until you place it.</li>
          <li>Keep guessing until every cell is green. Fewer guesses is better. Tap the count to see the words you have tried.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function SquarelyStats() {
  const rec = useGame((s) => s.records.squarely);
  const setStatsOpen = useSquarely((s) => s.setStatsOpen);
  const avg = rec.wins ? (rec.totalGuesses / rec.wins).toFixed(1) : "—";
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 mb-6 grid w-full grid-cols-2 gap-3 text-center text-sm">
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Won</dt>
            <dd className="font-display text-2xl text-ivory">{rec.wins}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Streak</dt>
            <dd className="font-display text-2xl text-ivory">{rec.streak}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Best</dt>
            <dd className="font-display text-2xl text-ivory">{rec.bestGuesses || "—"}</dd>
          </div>
          <div className="rounded-md bg-ivory/8 px-3 py-3">
            <dt className="text-muted">Average</dt>
            <dd className="font-display text-2xl text-ivory">{avg}</dd>
          </div>
        </dl>
        <GhostBtn onClick={() => setStatsOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function SquarelyPause() {
  const resume = useSquarely((s) => s.resume);
  const deal = useSquarely((s) => s.deal);
  const backToMenu = useSquarely((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>New square</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function SquarelyOver() {
  const deal = useSquarely((s) => s.deal);
  const backToMenu = useSquarely((s) => s.backToMenu);
  const guesses = useSquarely((s) => s.guesses);
  const rec = useGame((s) => s.records.squarely);
  const n = guesses.length;
  const isBest = rec.bestGuesses === n;
  return (
    <div className="mt-3 w-full rounded-lg bg-felt-deep px-4 py-3 ring-1 ring-ivory/15">
      <h2 className="font-display text-xl text-ivory">{n} guess{n === 1 ? "" : "es"}</h2>
      <p className="mt-1 font-sans text-sm text-muted-strong">
        {isBest ? "Your best square yet." : rec.bestGuesses ? `Best is ${rec.bestGuesses}.` : "Square filled."}
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => deal()}
          className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-ivory px-3 text-sm font-medium text-ink"
        >
          New square
        </button>
        <button
          type="button"
          onClick={backToMenu}
          className="inline-flex h-10 flex-1 items-center justify-center rounded-md px-3 text-sm font-medium text-muted-strong ring-1 ring-ivory/25"
        >
          Home
        </button>
      </div>
    </div>
  );
}

export function SquarelyView() {
  const guesses = useSquarely((s) => s.guesses);
  const setViewOpen = useSquarely((s) => s.setViewOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Guesses</h2>
        {guesses.length ? (
          <ol className="mt-4 mb-6 w-full space-y-1 text-center font-sans text-lg tracking-wide text-ivory">
            {guesses.map((g, i) => (
              <li key={`${g}-${i}`}>
                <span className="mr-2 text-xs text-muted tabular-nums">{i + 1}</span>
                {g.toUpperCase()}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 mb-6 text-sm text-muted-strong">None yet.</p>
        )}
        <GhostBtn onClick={() => setViewOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}
