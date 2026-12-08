import { type ReactNode } from "react";
import { formatTime } from "@/game/persist";
import { SHAN_LAYOUTS, SHAN_ORDER } from "@/game/shanghai";
import { useShanghai } from "@/game/shanghai-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { AllGames } from "../shell/GameNav";
import { ShanghaiPreview } from "./ShanghaiBoard";
import { SetPicker } from "../game/Overlays";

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

export function ShanghaiMenu() {
  const deal = useShanghai((s) => s.deal);
  const continueRun = useShanghai((s) => s.continueRun);
  const layout = useShanghai((s) => s.layout);
  const setLayout = useShanghai((s) => s.setLayout);
  const setHelpOpen = useShanghai((s) => s.setHelpOpen);
  const rec = useGame((s) => s.records.shanghai);
  const setShanghaiTileSet = useGame((s) => s.setShanghaiTileSet);
  const saved = rec.continue;
  const best = rec.best[layout];

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Mahjong</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Solitaire</p>
        <div className="mt-4 mb-3">
          <ShanghaiPreview />
        </div>
        <div className="mb-3 w-full">
          <SetPicker value={rec.tileSet} onChange={setShanghaiTileSet} />
        </div>
        <div className="grid w-full grid-cols-2 gap-1.5">
          {SHAN_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setLayout(id)}
              className={cn(
                "inline-flex min-h-11 flex-col items-center justify-center rounded-md px-2 py-1.5 text-sm font-medium ring-1 transition-colors duration-150",
                layout === id ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
              )}
            >
              <span>{SHAN_LAYOUTS[id].name}</span>
              <span className={cn("text-xs font-normal", layout === id ? "text-ink/55" : "text-muted")}>
                {SHAN_LAYOUTS[id].hint}
              </span>
            </button>
          ))}
        </div>
        <PrimaryBtn onClick={() => deal(layout)}>Deal a table</PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue {SHAN_LAYOUTS[saved.layout].name} · {formatTime(saved.elapsed)}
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
        <dl className="mt-4 grid w-full grid-cols-2 gap-2 text-left">
          <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Cleared</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">
              {rec.wins}
              <span className="text-muted"> / {rec.games}</span>
            </dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Best {SHAN_LAYOUTS[layout].name}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{best == null ? "—" : formatTime(best)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function ShanghaiHelp() {
  const setHelpOpen = useShanghai((s) => s.setHelpOpen);
  const link =
    "underline decoration-ivory/20 underline-offset-2 transition-colors duration-150 hover:text-ivory hover:decoration-ivory/50";
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Tap two matching tiles to take them off the table. Flowers match any flower; seasons match any season.</li>
          <li>A tile is free when nothing sits on it and at least one of its long sides is open.</li>
          <li>Turtle is the original 1986 Shanghai layout. The rest are the old-computer shapes from Shanghai II, Kyodai, and Mahjong Titans — the ones that showed up on home Macs and PCs for decades.</li>
          <li>Hint shows a pair you can play. Shuffle rearranges what is left if you get stuck.</li>
          <li>The pair count at the top is how many matches are free right now. When it hits zero, shuffle.</li>
        </ol>
        <p className="mb-5 w-full text-left text-xs leading-relaxed text-muted">
          <a href="https://commons.wikimedia.org/wiki/Category:SVG_Planar_illustrations_of_Mahjong_tiles" target="_blank" rel="noreferrer" className={link}>
            Mahjong tile art
          </a>{" "}
          by 碧海风 is licensed under{" "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer" className={link}>
            CC BY-SA 4.0
          </a>
        </p>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </Panel>
    </div>
  );
}

export function ShanghaiPause() {
  const resume = useShanghai((s) => s.resume);
  const deal = useShanghai((s) => s.deal);
  const backToMenu = useShanghai((s) => s.backToMenu);
  const tileSet = useGame((s) => s.records.shanghai.tileSet);
  const setShanghaiTileSet = useGame((s) => s.setShanghaiTileSet);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">Paused</h2>
        <div className="mt-4 mb-2 w-full">
          <SetPicker value={tileSet} onChange={setShanghaiTileSet} />
        </div>
        <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={() => deal()}>New table</GhostBtn>
        </div>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}

export function ShanghaiOver() {
  const deal = useShanghai((s) => s.deal);
  const backToMenu = useShanghai((s) => s.backToMenu);
  const elapsed = useShanghai((s) => s.elapsed);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <p className="text-xs tracking-[0.2em] text-muted uppercase">Cleared</p>
        <h2 className="font-display text-3xl text-ivory">{formatTime(elapsed)}</h2>
        <PrimaryBtn onClick={() => deal()}>Play again</PrimaryBtn>
        <div className="mt-2 w-full">
          <GhostBtn onClick={backToMenu}>Home</GhostBtn>
        </div>
      </Panel>
    </div>
  );
}
