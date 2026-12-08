import { type ReactNode } from "react";
import { useWordmix } from "@/game/wordmix-store";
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

export function MixPreview({ compact }: { compact?: boolean } = {}) {
  const w = compact ? 72 : 112;
  const dots = [
    { x: 50, y: 27, ch: "M" },
    { x: 69.9, y: 61.5, ch: "I" },
    { x: 30.1, y: 61.5, ch: "X" },
  ] as const;
  return (
    <svg width={w} height={w} viewBox="0 0 100 100" aria-hidden className="mix-preview">
      <circle cx="50" cy="50" r="47" fill="color-mix(in srgb, var(--color-ivory) 20%, transparent)" />
      <path
        d={`M${dots[0].x} ${dots[0].y} L${dots[1].x} ${dots[1].y} L${dots[2].x} ${dots[2].y} Z`}
        fill="none"
        stroke="var(--color-ivory)"
        strokeWidth="10"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {dots.map((d) => (
        <g key={d.ch}>
          <circle cx={d.x} cy={d.y} r="16" fill="var(--color-ivory)" />
          <text
            x={d.x}
            y={d.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={15}
            className="mix-preview-letter"
          >
            {d.ch}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function WordmixMenu() {
  const deal = useWordmix((s) => s.deal);
  const resetProgress = useWordmix((s) => s.resetProgress);
  const setHelpOpen = useWordmix((s) => s.setHelpOpen);
  const setStatsOpen = useWordmix((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.wordmix);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Wordmix</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Letters in a circle</p>
        <div className="mt-4 mb-3">
          <MixPreview />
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
        {rec.wins > 0 ? (
          <button
            type="button"
            onClick={resetProgress}
            className="inline-flex min-h-11 items-center px-3 text-sm text-muted-strong transition-colors duration-150 hover:text-ivory"
          >
            Reset progress
          </button>
        ) : null}
        <p className="mt-3 text-xs text-muted">
          {rec.wins} won · {rec.games} played
        </p>
      </div>
    </div>
  );
}

export function WordmixHelp() {
  const setHelpOpen = useWordmix((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Drag through the letters in the circle to spell a word, or type it and press Enter. Backspace backs up.</li>
          <li>Each puzzle hides the common words you can make from those letters — not every possible word.</li>
          <li>Found words fill in as blanks, listed shortest to longest, A–Z. Bonus words (real, but not needed) just get a nod.</li>
          <li>Shuffle the circle if the letters feel stuck. Hint reveals one letter.</li>
        </ol>
        <p className="mb-6 max-w-sm text-center text-xs leading-relaxed text-muted">
          Word lists derived from{" "}
          <a className="underline decoration-ivory/30 underline-offset-2 hover:text-ivory" href="https://wordlist.sourceforge.net/" target="_blank" rel="noreferrer">
            SCOWL
          </a>{" "}
          by Kevin Atkinson.
        </p>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function WordmixStats() {
  const rec = useGame((s) => s.records.wordmix);
  const setStatsOpen = useWordmix((s) => s.setStatsOpen);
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

export function WordmixPause() {
  const resume = useWordmix((s) => s.resume);
  const deal = useWordmix((s) => s.deal);
  const backToMenu = useWordmix((s) => s.backToMenu);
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

export function WordmixOver() {
  const deal = useWordmix((s) => s.deal);
  const backToMenu = useWordmix((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">All found</h2>
        <p className="mt-2 font-sans text-sm text-muted-strong">Every word on the puzzle is filled in.</p>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={() => deal()}>Next puzzle</PrimaryBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
