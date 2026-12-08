import type { ReactNode } from "react";
import { useEffect } from "react";
import { Play } from "lucide-react";
import { bestFor, formatTime } from "@/game/persist";
import { BOARD_SIZES, SIZE_ORDER, TABLE_THEMES, type BoardSize, type TileSet } from "@/game/types";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { TileFace } from "./TileFace";
import { AllGames } from "../shell/GameNav";

function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-overlay p-5">
      <div className="rise-in w-full max-w-sm rounded-xl bg-felt-deep/95 p-6 text-center shadow-tile ring-1 ring-ivory/10">
        {children}
      </div>
    </div>
  );
}

function PrimaryBtn({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-ivory px-5 font-medium text-ink transition-transform duration-150 hover:bg-muted-strong active:scale-95"
    >
      {children}
    </button>
  );
}

function GhostBtn({
  onClick,
  children,
}: {
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md px-5 text-sm font-medium text-muted-strong ring-1 ring-ivory/25 transition-colors duration-150 hover:bg-ivory/10"
    >
      {children}
    </button>
  );
}

function Choice({
  on,
  onClick,
  label,
  hint,
}: {
  on: boolean;
  onClick: () => void;
  label: string;
  hint: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={cn(
        "flex min-h-10 flex-col items-center justify-center rounded-md px-2 py-1.5 text-center transition-colors duration-150",
        on ? "bg-ivory text-ink" : "bg-ivory/10 text-muted-strong hover:bg-ivory/15",
      )}
    >
      <span className="text-sm font-medium">{label}</span>
      <span className={cn("text-xs", on ? "text-ink/60" : "text-muted")}>{hint}</span>
    </button>
  );
}

export function SetPicker({
  value,
  onChange,
}: {
  value?: TileSet;
  onChange?: (set: TileSet) => void;
} = {}) {
  const global = useGame((s) => s.records.tileSet);
  const setGlobal = useGame((s) => s.setTileSet);
  const tileSet = value ?? global;
  const setTileSet = onChange ?? setGlobal;

  return (
    <div className="grid w-full grid-cols-2 gap-2" role="radiogroup" aria-label="Tile set">
      {(
        [
          { id: "classic", label: "Classic", hint: "Traditional" },
          { id: "kids", label: "Playtime", hint: "Big shapes" },
        ] as const
      ).map((opt) => (
        <Choice
          key={opt.id}
          on={tileSet === opt.id}
          onClick={() => setTileSet(opt.id as TileSet)}
          label={opt.label}
          hint={opt.hint}
        />
      ))}
    </div>
  );
}

