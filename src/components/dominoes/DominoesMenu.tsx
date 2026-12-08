import { type ReactNode } from "react";
import { GOALS, SETS, seatName, type DomGoal, type DomSet, type PlayerCount } from "@/game/dominoes";
import { useDominoes } from "@/game/dominoes-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { DominoesPreview } from "./DominoesBoard";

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

function Row({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-2 w-full">
      <p className="mb-1 text-xs text-muted">{label}</p>
      <div className="flex w-full gap-2">{children}</div>
    </div>
  );
}

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "min-h-11 flex-1 rounded-md text-sm font-medium ring-1 transition-colors duration-150",
        on ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
      )}
    >
      {children}
    </button>
  );
}

export function DominoesMenu() {
  const deal = useDominoes((s) => s.deal);
  const continueRun = useDominoes((s) => s.continueRun);
  const setPlayers = useDominoes((s) => s.setPlayers);
  const setSet = useDominoes((s) => s.setSet);
  const setRules = useDominoes((s) => s.setRules);
  const setScoring = useDominoes((s) => s.setScoring);
  const setGoal = useDominoes((s) => s.setGoal);
  const setHelpOpen = useDominoes((s) => s.setHelpOpen);
  const rec = useGame((s) => s.records.dominoes);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Dominoes</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Match the ends</p>
        <div className="mt-4 mb-2">
          <DominoesPreview />
        </div>
        <Row label="Players">
          {([2, 3, 4] as PlayerCount[]).map((n) => (
            <Chip key={n} on={rec.players === n} onClick={() => setPlayers(n)}>
              {n}
            </Chip>
          ))}
        </Row>
        <Row label="Set">
          {SETS.map((n) => (
            <Chip key={n} on={rec.set === n} onClick={() => setSet(n as DomSet)}>
              Double-{n}
            </Chip>
          ))}
        </Row>
        <Row label="If you cannot play">
          <Chip on={rec.rules === "draw"} onClick={() => setRules("draw")}>
            Draw
          </Chip>
          <Chip on={rec.rules === "block"} onClick={() => setRules("block")}>
            Pass
          </Chip>
        </Row>
        <Row label="Scoring">
          <Chip on={rec.scoring === "pips"} onClick={() => setScoring("pips")}>
            Pips
          </Chip>
          <Chip on={rec.scoring === "fives"} onClick={() => setScoring("fives")}>
            Fives
          </Chip>
        </Row>
        <Row label={rec.scoring === "pips" ? "Game ends at" : "Play to"}>
          {GOALS.map((n) => (
            <Chip key={n} on={rec.goal === n} onClick={() => setGoal(n as DomGoal)}>
              {n}
            </Chip>
          ))}
        </Row>
        <PrimaryBtn onClick={() => deal()}>Deal a game</PrimaryBtn>
        {rec.continue && !rec.continue.matchWinner ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>Continue</GhostBtn>
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="mt-1 inline-flex min-h-11 items-center px-3 text-sm text-muted-strong transition-colors duration-150 hover:text-ivory"
        >
          How to play
        </button>
        <dl className="mt-4 grid w-full grid-cols-2 gap-2 text-left">
          <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Won</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">
              {rec.wins}
              <span className="text-muted"> / {rec.games}</span>
            </dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Tiles</dt>
            <dd className="font-sans text-lg text-ivory">{rec.face === "ivory" ? "Ivory" : "Ebony"}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function DominoesHelp() {
  const setHelpOpen = useDominoes((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>The highest double starts the line. Play a tile that matches either open end.</li>
          <li>If you cannot play, draw from the boneyard (or pass, if you chose Pass). Two tiles stay in the boneyard.</li>
          <li>
            <strong className="text-ivory">Pips</strong> (family): when someone goes out, everyone adds the dots left in their hand. Lowest score when a player hits the cap wins.
          </li>
          <li>
            <strong className="text-ivory">Fives</strong>: if the two open ends add to 5, 10, 15… you score that right away. First to the cap wins. Going out also adds the others’ remaining dots.
          </li>
          <li>Tap a playable tile to set it. If it fits both ends, tap Left or Right — or the end of the line.</li>
          <li>Ivory or ebony tiles, black-and-white or colored pips — switch them under table look. Double-9 set is there if you want a longer game.</li>
        </ol>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function DominoesPause() {
  const resume = useDominoes((s) => s.resume);
  const deal = useDominoes((s) => s.deal);
  const backToMenu = useDominoes((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New game</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function DominoesRound() {
  const table = useDominoes((s) => s.table);
  const next = useDominoes((s) => s.next);
  const backToMenu = useDominoes((s) => s.backToMenu);
  if (!table) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
      <div className="look-sheet dm-sheet pointer-events-auto ring-1 ring-ivory/10">
        <h2 className="text-center font-display text-xl text-ivory">{table.winner == null ? "Blocked" : table.winner === 0 ? "You went out" : `${seatName(table.players, table.winner)} went out`}</h2>
        <ul className="mt-3 space-y-1 text-sm text-muted-strong">
          {table.matchScores.map((n, i) => (
            <li key={i} className="flex justify-between">
              <span>{seatName(table.players, i as 0 | 1 | 2 | 3)}</span>
              <span className="tabular-nums text-ivory">{n}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={next}
            className="inline-flex h-11 w-full items-center justify-center rounded-md bg-ivory px-5 font-medium text-ink"
          >
            Next round
          </button>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </div>
    </div>
  );
}

export function DominoesOver() {
  const table = useDominoes((s) => s.table);
  const deal = useDominoes((s) => s.deal);
  const backToMenu = useDominoes((s) => s.backToMenu);
  if (!table) return null;
  const youWin = table.matchWinner === 0;
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
      <div className="look-sheet dm-sheet pointer-events-auto ring-1 ring-ivory/10">
        <h2 className="text-center font-display text-xl text-ivory">{youWin ? "You win the match" : `${seatName(table.players, table.matchWinner ?? 1)} wins`}</h2>
        <ul className="mt-3 space-y-1 text-sm text-muted-strong">
          {table.matchScores.map((n, i) => (
            <li key={i} className="flex justify-between">
              <span>{seatName(table.players, i as 0 | 1 | 2 | 3)}</span>
              <span className="tabular-nums text-ivory">{n}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => deal()}
            className="inline-flex h-11 w-full items-center justify-center rounded-md bg-ivory px-5 font-medium text-ink"
          >
            Deal another
          </button>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </div>
    </div>
  );
}
