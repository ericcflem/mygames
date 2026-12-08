import { House, Lightbulb, Palette, Pause, Undo2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CROWNS_LABELS, CROWNS_SIZES, crownCount, formatCrownsTime } from "@/game/crowns";
import { useCrowns } from "@/game/crowns-store";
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

export function CrownsTopBar() {
  const diff = useCrowns((s) => s.diff);
  const puzzle = useCrowns((s) => s.puzzle);
  const marks = useCrowns((s) => s.marks);
  const elapsed = useCrowns((s) => s.elapsed);
  const muted = useGame((s) => s.records.muted);
  const pause = useCrowns((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
  const [lookOpen, setLookOpen] = useState(false);
  const lookRef = useRef<HTMLDivElement>(null);
  const placed = crownCount(marks);

  useEffect(() => {
    if (!lookOpen) return;
    const onPtr = (e: PointerEvent) => {
      if (lookRef.current?.contains(e.target as Node)) return;
      setLookOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      setLookOpen(false);
    };
    window.addEventListener("pointerdown", onPtr);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("pointerdown", onPtr);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [lookOpen]);

  return (
    <div className="relative z-20" ref={lookRef}>
      <header className="flex shrink-0 items-center justify-between gap-3 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
        <div className="min-w-0">
          <p className="font-display text-sm tracking-wide text-ivory/90">Crowns</p>
          <p className="font-sans text-xs text-muted tabular-nums">
            {CROWNS_LABELS[diff]}
            <span className="mx-1.5 text-ivory/25">·</span>
            {CROWNS_SIZES[diff]}×{CROWNS_SIZES[diff]}
            <span className="mx-1.5 text-ivory/25">·</span>
            {placed}/{puzzle.n}
            <span className="mx-1.5 text-ivory/25">·</span>
            {formatCrownsTime(elapsed)}
          </p>
        </div>
        <div className="flex items-center">
          <IconBtn label="Table look" onClick={() => setLookOpen((v) => !v)} pressed={lookOpen}>
            <Palette className="size-5" strokeWidth={1.75} />
          </IconBtn>
          <IconBtn label={muted ? "Unmute" : "Mute"} onClick={toggleMute} pressed={muted}>
            {muted ? <VolumeX className="size-5" strokeWidth={1.75} /> : <Volume2 className="size-5" strokeWidth={1.75} />}
          </IconBtn>
          <IconBtn label="Pause" onClick={pause}>
            <Pause className="size-5" strokeWidth={1.75} />
          </IconBtn>
        </div>
      </header>
      {lookOpen ? (
        <div className="look-sheet absolute top-full right-3 left-3 z-20 mt-1 rounded-md p-3 shadow-tile ring-1 ring-ivory/10 sm:left-auto sm:w-96">
          <ThemePicker />
        </div>
      ) : null}
    </div>
  );
}

export function CrownsToolBar() {
  const backToMenu = useCrowns((s) => s.backToMenu);
  const undo = useCrowns((s) => s.undo);
  const hint = useCrowns((s) => s.hint);
  return (
    <div className="flex items-center justify-center gap-2 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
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
