import { House, Lightbulb, Pause, Undo2, Volume2, VolumeX } from "lucide-react";
import type { ReactNode } from "react";
import { LOCK_LABEL } from "@/game/gridlock";
import { useGridlock } from "@/game/gridlock-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";

function IconBtn({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-md",
        "text-ivory/90 transition-colors duration-150 hover:bg-ivory/10 hover:text-ivory",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
      )}
    >
      {children}
    </button>
  );
}

export function GridlockTopBar() {
  const puzzle = useGridlock((s) => s.puzzle);
  const moves = useGridlock((s) => s.moves);
  const muted = useGame((s) => s.records.muted);
  const pause = useGridlock((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);

  return (
    <header className="flex shrink-0 items-center justify-between gap-3 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
      <div className="min-w-0">
        <p className="font-display text-sm tracking-wide text-ivory/90">Gridlock</p>
        <p className="font-sans text-xs text-muted tabular-nums">
          {puzzle ? LOCK_LABEL[puzzle.diff] : ""} · {moves} move{moves === 1 ? "" : "s"}
          {puzzle ? ` · par ${puzzle.par}` : ""}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <IconBtn label={muted ? "Unmute" : "Mute"} onClick={toggleMute}>
          {muted ? <VolumeX className="size-5" strokeWidth={1.75} /> : <Volume2 className="size-5" strokeWidth={1.75} />}
        </IconBtn>
        <IconBtn label="Pause" onClick={pause}>
          <Pause className="size-5" strokeWidth={1.75} />
        </IconBtn>
      </div>
    </header>
  );
}

export function GridlockToolBar() {
  const backToMenu = useGridlock((s) => s.backToMenu);
  const undo = useGridlock((s) => s.undo);
  const hint = useGridlock((s) => s.hint);
  return (
    <div className="relative z-20 flex shrink-0 items-center justify-center gap-2 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <IconBtn label="Home" onClick={backToMenu}>
        <House className="size-5" strokeWidth={1.75} />
      </IconBtn>
      <IconBtn label="Undo" onClick={undo}>
        <Undo2 className="size-5" strokeWidth={1.75} />
      </IconBtn>
      <IconBtn label="Hint" onClick={hint}>
        <Lightbulb className="size-5" strokeWidth={1.75} />
      </IconBtn>
    </div>
  );
}