export function FacePicker() {
  const tileFace = useGame((s) => s.records.tileFace);
  const setTileFace = useGame((s) => s.setTileFace);
  return (
    <div className="flex items-center justify-between gap-3" role="radiogroup" aria-label="Tile face">
      <p className="text-xs text-muted">Face</p>
      <div className="flex">
        {(["ivory", "cream"] as const).map((id) => {
          const on = tileFace === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={id === "ivory" ? "Ivory tiles" : "Cream tiles"}
              title={id === "ivory" ? "Ivory · Bright" : "Cream · Warm"}
              onClick={() => setTileFace(id)}
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-md",
                on ? "bg-ivory/15 ring-2 ring-ivory" : "hover:bg-ivory/10",
              )}
            >
              <span className="face-swatch" data-face={id} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SizePicker() {
  const size = useGame((s) => s.size);
  const setSize = useGame((s) => s.setSize);
  return (
    <div className="grid w-full grid-cols-3 gap-2" role="radiogroup" aria-label="Table size">
      {SIZE_ORDER.map((id: BoardSize) => {
        const spec = BOARD_SIZES[id];
        return (
          <Choice
            key={id}
            on={size === id}
            onClick={() => setSize(id)}
            label={spec.label}
            hint={spec.hint}
          />
        );
      })}
    </div>
  );
}

export function ThemePicker() {
  const tableTheme = useGame((s) => s.records.tableTheme);
  const setTableTheme = useGame((s) => s.setTableTheme);

  const chip = (theme: (typeof TABLE_THEMES)[number]) => {
    const on = tableTheme === theme.id;
    return (
      <button
        key={theme.id}
        type="button"
        role="radio"
        aria-checked={on}
        aria-label={`${theme.label} ${theme.hint}`}
        title={`${theme.label} · ${theme.hint}`}
        onClick={() => setTableTheme(theme.id)}
        data-theme={theme.id}
        data-pattern={theme.pattern}
        className="table-swatch shrink-0"
      />
    );
  };

  return (
    <div className="w-full" role="radiogroup" aria-label="Table color">
      <p className="mb-1.5 text-xs text-muted">Table</p>
      <div className="grid grid-cols-8 justify-items-center gap-1">{TABLE_THEMES.map(chip)}</div>
    </div>
  );
}

export function MenuScreen() {
  const deal = useGame((s) => s.deal);
  const continueRun = useGame((s) => s.continueRun);
  const records = useGame((s) => s.records);
  const size = useGame((s) => s.size);
  const setHelpOpen = useGame((s) => s.setHelpOpen);
  const samples = records.tileSet === "kids" ? [0, 3, 9, 23] : [27, 28, 18, 0];
  const saved = records.continue;
  const best = bestFor(records, records.tileSet, size);

  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">四川省</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Shisen-Sho</p>

        <div className="mt-4 mb-3 flex gap-2">
          {samples.map((id) => (
            <div
              key={`${records.tileSet}-${id}`}
              className={cn("mahjong-tile tile-preview", records.tileSet === "classic" && "tile-art")}
            >
              <TileFace id={id} />
            </div>
          ))}
        </div>

        <div className="mb-3 w-full">
          <SetPicker />
        </div>
        <div className="mb-4 w-full">
          <SizePicker />
        </div>

        <PrimaryBtn onClick={() => deal()}>
          <Play className="size-4" strokeWidth={2} />
          Deal tiles
        </PrimaryBtn>
        {saved ? (
          <div className="mt-2 w-full">
            <GhostBtn onClick={continueRun}>
              Continue {BOARD_SIZES[saved.size].label} · {formatTime(saved.elapsed)}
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
            <dt className="text-xs text-muted">Best {BOARD_SIZES[size].label}</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">
              {best == null ? "—" : formatTime(best)}
            </dd>
          </div>
          <div className="rounded-md bg-felt-deep/50 p-3 ring-1 ring-ivory/10">
            <dt className="text-xs text-muted">Tables cleared</dt>
            <dd className="font-sans text-lg tabular-nums text-ivory">{records.wins}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function PauseOverlay() {
  const resume = useGame((s) => s.resume);
  const deal = useGame((s) => s.deal);
  const backToMenu = useGame((s) => s.backToMenu);
  const elapsed = useGame((s) => s.elapsed);
  const zen = useGame((s) => s.zen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") resume();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [resume]);

  return (
    <Panel>
      <h2 className="font-display text-2xl text-ivory">Paused</h2>
      <p className="mt-1 mb-5 text-sm text-muted tabular-nums">
        {zen ? "Zen" : `${formatTime(elapsed)} elapsed`}
      </p>
      <div className="mb-5">
        <SetPicker />
      </div>
      <PrimaryBtn onClick={resume}>Resume</PrimaryBtn>
      <div className="mt-2 space-y-1">
        <GhostBtn onClick={() => deal()}>New table</GhostBtn>
        <GhostBtn onClick={backToMenu}>Back to home screen</GhostBtn>
      </div>
    </Panel>
  );
}

export function WinOverlay() {
  const deal = useGame((s) => s.deal);
  const backToMenu = useGame((s) => s.backToMenu);
  const elapsed = useGame((s) => s.elapsed);
  const score = useGame((s) => s.score);
  const size = useGame((s) => s.size);
  const daily = useGame((s) => s.daily);
  const tileSet = useGame((s) => s.records.tileSet);
  const records = useGame((s) => s.records);
  const best = bestFor(records, tileSet, size);

  return (
    <Panel>
      <p className="text-xs tracking-widest text-muted uppercase">{daily ? "Daily cleared" : "Table cleared"}</p>
      <h2 className="mt-1 font-display text-2xl text-ivory">完了</h2>
      <div className="my-5 grid grid-cols-2 gap-3 text-left">
        <div className="rounded-sm bg-ivory/10 p-3">
          <p className="text-xs text-muted">Time</p>
          <p className="font-sans text-lg tabular-nums text-ivory">{formatTime(elapsed)}</p>
        </div>
        <div className="rounded-sm bg-ivory/10 p-3">
          <p className="text-xs text-muted">Score</p>
          <p className="font-sans text-lg tabular-nums text-ivory">{score}</p>
        </div>
      </div>
      {best != null ? (
        <p className="mb-5 text-xs text-muted">
          Best {BOARD_SIZES[size].label} {formatTime(best)}
        </p>
      ) : null}
      <PrimaryBtn onClick={() => deal(daily ? { daily: true } : undefined)}>Deal again</PrimaryBtn>
      <div className="mt-2">
        <GhostBtn onClick={backToMenu}>Home screen</GhostBtn>
      </div>
    </Panel>
  );
}

export function HelpOverlay() {
  const setHelpOpen = useGame((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-md flex-col items-center px-5 py-6">
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 space-y-3 text-left text-sm leading-relaxed text-muted-strong">
          <li>Tap two identical tiles to pair them.</li>
          <li>They must connect with a path of at most three straight lines.</li>
          <li>The path may travel through empty space and around the edge of the table.</li>
          <li>4×4 is a first table, 7×8 is a shorter game, and 10×12 is the full layout.</li>
          <li>Zen hides the clock. Shuffle rearranges the remaining tiles if you get stuck.</li>
        </ol>
        <p className="mb-5 w-full text-left text-xs leading-relaxed text-muted">
          <a
            href="https://commons.wikimedia.org/wiki/Category:SVG_Planar_illustrations_of_Mahjong_tiles"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-ivory/20 underline-offset-2 transition-colors duration-150 hover:text-ivory hover:decoration-ivory/50"
          >
            Mahjong tile art
          </a>{" "}
          by 碧海风 is licensed under{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-ivory/20 underline-offset-2 transition-colors duration-150 hover:text-ivory hover:decoration-ivory/50"
          >
            CC BY-SA 4.0
          </a>
        </p>
        <PrimaryBtn onClick={() => setHelpOpen(false)}>Close</PrimaryBtn>
      </div>
    </div>
  );
}

export function CountdownOverlay() {
  const n = useGame((s) => s.countdown);
  if (n <= 0) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/40">
      <p key={n} className="countdown-num font-display font-semibold text-ivory">
        {n}
      </p>
    </div>
  );
}
