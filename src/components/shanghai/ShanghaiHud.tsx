import { House, Lightbulb, Palette, Pause, Shuffle, Undo2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatTime } from "@/game/persist";
import { SHAN_LAYOUTS } from "@/game/shanghai";
import { useShanghai } from "@/game/shanghai-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { FacePicker, SetPicker, ThemePicker } from "../game/Overlays";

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
        "inline-flex size-11 items-center justify-center rounded-md text-ivory/90 transition-colors duration-150 hover:bg-ivory/10 hover:text-ivory",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
        pressed && "bg-ivory/15 text-ivory",
      )}
    >
      {children}
    </button>
  );
}

function PairMeter({ count }: { count: number }) {
  const label = count === 1 ? "1 matching pair free" : `${count} matching pairs free`;
  return (
    <div
      className={cn(
        "flex min-w-12 shrink-0 flex-col items-center justify-center rounded-md px-2.5 py-1 ring-1",
        count === 0 ? "bg-ivory/10 ring-ivory/35" : "ring-ivory/15",
      )}
      aria-live="polite"
      aria-atomic="true"
      aria-label={label}
      title={label}
    >
      <span className="text-[0.65rem] leading-none tracking-wider text-muted uppercase">Pairs</span>
      <span
        className={cn(
          "font-sans text-lg leading-tight tabular-nums",
          count === 0 ? "text-muted-strong" : "text-ivory",
        )}
      >
        {count}
      </span>
    </div>
  );
}

export function ShanghaiTopBar() {
  const elapsed = useShanghai((s) => s.elapsed);
  const remaining = useShanghai((s) => s.remaining);
  const playable = useShanghai((s) => s.playable);
  const layout = useShanghai((s) => s.layout);
  const muted = useGame((s) => s.records.muted);
  const tileSet = useGame((s) => s.records.shanghai.tileSet);
  const setShanghaiTileSet = useGame((s) => s.setShanghaiTileSet);
  const pause = useShanghai((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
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
          <p className="font-display text-sm tracking-wide text-ivory/90">{SHAN_LAYOUTS[layout].name}</p>
          <p className="font-sans text-xs text-muted tabular-nums">
            {formatTime(elapsed)}
            <span className="mx-1.5 text-ivory/25">·</span>
            {remaining} left
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <PairMeter count={playable} />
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
        <div className="absolute top-full right-3 z-30 w-64 space-y-3 rounded-md bg-felt-deep/95 p-3 ring-1 ring-ivory/15">
          <SetPicker value={tileSet} onChange={setShanghaiTileSet} />
          <ThemePicker />
          <FacePicker />
        </div>
      ) : null}
    </div>
  );
}

export function ShanghaiToolBar() {
  const backToMenu = useShanghai((s) => s.backToMenu);
  const undo = useShanghai((s) => s.undo);
  const hint = useShanghai((s) => s.hint);
  const shuffle = useShanghai((s) => s.shuffle);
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
      <IconBtn label="Shuffle" onClick={shuffle}>
        <Shuffle className="size-5" strokeWidth={1.75} />
      </IconBtn>
    </div>
  );
}
