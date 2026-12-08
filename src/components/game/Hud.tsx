import { House, Lightbulb, Palette, Pause, Shuffle, Timer, TimerOff, Undo2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatTime } from "@/game/persist";
import { BOARD_SIZES } from "@/game/types";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { FacePicker, SetPicker, ThemePicker } from "./Overlays";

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
        "text-ivory/90 transition-colors duration-150",
        "hover:bg-ivory/10 hover:text-ivory",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
        pressed && "bg-ivory/15 text-ivory",
      )}
    >
      {children}
    </button>
  );
}

export function TopBar() {
  const elapsed = useGame((s) => s.elapsed);
  const remaining = useGame((s) => s.remaining);
  const playable = useGame((s) => s.playable);
  const score = useGame((s) => s.score);
  const combo = useGame((s) => s.combo);
  const muted = useGame((s) => s.records.muted);
  const zen = useGame((s) => s.zen);
  const daily = useGame((s) => s.daily);
  const size = useGame((s) => s.size);
  const pause = useGame((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
  const setZen = useGame((s) => s.setZen);
  const [lookOpen, setLookOpen] = useState(false);
  const lookRef = useRef<HTMLDivElement>(null);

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
      <header className="flex flex-nowrap items-center justify-between gap-2 overflow-hidden px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
        <div className="min-w-0 flex-1 overflow-hidden">
          <p className="truncate font-display text-sm tracking-wide text-ivory/90">
            四川省
            <span className="ml-2 font-sans text-[0.65rem] tracking-widest text-muted tabular-nums">
              {BOARD_SIZES[size].label}
            </span>
            {daily ? <span className="ml-2 font-sans text-[0.65rem] tracking-widest text-muted uppercase">Daily</span> : null}
          </p>
          <p className="whitespace-nowrap font-sans text-xs text-muted tabular-nums">
            {zen ? "Zen" : formatTime(elapsed)}
            <span className="mx-1.5 text-ivory/25">·</span>
            <span className="inline-block min-w-[3ch] text-end">{remaining}</span> left
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <p className="mr-1 min-w-[6.5ch] text-end font-sans text-xs tabular-nums text-muted">
            {playable} pairs
          </p>
          <p className="mr-1 min-w-[4.5ch] text-end font-sans text-sm tabular-nums text-ivory">
            {score}
            {combo > 1 ? <span className="ml-1 text-xs text-muted">×{combo}</span> : null}
          </p>
          <IconBtn label="Table look" pressed={lookOpen} onClick={() => setLookOpen((v) => !v)}>
            <Palette className="size-5" strokeWidth={1.75} />
          </IconBtn>
          <IconBtn
            label={zen ? "Show the clock" : "Zen — hide the clock"}
            pressed={zen}
            onClick={() => setZen(!zen)}
          >
            {zen ? <TimerOff className="size-5" strokeWidth={1.75} /> : <Timer className="size-5" strokeWidth={1.75} />}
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
        <div className="look-sheet absolute top-full right-3 left-3 z-20 mt-1 rounded-md p-3 shadow-tile ring-1 ring-ivory/10 sm:left-auto sm:w-96">
          <div className="mb-3">
            <SetPicker />
          </div>
          <div className="mb-3">
            <FacePicker />
          </div>
          <ThemePicker />
        </div>
      ) : null}
    </div>
  );
}

export function ToolBar() {
  const hint = useGame((s) => s.hint);
  const undo = useGame((s) => s.undo);
  const shuffle = useGame((s) => s.shuffle);
  const backToMenu = useGame((s) => s.backToMenu);

  return (
    <footer className="flex items-center justify-center gap-2 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <IconBtn label="Home" onClick={backToMenu}>
        <House className="size-5" strokeWidth={1.75} />
      </IconBtn>
      <IconBtn label="Undo" onClick={undo}>
        <Undo2 className="size-5" strokeWidth={1.75} />
      </IconBtn>
      <IconBtn label="Hint" onClick={hint}>
        <Lightbulb className="size-5" strokeWidth={1.75} />
      </IconBtn>
      <IconBtn label="Shuffle" onClick={shuffle}>
        <Shuffle className="size-5" strokeWidth={1.75} />
      </IconBtn>
    </footer>
  );
}
