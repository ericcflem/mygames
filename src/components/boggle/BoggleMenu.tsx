import { type ReactNode } from "react";
import {
  BOGGLE_DICE_LABEL,
  BOGGLE_MODE_LABEL,
  formatBoggleTime,
  scoreWord,
  scoreWords,
  type BoggleDice,
  type BoggleMode,
} from "@/game/boggle";
import { useBoggle } from "@/game/boggle-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { BogglePreview } from "./BoggleBoard";

function Panel({ children }: { children: ReactNode }) {
  return <div className="flex max-h-full w-full max-w-md flex-col items-center overflow-y-auto px-5 py-6">{children}</div>;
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

function Seg<T extends string>({
  value,
  options,
  labels,
  onChange,
  label,
}: {
  value: T;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="mb-2 flex w-full gap-2" role="radiogroup" aria-label={label}>
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          role="radio"
          aria-checked={value === opt}
          onClick={() => onChange(opt)}
          className={cn(
            "min-h-11 flex-1 rounded-md px-2 text-sm font-medium ring-1 transition-colors duration-150",
            value === opt ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
          )}
        >
          {labels[opt]}
        </button>
      ))}
    </div>
  );
}

export function BoggleMenu() {
  const deal = useBoggle((s) => s.deal);
  const continueRun = useBoggle((s) => s.continueRun);
  const setMode = useBoggle((s) => s.setMode);
  const setDice = useBoggle((s) => s.setDice);
  const setHelpOpen = useBoggle((s) => s.setHelpOpen);
  const setStatsOpen = useBoggle((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.boggle);
  const saved = rec.continue;

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Boggle</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Shake the dice</p>
        <div className="mt-4 mb-3">
          <BogglePreview />
        </div>
        <Seg
          label="Timer"
          value={rec.mode}
          options={["timed", "free"] as const satisfies BoggleMode[]}
          labels={BOGGLE_MODE_LABEL}
          onChange={setMode}
        />
        <Seg
          label="Dice"
          value={rec.dice}
          options={["new", "classic"] as const satisfies BoggleDice[]}
          labels={BOGGLE_DICE_LABEL}
          onChange={setDice}
        />
        <PrimaryBtn onClick={() => deal()}>Shake a board</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue · {saved.found.length} {saved.found.length === 1 ? "word" : "words"} · {formatBoggleTime(saved.elapsed)}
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

export function BoggleHelp() {
  const setHelpOpen = useBoggle((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Sixteen letter dice fall into a 4×4 grid. Find words of three or more letters.</li>
          <li>Letters must touch — including corners — and you can use each die only once in a word.</li>
          <li>Tap letters in order, or type them. Enter submits. Tap a letter already in the path to back up.</li>
          <li>Qu is one die and counts as two letters.</li>
          <li>Three or four letters score 1, five 2, six 3, seven 5, eight or more 11.</li>
          <li>Timed rounds last three minutes. No clock lets you hunt until you tap Done.</li>
          <li>Rotate the board to look at the same letters from another side. The letters stay upright.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function BoggleStats() {
  const rec = useGame((s) => s.records.boggle);
  const setStatsOpen = useBoggle((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 grid w-full grid-cols-3 gap-2">
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Played</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.games}</dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Timed best</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.best.timed ?? "—"}</dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Free best</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{rec.best.free ?? "—"}</dd>
          </div>
        </dl>
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function BogglePause() {
  const resume = useBoggle((s) => s.resume);
  const deal = useBoggle((s) => s.deal);
  const finish = useBoggle((s) => s.finish);
  const backToMenu = useBoggle((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New shake</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={finish}>End round</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function BoggleOver() {
  const found = useBoggle((s) => s.found);
  const all = useBoggle((s) => s.all);
  const missedOpen = useBoggle((s) => s.missedOpen);
  const setMissedOpen = useBoggle((s) => s.setMissedOpen);
  const deal = useBoggle((s) => s.deal);
  const backToMenu = useBoggle((s) => s.backToMenu);
  const score = scoreWords(found);
  const have = new Set(found);
  const missed = all.filter((w) => !have.has(w));
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">Round</p>
        <h2 className="font-display text-3xl text-ivory">{score} points</h2>
        <p className="mt-1 font-sans text-sm text-muted-strong">
          {found.length} of {all.length} words
        </p>
        {found.length ? (
          <ul className="bg-over-list mt-3">
            {found.map((w) => (
              <li key={w}>
                <span>{w}</span>
                <span>{scoreWord(w)}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {missed.length ? (
          <button
            type="button"
            onClick={() => setMissedOpen(!missedOpen)}
            className="mt-2 inline-flex min-h-11 items-center px-3 text-sm text-muted-strong hover:text-ivory"
          >
            {missedOpen ? "Hide missed" : `Show ${missed.length} missed`}
          </button>
        ) : null}
        {missedOpen ? (
          <ul className="bg-over-list is-miss">
            {missed.map((w) => (
              <li key={w}>
                <span>{w}</span>
                <span>{scoreWord(w)}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <PrimaryBtn onClick={() => deal()}>Shake again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
