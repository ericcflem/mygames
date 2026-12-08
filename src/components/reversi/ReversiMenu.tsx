import { type ReactNode } from "react";
import { BLACK, DIFFS, DIFF_LABEL, WHITE } from "@/game/reversi";
import { useReversi } from "@/game/reversi-store";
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

export function ReversiPreview() {
  const cells = [WHITE, BLACK, BLACK, WHITE];
  return (
    <div className="rev-preview" aria-hidden>
      {cells.map((c, i) => (
        <div key={i} className="rev-preview-cell">
          <span className={cn("rev-disc", c === BLACK ? "is-black" : "is-white")} />
        </div>
      ))}
    </div>
  );
}

export function ReversiMenu() {
  const deal = useReversi((s) => s.deal);
  const setDiff = useReversi((s) => s.setDiff);
  const setHelpOpen = useReversi((s) => s.setHelpOpen);
  const setStatsOpen = useReversi((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.reversi);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Reversi</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">You vs computer</p>
        <div className="mt-4 mb-3">
          <ReversiPreview />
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
        <PrimaryBtn onClick={deal}>Deal a board</PrimaryBtn>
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

export function ReversiHelp() {
  const setHelpOpen = useReversi((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>You play black and go first. Place a disc so you sandwich one or more of the computer’s discs in a straight line.</li>
          <li>Those sandwiched discs flip to your color.</li>
          <li>Dots show legal squares. If you have no move, you pass.</li>
          <li>When neither of you can move, the player with more discs wins.</li>
          <li>Corners are gold. The computer will try to take them — and keep you from taking them.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function ReversiStats() {
  const rec = useGame((s) => s.records.reversi);
  const setStatsOpen = useReversi((s) => s.setStatsOpen);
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
            <dt className="text-muted">Wins</dt>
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

export function ReversiPause() {
  const resume = useReversi((s) => s.resume);
  const deal = useReversi((s) => s.deal);
  const backToMenu = useReversi((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>Deal a new board</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function ReversiOver() {
  const phase = useReversi((s) => s.phase);
  const board = useReversi((s) => s.board);
  const deal = useReversi((s) => s.deal);
  const backToMenu = useReversi((s) => s.backToMenu);
  const you = board.filter((c) => c === BLACK).length;
  const cpu = board.filter((c) => c === WHITE).length;
  const title = phase === "won" ? "You win" : phase === "draw" ? "Draw" : "CPU wins";
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">{title}</h2>
        <p className="mt-2 font-sans text-sm tabular-nums text-muted-strong">
          You {you} · CPU {cpu}
        </p>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={() => deal()}>Deal another</PrimaryBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
