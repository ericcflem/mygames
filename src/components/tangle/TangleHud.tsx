import { House, RotateCcw, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { useGame } from "@/game/store";
import { useTangle } from "@/game/tangle-store";

function IconButton({ label, onClick, children, className }: { label: string; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`inline-flex size-11 items-center justify-center rounded-md text-ivory/90 transition-colors duration-150 hover:bg-ivory/10 hover:text-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory ${className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function TangleTopBar() {
  const score = useTangle((s) => s.score);
  const longest = useTangle((s) => s.longestPath);
  const path = useTangle((s) => s.trace.steps.length);
  const placements = useTangle((s) => s.placements);
  return (
    <header className="relative z-20 flex items-center justify-between gap-3 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
      <div className="min-w-0">
        <p className="font-display text-sm tracking-wide text-ivory/90">Tangle</p>
        <p className="font-sans text-xs text-muted tabular-nums">
          {placements} tiles · path {path} · stretch {longest}
        </p>
      </div>
      <div className="text-right">
        <p className="text-xs text-muted">Score</p>
        <p className="font-sans text-xl leading-none font-semibold tabular-nums text-ivory">{score}</p>
      </div>
    </header>
  );
}

export function TangleToolBar() {
  const rotate = useTangle((s) => s.rotate);
  const place = useTangle((s) => s.place);
  const backToMenu = useTangle((s) => s.backToMenu);
  const current = useTangle((s) => s.current);
  const openHub = useGame((s) => s.openHub);
  return (
    <div className="flex items-center justify-center gap-1.5 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <IconButton label="All games" onClick={openHub}><House className="size-5" strokeWidth={1.75} /></IconButton>
      <IconButton label="Rotate counterclockwise" className="tg-desktop-actions" onClick={() => rotate(-1)}><RotateCcw className="size-5" strokeWidth={1.75} /></IconButton>
      <button
        type="button"
        onClick={place}
        disabled={!current}
        className="tg-desktop-actions min-h-11 rounded-md bg-ivory px-6 text-sm font-semibold text-ink transition-opacity duration-150 hover:opacity-90 disabled:opacity-40"
      >
        Place
      </button>
      <IconButton label="Rotate clockwise" className="tg-desktop-actions" onClick={() => rotate(1)}><RotateCw className="size-5" strokeWidth={1.75} /></IconButton>
      <button
        type="button"
        onClick={backToMenu}
        className="inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-semibold text-ivory/90 transition-colors duration-150 hover:bg-ivory/10"
      >
        Menu
      </button>
    </div>
  );
}
