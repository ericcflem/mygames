import { type ReactNode } from "react";
import { useWord } from "@/game/word-store";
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

function WordStats({ highlight }: { highlight?: number | "miss" }) {
  const rec = useGame((s) => s.records.word);
  const pct = rec.games === 0 ? "—" : `${Math.round((100 * rec.wins) / rec.games)}%`;
  const maxBar = Math.max(1, ...rec.byGuess, rec.misses);
  const rows: { label: string; n: number; key: number | "miss" }[] = [
    ...rec.byGuess.map((n, i) => ({ label: String(i + 1), n, key: i + 1 })),
    { label: "X", n: rec.misses, key: "miss" },
  ];
  return (
    <div className="mt-4 w-full text-left">
      <dl className="grid grid-cols-4 gap-2">
        {(
          [
            ["Played", rec.games],
            ["Won", pct],
            ["Streak", rec.streak],
            ["Best", rec.bestStreak],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 mb-1.5 text-xs text-muted">Guesses</p>
      <ul className="space-y-1">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2">
            <span className="w-4 text-right font-sans text-xs tabular-nums text-muted">{row.label}</span>
            <div className="h-5 min-w-0 flex-1">
              <div
                className={cn(
                  "flex h-full min-w-5 items-center justify-end rounded-sm px-1.5 font-sans text-[0.7rem] tabular-nums",
                  highlight === row.key ? "bg-suit-green text-ivory" : "bg-ivory/15 text-ivory",
                )}
                style={{ width: `${Math.max(row.n > 0 ? 12 : 8, (100 * row.n) / maxBar)}%` }}
              >
                {row.n}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const DEMO: { ch: string; mark?: "correct" | "present" | "absent" }[] = [
  { ch: "L", mark: "correct" },
  { ch: "E", mark: "present" },
  { ch: "T" },
  { ch: "R", mark: "absent" },
  { ch: "S", mark: "correct" },
];

export function WordMenu() {
  const deal = useWord((s) => s.deal);
  const setHelpOpen = useWord((s) => s.setHelpOpen);
  const setStatsOpen = useWord((s) => s.setStatsOpen);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Letterly</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Five letters</p>
        <div className="mt-4 mb-3 flex gap-1.5" aria-hidden>
          {DEMO.map((t) => (
            <div key={t.ch} className="letter-tile h-[3.35rem] w-[3.35rem] text-xl" data-mark={t.mark}>
              {t.ch}
            </div>
          ))}
        </div>
        <PrimaryBtn onClick={deal}>Deal a word</PrimaryBtn>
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

export function WordStatsOverlay() {
  const setStatsOpen = useWord((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <WordStats />
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function WordHelp() {
  const setHelpOpen = useWord((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Guess the five-letter word in six tries.</li>
          <li>Tap any square, then type or tap a letter — you can fill them out of order. Tap Enter to lock in a real word.</li>
          <li>Green is the right letter in the right place.</li>
          <li>Gold is the right letter in the wrong place.</li>
          <li>Dim letters are not in the word.</li>
          <li>There is no clock. Play one, or another, then stop.</li>
        </ol>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function WordPause() {
  const resume = useWord((s) => s.resume);
  const deal = useWord((s) => s.deal);
  const backToMenu = useWord((s) => s.backToMenu);
  const setHelpOpen = useWord((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={deal}>New word</GhostBtn>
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

export function WordOver({ won }: { won: boolean }) {
  const answer = useWord((s) => s.answer);
  const guesses = useWord((s) => s.guesses.length);
  const deal = useWord((s) => s.deal);
  const backToMenu = useWord((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{won ? "Clear" : "Next time"}</p>
        <h2 className="font-display text-3xl text-ivory">{won ? "You got it" : "The word was"}</h2>
        <p className="mt-2 font-sans text-2xl font-semibold tracking-[0.3em] text-ivory uppercase">{answer}</p>
        <WordStats highlight={won ? guesses : "miss"} />
        <PrimaryBtn onClick={deal}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
