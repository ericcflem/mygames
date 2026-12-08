import { House, Palette, Pause, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQuartets } from "@/game/quartets-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";

function IconBtn({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed || undefined}
      onClick={onClick}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-md",
        "text-ivory/90 transition-colors duration-150 hover:bg-ivory/10 hover:text-ivory",
        pressed && "bg-ivory/15 text-ivory",
      )}
    >
      {children}
    </button>
  );
}

function ThemePicker() {
  return (
    <p className="font-sans text-xs leading-relaxed text-muted-strong">
      Felt green, ivory tiles. Same table as the rest of the parlor.
    </p>
  );
}

export function QuartetsTopBar() {
  const puzzle = useQuartets((s) => s.puzzle);
  const solved = useQuartets((s) => s.solved);
  const muted = useGame((s) => s.records.muted);
  const pause = useQuartets((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
  const backToMenu = useQuartets((s) => s.backToMenu);
  const [lookOpen, setLookOpen] = useState(false);
  const lookRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lookOpen) return;
    const onPtr = (e: PointerEvent) => {
      if (lookRef.current?.contains(e.target as Node)) return;
      setLookOpen(false);
    };
    window.addEventListener("pointerdown", onPtr);
    return () => window.removeEventListener("pointerdown", onPtr);
  }, [lookOpen]);

  return (
    <div className="relative z-20" ref={lookRef}>
      <header className="flex items-center justify-between gap-3 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
        <div className="min-w-0">
          <p className="font-display text-sm tracking-wide text-ivory/90">Quartets</p>
          <p className="font-sans text-xs text-muted tabular-nums">
            {solved.length}/4 groups{puzzle ? ` · #${puzzle.id}` : ""}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <IconBtn label="Table look" pressed={lookOpen} onClick={() => setLookOpen((v) => !v)}>
            <Palette className="size-5" strokeWidth={1.75} />
          </IconBtn>
          <IconBtn label={muted ? "Unmute" : "Mute"} onClick={toggleMute}>
            {muted ? <VolumeX className="size-5" strokeWidth={1.75} /> : <Volume2 className="size-5" strokeWidth={1.75} />}
          </IconBtn>
          <IconBtn label="Pause" onClick={pause}>
            <Pause className="size-5" strokeWidth={1.75} />
          </IconBtn>
          <IconBtn label="Home" onClick={backToMenu}>
            <House className="size-5" strokeWidth={1.75} />
          </IconBtn>
        </div>
      </header>
      {lookOpen ? (
        <div className="absolute top-full right-3 z-30 w-64 rounded-md bg-felt-deep/95 p-3 ring-1 ring-ivory/15">
          <ThemePicker />
        </div>
      ) : null}
    </div>
  );
}
