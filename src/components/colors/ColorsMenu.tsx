import { type ReactNode } from "react";
import { MATCH_GOAL, SEAT_NAMES, YOU, type PlayerCount } from "@/game/fourcolors";
import { useColors } from "@/game/fourcolors-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { ColorsPreview } from "./ColorsBoard";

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

export function ColorsMenu() {
  const deal = useColors((s) => s.deal);
  const continueRun = useColors((s) => s.continueRun);
  const players = useColors((s) => s.players);
  const setPlayers = useColors((s) => s.setPlayers);
  const setHelpOpen = useColors((s) => s.setHelpOpen);
  const setStatsOpen = useColors((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.colors);
  const saved = rec.continue;

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Four Colors</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">First to {MATCH_GOAL}</p>
        <div className="mt-4 mb-3">
          <ColorsPreview />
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

export function ColorsHelp() {
  const setHelpOpen = useColors((s) => s.setHelpOpen);
  const link =
    "underline decoration-ivory/20 underline-offset-2 transition-colors duration-150 hover:text-ivory hover:decoration-ivory/50";
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-4 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Play one card that matches color or number. You may draw even if you have a play — then you may play that drawn card, or keep it.</li>
          <li>Skip, Reverse, and Draw Two match by color or the same action. Reverse is a skip with two players. There is no stacking.</li>
          <li>Wild names the color. Wild Draw Four does too, and the next player draws four and is skipped — unless they challenge. You should only play it when you have no card of the current color; if you bluff and get caught, you draw four instead, and if the challenge is wrong they draw six.</li>
          <li>When you have one card, tap One. If someone catches you first, you draw two. You can tap One while you still have two cards so you are safe after the play.</li>
          <li>Empty your hand to win the round. Number cards score face value, Skip / Reverse / Draw Two score 20, wilds score 50. First to {MATCH_GOAL} wins the match.</li>
        </ol>
        <p className="mb-4 text-left text-xs leading-relaxed text-muted">
          Card faces from{" "}
          <a href="https://commons.wikimedia.org/wiki/File:UNO_cards_deck.svg" target="_blank" rel="noreferrer" className={link}>
            Dmitry Fomin, CC0
          </a>
          . Four Colors uses the classic 108-card matching rules. Not affiliated with Mattel.
        </p>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function ColorsStats() {
  const rec = useGame((s) => s.records.colors);
  const setStatsOpen = useColors((s) => s.setStatsOpen);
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
              ["Streak", rec.bestStreak || "—"],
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

export function ColorsPause() {
  const resume = useColors((s) => s.resume);
  const deal = useColors((s) => s.deal);
  const backToMenu = useColors((s) => s.backToMenu);
  const setHelpOpen = useColors((s) => s.setHelpOpen);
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

export function ColorsOver() {
  const table = useColors((s) => s.table);
  const nextHand = useColors((s) => s.nextHand);
  const deal = useColors((s) => s.deal);
  const backToMenu = useColors((s) => s.backToMenu);
  if (!table || table.winner == null) return null;
  const matchDone = table.matchWinner != null;
  const won = (matchDone ? table.matchWinner : table.winner) === YOU;
  const names = SEAT_NAMES[table.players];
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{matchDone ? (won ? "Match" : "Match over") : won ? "Round" : "Round over"}</p>
        <h2 className="font-display text-3xl text-ivory">
          {matchDone ? (won ? "You win the match" : `${names[table.matchWinner!]} wins the match`) : won ? "You win the round" : `${names[table.winner]} wins the round`}
        </h2>
        <ul className="mt-3 w-full space-y-1 text-sm text-muted-strong">
          {names.map((name, i) => (
            <li key={name} className="flex justify-between tabular-nums">
              <span>{name}</span>
              <span>
                {table.hands[i]?.length ?? 0} left · {table.matchScores[i]} pts
              </span>
            </li>
          ))}
        </ul>
        <PrimaryBtn onClick={matchDone ? () => deal() : nextHand}>{matchDone ? "New match" : "Next round"}</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
