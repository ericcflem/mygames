import { type ReactNode } from "react";
import { WIN_SCORE } from "@/game/raven";
import { useRaven } from "@/game/raven-store";
import { useGame } from "@/game/store";
import { RavenFace } from "./RavenCard";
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

export function RavenPreview() {
  return (
    <div className="flex items-end gap-1" aria-hidden>
      <div className="raven-card raven-card-sm">
        <RavenFace card={{ id: 1, kind: "suit", suit: "green", rank: 13 }} />
      </div>
      <div className="raven-card raven-card-sm">
        <RavenFace card={{ id: 2, kind: "suit", suit: "red", rank: 14 }} />
      </div>
      <div className="raven-card raven-card-sm">
        <RavenFace card={{ id: 3, kind: "bird" }} />
      </div>
    </div>
  );
}

export function RavenMenu() {
  const deal = useRaven((s) => s.deal);
  const continueMatch = useRaven((s) => s.continueMatch);
  const setHelpOpen = useRaven((s) => s.setHelpOpen);
  const setStatsOpen = useRaven((s) => s.setStatsOpen);
  const rec = useGame((s) => s.records.raven);
  const saved = rec.continue;

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Raven</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">You and a partner</p>
        <div className="mt-4 mb-3">
          <RavenPreview />
        </div>
        <PrimaryBtn onClick={deal}>Deal a match</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueMatch}>
              Continue {saved.scores[0]}–{saved.scores[1]}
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

export function RavenHelp() {
  const setHelpOpen = useRaven((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <div className="mt-4 mb-6 max-h-[55vh] space-y-3 overflow-y-auto text-left text-sm leading-relaxed text-muted-strong">
          <p>Four players, two teams. You sit across from Partner. Left and Right are the other team. First to 300 wins.</p>
          <p>The deck is 41 cards: purple, green, red, and yellow, 5 through 14, plus the Raven. The Raven is worth 20, each 14 and 10 is worth 10, each 5 is worth 5. That’s 120 points in the deck.</p>
          <p>Nine cards each, five in the nest. Bid 70 to 120 (by fives) for the points your team will try to take, or pass.</p>
          <p>The winner takes the nest, names trump, and discards five. The Raven is the highest trump. Play starts to their left. Follow suit, or play the Raven. Highest card wins the trick. Last trick gets the nest.</p>
          <p>If you took the bid and the rest of the tricks are yours no matter what you play, Take the rest skips to the score.</p>
          <p>If the bidding team makes their bid they keep their points. If they miss, they score minus the bid. The other team always keeps what they took.</p>
        </div>
        <GhostBtn onClick={() => setHelpOpen(false)}>Close</GhostBtn>
      </Panel>
    </div>
  );
}

export function RavenStats() {
  const rec = useGame((s) => s.records.raven);
  const setStatsOpen = useRaven((s) => s.setStatsOpen);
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

export function RavenPause() {
  const resume = useRaven((s) => s.resume);
  const deal = useRaven((s) => s.deal);
  const backToMenu = useRaven((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
          <GhostBtn onClick={() => deal()}>Deal a new match</GhostBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function RavenOver() {
  const phase = useRaven((s) => s.phase);
  const scores = useRaven((s) => s.scores);
  const deal = useRaven((s) => s.deal);
  const backToMenu = useRaven((s) => s.backToMenu);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">{phase === "won" ? "You win" : "They win"}</h2>
        <p className="mt-2 font-sans text-sm tabular-nums text-muted-strong">
          You {scores[0]} · Them {scores[1]}
        </p>
        <div className="mt-4 flex w-full flex-col gap-2">
          <PrimaryBtn onClick={() => deal()}>Deal another</PrimaryBtn>
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function RavenRound() {
  const delta = useRaven((s) => s.roundDelta);
  const scores = useRaven((s) => s.scores);
  const bid = useRaven((s) => s.bid);
  const nextRound = useRaven((s) => s.nextRound);
  if (!delta) return null;
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-felt-deep/55 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">{delta.made ? `Made ${bid}` : `Set at ${bid}`}</h2>
        <p className="mt-2 font-sans text-sm tabular-nums text-muted-strong">
          This hand: You {delta.us < 0 ? `−${Math.abs(delta.us)}` : delta.us} · Them {delta.them < 0 ? `−${Math.abs(delta.them)}` : delta.them}
        </p>
        {!delta.made ? (
          <p className="mt-1 font-sans text-sm text-ivory/90">Bidding team scores −{bid}.</p>
        ) : null}
        <p className="mt-1 font-sans text-sm tabular-nums text-ivory">
          Match: You {scores[0] < 0 ? `−${Math.abs(scores[0])}` : scores[0]} · Them {scores[1] < 0 ? `−${Math.abs(scores[1])}` : scores[1]}
        </p>
        <PrimaryBtn onClick={nextRound}>{scores[0] >= WIN_SCORE || scores[1] >= WIN_SCORE ? "See result" : "Next hand"}</PrimaryBtn>
      </Panel>
    </div>
  );
}
