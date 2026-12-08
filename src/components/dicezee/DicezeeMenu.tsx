import { type ReactNode } from "react";
import { grandTotal } from "@/game/dicezee";
import { useDicezee } from "@/game/dicezee-store";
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

export function DicezeeMenu() {
  const deal = useDicezee((s) => s.deal);
  const setHelpOpen = useDicezee((s) => s.setHelpOpen);
  const setStatsOpen = useDicezee((s) => s.setStatsOpen);
  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Dicezee</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">You vs computer</p>
        <div className="mt-4 mb-3 flex items-center gap-2" aria-hidden>
          {[5, 3, 6, 2, 5].map((n, i) => (
            <div key={i} className="die">
              <span className="die-face">
                {Array.from({ length: 9 }, (_, p) => (
                  <span
                    key={p}
                    className={`die-pip ${({ 5: [0, 2, 4, 6, 8], 3: [0, 4, 8], 6: [0, 2, 3, 5, 6, 8], 2: [0, 8] }[n] ?? []).includes(p) ? "on" : ""}`}
                  />
                ))}
              </span>
            </div>
          ))}
        </div>
        <PrimaryBtn onClick={deal}>Deal a game</PrimaryBtn>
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

export function DicezeeHelp() {
  const setHelpOpen = useDicezee((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>You and the computer take turns with five dice.</li>
          <li>Each turn you may roll up to three times. Tap a die to hold it, or press 1–5. Space rolls.</li>
          <li>Then tap a box on your scoresheet. Each box can be used once.</li>
          <li>Aces through Sixes score that number. 63 or more there earns a 35 bonus.</li>
          <li>Five of a kind is a Dicezee (50). Extra Dicezees add 100.</li>
          <li>After 13 turns each, the higher total wins.</li>
        </ol>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function DicezeeStats() {
  const rec = useGame((s) => s.records.dicezee);
  const setStatsOpen = useDicezee((s) => s.setStatsOpen);
  const pct = rec.games === 0 ? "—" : `${Math.round((100 * rec.wins) / rec.games)}%`;
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Statistics</h2>
        <dl className="mt-4 grid w-full grid-cols-3 gap-2">
          {(
            [
              ["Played", rec.games],
              ["Won", pct],
              ["Best", rec.best ?? "—"],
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

export function DicezeePause() {
  const resume = useDicezee((s) => s.resume);
  const deal = useDicezee((s) => s.deal);
  const backToMenu = useDicezee((s) => s.backToMenu);
  const setHelpOpen = useDicezee((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={deal}>New game</GhostBtn>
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

export function DicezeeOver() {
  const you = useDicezee((s) => grandTotal(s.you));
  const cpu = useDicezee((s) => grandTotal(s.cpu));
  const deal = useDicezee((s) => s.deal);
  const backToMenu = useDicezee((s) => s.backToMenu);
  const won = you > cpu;
  const tie = you === cpu;
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{tie ? "Draw" : won ? "Clear" : "Next time"}</p>
        <h2 className="font-display text-3xl text-ivory">{tie ? "Tie game" : won ? "You win" : "Computer wins"}</h2>
        <p className="mt-2 font-sans text-lg tabular-nums text-ivory">
          You {you} · Computer {cpu}
        </p>
        <PrimaryBtn onClick={deal}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
