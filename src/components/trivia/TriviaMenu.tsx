import { type ReactNode } from "react";
import { TRIVIA_CATS, TRIVIA_ROUND, catLabel, catPct, type TriviaMode } from "@/game/trivia";
import { useTrivia } from "@/game/trivia-store";
import { useGame } from "@/game/store";
import { AllGames } from "../shell/GameNav";
import { TriviaPreview } from "./TriviaBoard";
import { cn } from "@/lib/utils";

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

function TriviaStats() {
  const rec = useGame((s) => s.records.trivia);
  const avg = rec.games === 0 ? "—" : `${(rec.correct / rec.games).toFixed(1)}`;
  return (
    <div className="mt-4 w-full text-left">
      <p className="mb-1.5 text-xs text-muted">Ten questions</p>
      <dl className="grid grid-cols-4 gap-2">
        {(
          [
            ["Played", rec.games],
            ["Best", rec.games ? `${rec.best}/${TRIVIA_ROUND}` : "—"],
            ["Average", avg],
            ["Perfect", rec.perfects],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 mb-1.5 text-xs text-muted">Until you miss</p>
      <dl className="grid grid-cols-2 gap-2">
        {(
          [
            ["Played", rec.runGames],
            ["Best run", rec.runGames ? rec.runBest : "—"],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 mb-1.5 text-xs text-muted">Until bored</p>
      <dl className="grid grid-cols-2 gap-2">
        {(
          [
            ["Played", rec.openGames],
            ["Best", rec.openGames ? rec.openBest : "—"],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function TriviaCatStats() {
  const rec = useGame((s) => s.records.trivia);
  const cats = rec.cats ?? {};
  const rows = TRIVIA_CATS.map((cat) => {
    const stat = cats[cat] ?? { asked: 0, correct: 0 };
    return { cat, ...stat, pct: catPct(stat) };
  });
  const seen = rows.reduce((n, row) => n + row.asked, 0);
  const hit = rows.reduce((n, row) => n + row.correct, 0);
  return (
    <div className="mt-4 w-full text-left">
      <p className="mb-1.5 flex items-baseline justify-between text-xs text-muted">
        <span>By category</span>
        <span className="tabular-nums">{seen ? `${hit} / ${seen} · ${Math.round((100 * hit) / seen)}%` : "Answer a few to fill this in"}</span>
      </p>
      <ul className="tv-cats">
        {rows.map((row) => (
          <li key={row.cat} className="tv-cat">
            <span className="tv-cat-name">{catLabel(row.cat)}</span>
            <span className="tv-cat-bar" aria-hidden>
              <span style={{ width: `${row.pct ?? 0}%` }} />
            </span>
            <span className="tv-cat-num tabular-nums">
              {row.asked ? `${row.correct}/${row.asked}` : "—"}
              {row.pct != null ? <em>{row.pct}%</em> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ModeRow({ filter, disabled }: { filter: string | null; disabled?: boolean }) {
  const deal = useTrivia((s) => s.deal);
  const btn = (mode: TriviaMode, label: string) => (
    <button
      type="button"
      disabled={disabled}
      onClick={() => deal(mode, filter)}
      className="inline-flex h-12 min-h-12 flex-1 items-center justify-center rounded-md bg-ivory px-1.5 text-center text-sm font-medium leading-tight text-ink transition-opacity duration-150 hover:opacity-90 disabled:cursor-default disabled:opacity-40"
    >
      {label}
    </button>
  );
  return (
    <div className="mt-4 flex w-full gap-2">
      {btn("ten", "Deal 10")}
      {btn("run", "Until you miss")}
      {btn("open", "Until bored")}
    </div>
  );
}

export function TriviaMenu() {
  const setHelpOpen = useTrivia((s) => s.setHelpOpen);
  const setStatsOpen = useTrivia((s) => s.setStatsOpen);
  const openCats = useTrivia((s) => s.openCats);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Trivia</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Ask away</p>
        <div className="mt-4 mb-3">
          <TriviaPreview />
        </div>
        <ModeRow filter={null} />
        <button
          type="button"
          onClick={openCats}
          className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-md px-5 text-sm font-medium text-muted-strong ring-1 ring-ivory/25 transition-colors duration-150 hover:bg-ivory/10"
        >
          Pick a category
        </button>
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

export function TriviaCatPicker() {
  const pendingCat = useTrivia((s) => s.pendingCat);
  const setPendingCat = useTrivia((s) => s.setPendingCat);
  const setCatOpen = useTrivia((s) => s.setCatOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Pick a category</h2>
        <p className="mt-1 text-sm text-muted">Then pick how long you want to play.</p>
        <div className="mt-4 grid w-full grid-cols-2 gap-2">
          {TRIVIA_CATS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setPendingCat(cat)}
              className={cn(
                "inline-flex min-h-11 items-center justify-center rounded-md px-2 text-sm font-medium ring-1 transition-colors duration-150",
                pendingCat === cat
                  ? "bg-ivory text-ink ring-transparent"
                  : "text-muted-strong ring-ivory/25 hover:bg-ivory/10",
              )}
            >
              {catLabel(cat)}
            </button>
          ))}
        </div>
        <ModeRow filter={pendingCat} disabled={!pendingCat} />
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => setCatOpen(false)}>Close</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function TriviaHelp() {
  const setHelpOpen = useTrivia((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-4 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Deal 10 is a short quiz. Until you miss keeps going until the first wrong answer. Until bored keeps going until you tap Home.</li>
          <li>Pick a category to play any mode with questions from just that topic.</li>
          <li>Tap A, B, C, or D. You’ll see which one was right, then tap Next.</li>
          <li>There is no clock. The score is just for you.</li>
        </ol>
        <p className="mb-5 w-full text-left text-xs leading-relaxed text-muted">
          Trivia questions from{" "}
          <a className="underline decoration-ivory/30 underline-offset-2 hover:text-ivory" href="https://the-trivia-api.com/" target="_blank" rel="noreferrer">
            The Trivia API
          </a>{" "}
          are licensed under{" "}
          <a className="underline decoration-ivory/30 underline-offset-2 hover:text-ivory" href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noreferrer">
            CC BY-NC 4.0
          </a>
          .
        </p>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function TriviaStatsOverlay() {
  const setStatsOpen = useTrivia((s) => s.setStatsOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <div className="flex max-h-[min(92dvh,46rem)] w-full max-w-md flex-col overflow-y-auto px-5 py-6 *:shrink-0">
        <h2 className="text-center font-display text-2xl text-ivory">Statistics</h2>
        <TriviaStats />
        <TriviaCatStats />
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </div>
    </div>
  );
}

export function TriviaPause() {
  const resume = useTrivia((s) => s.resume);
  const deal = useTrivia((s) => s.deal);
  const backToMenu = useTrivia((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New quiz</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function TriviaOver() {
  const marks = useTrivia((s) => s.marks);
  const mode = useTrivia((s) => s.mode);
  const deal = useTrivia((s) => s.deal);
  const backToMenu = useTrivia((s) => s.backToMenu);
  const correct = marks.filter(Boolean).length;
  const asked = marks.length;
  const line =
    mode === "open"
      ? asked === 0
        ? "Just looking"
        : correct === asked
          ? "Clean sheet"
          : correct >= 10
            ? "That'll do"
            : "That's a wrap"
      : mode === "run"
        ? correct === 0
          ? "First one"
          : correct >= 10
            ? "On a roll"
            : "Run over"
        : correct === TRIVIA_ROUND
          ? "Perfect"
          : correct >= 8
            ? "Nice round"
            : correct >= 5
              ? "Not bad"
              : "Next time";
  const score =
    mode === "open" ? `${correct} / ${asked}` : mode === "run" ? `${correct} in a row` : `${correct} / ${TRIVIA_ROUND}`;
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className={cn("text-xs text-muted uppercase", !line.includes("'") && "tracking-[0.2em]")}>{line}</p>
        <h2 className="font-display text-3xl text-ivory">{score}</h2>
        <TriviaStats />
        <PrimaryBtn onClick={() => deal()}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
