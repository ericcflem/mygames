import { Circle, Eraser, House, Palette, Pause, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MAX_WRONG } from "@/game/crosssums";
import { useCrossSums } from "@/game/crosssums-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { ThemePicker } from "../game/Overlays";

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
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
        pressed && "bg-ivory/15 text-ivory",
      )}
    >
      {children}
    </button>
  );
}

export function CrossSumsTopBar() {
  const wrong = useCrossSums((s) => s.wrong);
  const muted = useGame((s) => s.records.muted);
  const pause = useCrossSums((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
  const [lookOpen, setLookOpen] = useState(false);
  const lookRef = useRef<HTMLDivElement>(null);
  const left = MAX_WRONG - wrong;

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
          <p className="font-display text-sm tracking-wide text-ivory/90">Sum-It</p>
          <p className="font-sans text-xs text-muted tabular-nums">
            {left} {left === 1 ? "miss" : "misses"} left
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

export function CrossSumsToolBar() {
  const backToMenu = useCrossSums((s) => s.backToMenu);
  const tool = useCrossSums((s) => s.tool);
  const setTool = useCrossSums((s) => s.setTool);
  return (
    <div className="flex items-center justify-center gap-2 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <IconBtn label="Home" onClick={backToMenu}>
        <House className="size-5" strokeWidth={1.75} />
      </IconBtn>
      <button
        type="button"
        aria-pressed={tool === "erase"}
        onClick={() => setTool("erase")}
        className={cn(
          "inline-flex h-11 min-w-24 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium",
          tool === "erase" ? "bg-ivory text-ink" : "text-ivory/90 ring-1 ring-ivory/20 hover:bg-ivory/10",
        )}
      >
        <Eraser className="size-4" strokeWidth={1.85} />
        Erase
      </button>
      <button
        type="button"
        aria-pressed={tool === "lock"}
        onClick={() => setTool("lock")}
        className={cn(
          "inline-flex h-11 min-w-24 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium",
          tool === "lock" ? "bg-ivory text-ink" : "text-ivory/90 ring-1 ring-ivory/20 hover:bg-ivory/10",
        )}
      >
        <Circle className="size-4" strokeWidth={1.85} />
        Lock
      </button>
    </div>
  );
}
