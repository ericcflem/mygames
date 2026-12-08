import { type ReactNode } from "react";
import { PHASES, PHASE_COUNT, SEAT_NAMES, YOU, type PhaseCard, type PlayerCount } from "@/game/phases";
import { usePhases } from "@/game/phases-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { PhasesPreview } from "./PhasesBoard";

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

const COUNTS: PlayerCount[] = [2, 3, 4];

export function PhasesMenu() {
  const deal = usePhases((s) => s.deal);
  const continueRun = usePhases((s) => s.continueRun);
  const players = usePhases((s) => s.players);
  const setPlayers = usePhases((s) => s.setPlayers);
  const setHelpOpen = usePhases((s) => s.setHelpOpen);
  const setStatsOpen = usePhases((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.phases);
  const saved = rec.continue;

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Ten Phases</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Complete all {PHASE_COUNT}</p>
        <div className="mt-4 mb-3">
          <PhasesPreview />
        </div>
        <div className="mb-1 flex w-full gap-2" role="radiogroup" aria-label="Players">
          {COUNTS.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={players === n}
              onClick={() => setPlayers(n)}
              className={cn(
                "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
                players === n ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              {n} players
            </button>
          ))}
        </div>
        <PrimaryBtn onClick={() => deal(players)}>Deal a game</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>Continue · {saved.players} players</GhostBtn>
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
          className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-muted-strong transition-colors duration-150 hover:text-ivory"
        >
          Statistics
        </button>
      </div>
    </div>
  );
}

export function PhasesHelp() {
  const setHelpOpen = usePhases((s) => s.setHelpOpen);
  const link =
    "underline decoration-ivory/20 underline-offset-2 transition-colors duration-150 hover:text-ivory hover:decoration-ivory/50";
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-4 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Each hand you try to lay the phase you are on. A set is the same number, any color. A run is consecutive numbers of one color. Wilds can stand in; skip cannot.</li>
          <li>Each turn you must draw first — from the pile or the face-up discard (not a skip). Then tap every card that belongs in your phase; they stay up. When the whole phase is highlighted, tap Lay phase. After it is down you may hit — add cards onto any laid group. Discard one card to end your turn. Sort by color for runs, or by number for sets.</li>
          <li>Discarding skip skips the next player. You cannot take a skip from the discard.</li>
          <li>First to empty their hand wins the round. Leftover cards score 5 (1–9), 10 (10–12), 15 (skip), 25 (wild). Finish a phase this hand and you move on. First through all ten wins the match; if two finish together, lowest score wins.</li>
        </ol>
        <ol className="mb-4 w-full space-y-1 text-left text-xs text-muted">
          {PHASES.map((p, i) => (
            <li key={p.label}>
              {i + 1}. {p.label}
            </li>
          ))}
        </ol>
        <p className="mb-4 text-left text-xs leading-relaxed text-muted">
          Card faces from{" "}
          <a href="https://commons.wikimedia.org/wiki/File:UNO_cards_deck.svg" target="_blank" rel="noreferrer" className={link}>
            Dmitry Fomin, CC0
          </a>
          . Ten Phases is an independent rummy game. Not affiliated with Mattel.
        </p>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function PhasesStats() {
  const rec = useGame((s) => s.records.phases);
  const setStatsOpen = usePhases((s) => s.setStatsOpen);
  const pct = rec.games === 0 ? "—" : `${Math.round((100 * rec.wins) / rec.games)}%`;
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 grid w-full grid-cols-3 gap-2">
          {(
            [
              ["Matches", rec.games],
              ["Won", pct],
              ["Best", rec.best == null ? "—" : rec.best],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="rounded-md bg-felt-deep/50 p-2 text-center ring-1 ring-ivory/10">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="font-sans text-lg tabular-nums text-ivory">{value}</dd>
            </div>
          ))}
        </dl>
        <PrimaryBtn onClick={() => setStatsOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function PhasesPause() {
  const resume = usePhases((s) => s.resume);
  const deal = usePhases((s) => s.deal);
  const backToMenu = usePhases((s) => s.backToMenu);
  const setHelpOpen = usePhases((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New match</GhostBtn>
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

export function PhasesOver() {
  const table = usePhases((s) => s.table);
  const nextHand = usePhases((s) => s.nextHand);
  const deal = usePhases((s) => s.deal);
  const backToMenu = usePhases((s) => s.backToMenu);
  if (!table || table.winner == null) return null;
  const matchDone = table.matchWinner != null;
  const won = (matchDone ? table.matchWinner : table.winner) === YOU;
  const names = SEAT_NAMES[table.players];
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{matchDone ? "Match" : "Round"}</p>
        <h2 className="font-display text-3xl text-ivory">
          {matchDone
            ? won
              ? "You win the match"
              : `${names[table.matchWinner!]} wins the match`
            : won
              ? "You go out"
              : `${names[table.winner]} goes out`}
        </h2>
        <ul className="mt-3 w-full space-y-1 text-sm text-muted-strong">
          {names.map((name, i) => (
            <li key={name} className="flex justify-between tabular-nums">
              <span>
                {name}
                {table.phase[i]! > PHASE_COUNT ? " · done" : ` · phase ${table.phase[i]}`}
              </span>
              <span>{table.scores[i]} pts</span>
            </li>
          ))}
        </ul>
        <PrimaryBtn onClick={matchDone ? () => deal() : nextHand}>{matchDone ? "New match" : "Next hand"}</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function sampleCards(): PhaseCard[] {
  return [
    { id: 1, color: "red", rank: 10 },
    { id: 2, color: "yellow", rank: "wild" },
    { id: 3, color: "blue", rank: "skip" },
  ];
}
