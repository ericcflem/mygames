import { type ReactNode } from "react";
import { useLetterbox } from "@/game/letterbox-store";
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

export function LetterboxPreview({ compact }: { compact?: boolean } = {}) {
  const n = compact ? 72 : 112;
  const along = [22, 50, 78];
  const dots: { x: number; y: number }[] = [
    ...along.map((x) => ({ x, y: 10 })),
    ...along.map((y) => ({ x: 90, y })),
    ...along.map((x) => ({ x: 100 - x, y: 90 })),
    ...along.map((y) => ({ x: 10, y: 100 - y })),
  ];
  return (
    <svg width={n} height={n} viewBox="0 0 100 100" aria-hidden>
      <rect x="18" y="18" width="64" height="64" rx="4" fill="none" stroke="var(--color-ivory)" strokeWidth="4" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="7" fill="var(--color-ivory)" />
      ))}
    </svg>
  );
}

export function LetterboxMenu() {
  const deal = useLetterbox((s) => s.deal);
  const setHelpOpen = useLetterbox((s) => s.setHelpOpen);
  const setStatsOpen = useLetterbox((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.letterbox);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Letterbox</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Around the square</p>
        <div className="mt-4 mb-3">
          <LetterboxPreview />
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
          {rec.wins} won · {rec.games} played
        </p>
      </div>
    </div>
  );
}

export function LetterboxHelp() {
  const setHelpOpen = useLetterbox((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Twelve letters sit on a square — three to a side. Tap them to spell a word of at least three letters.</li>
          <li>You may not use two letters from the same side in a row. Crossing the square is the whole game.</li>
          <li>The next word must start with the last letter of the one you just played. Letters can be reused; words cannot.</li>
          <li>Keep going as long as you like. Tap I'm done when you want to stop — longest chain is the record.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function LetterboxStats() {
  const rec = useGame((s) => s.records.letterbox);
  const setStatsOpen = useLetterbox((s) => s.setStatsOpen);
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
            <dt className="text-muted">Best chain</dt>
            <dd className="font-display text-2xl text-ivory">{rec.bestWords}</dd>
          </div>
        </dl>
        <GhostBtn onClick={() => setStatsOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function LetterboxPause() {
  const resume = useLetterbox((s) => s.resume);
  const deal = useLetterbox((s) => s.deal);
  const backToMenu = useLetterbox((s) => s.backToMenu);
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

export function LetterboxOver() {
  const deal = useLetterbox((s) => s.deal);
  const backToMenu = useLetterbox((s) => s.backToMenu);
  const found = useLetterbox((s) => s.found);
  const rec = useGame((s) => s.records.letterbox);
  const n = found.length;
  const isBest = n > 0 && n >= rec.bestWords;
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xs rounded-lg bg-felt-deep px-5 py-5 ring-1 ring-ivory/15">
        <h2 className="font-display text-2xl text-ivory">{n} word{n === 1 ? "" : "s"}</h2>
        <p className="mt-2 font-sans text-sm text-muted-strong">
          {n === 0 ? "Nothing on the list this time." : isBest ? "Your longest chain yet." : `Best chain is ${rec.bestWords}.`}
        </p>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={() => deal()}>New square</PrimaryBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </div>
    </div>
  );
}
