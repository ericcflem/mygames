import { type ReactNode } from "react";
import { CODE_LEN, CODE_TRIES } from "@/game/code";
import { useCode } from "@/game/code-store";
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

function CodeStats({ highlight }: { highlight?: number | "miss" }) {
  const rec = useGame((s) => s.records.code);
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
            <span className="w-5 text-right font-sans text-xs tabular-nums text-muted">{row.label}</span>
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

export function CodePreview({ compact }: { compact?: boolean } = {}) {
  const n = compact ? 14 : 22;
  const colors = [0, 3, 4, 1];
  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      {colors.map((c) => (
        <span key={c} className="code-peg" data-c={c} style={{ width: n, height: n }} />
      ))}
    </div>
  );
}

export function CodeMenu() {
  const deal = useCode((s) => s.deal);
  const setHelpOpen = useCode((s) => s.setHelpOpen);
  const setStatsOpen = useCode((s) => s.setStatsOpen);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Codely</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Break the code</p>
        <div className="mt-4 mb-3">
          <CodePreview />
        </div>
        <PrimaryBtn onClick={deal}>Deal a code</PrimaryBtn>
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

export function CodeHelp() {
  const setHelpOpen = useCode((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>The hidden code is {CODE_LEN} colored pegs. Duplicates are allowed.</li>
          <li>Tap colors to fill a row, then Enter. You have {CODE_TRIES} tries.</li>
          <li>A dark pip means a peg is the right color in the right place.</li>
          <li>A light pip means that color is in the code, but in a different slot.</li>
          <li>Pips are not in order — they don’t tell you which peg is which.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function CodeStatsOverlay() {
  const setStatsOpen = useCode((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <CodeStats />
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function CodePause() {
  const resume = useCode((s) => s.resume);
  const deal = useCode((s) => s.deal);
  const backToMenu = useCode((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={deal}>New code</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function CodeOver({ won }: { won: boolean }) {
  const secret = useCode((s) => s.secret);
  const n = useCode((s) => s.rows.length);
  const deal = useCode((s) => s.deal);
  const backToMenu = useCode((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{won ? "Clear" : "Next time"}</p>
        <h2 className="font-display text-3xl text-ivory">{won ? "You got it" : "The code was"}</h2>
        <div className="mt-3 mb-1 flex gap-2">
          {secret.map((c, i) => (
            <span key={i} className="code-peg" data-c={c} style={{ width: 36, height: 36 }} />
          ))}
        </div>
        <CodeStats highlight={won ? n : "miss"} />
        <PrimaryBtn onClick={deal}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
