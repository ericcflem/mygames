import { Check, House, Palette, Pause, RotateCw, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BOGGLE_TIME, formatBoggleTime, scoreWords } from "@/game/boggle";
import { useBoggle } from "@/game/boggle-store";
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

export function BoggleTopBar() {
  const elapsed = useBoggle((s) => s.elapsed);
  const mode = useBoggle((s) => s.mode);
  const found = useBoggle((s) => s.found);
  const muted = useGame((s) => s.records.muted);
  const pause = useBoggle((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
  const [lookOpen, setLookOpen] = useState(false);
  const lookRef = useRef<HTMLDivElement>(null);
  const left = mode === "timed" ? Math.max(0, BOGGLE_TIME - elapsed) : elapsed;
  const score = scoreWords(found);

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
          <p className="font-display text-sm tracking-wide text-ivory/90">Boggle</p>
          <p className="font-sans text-xs text-muted tabular-nums">
            {mode === "timed" ? formatBoggleTime(left) : formatBoggleTime(elapsed)}
            <span className="mx-1.5 text-ivory/25">·</span>
            {found.length} {found.length === 1 ? "word" : "words"}
            <span className="mx-1.5 text-ivory/25">·</span>
            {score} pts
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

export function BoggleToolBar() {
  const backToMenu = useBoggle((s) => s.backToMenu);
  const finish = useBoggle((s) => s.finish);
  const rotate = useBoggle((s) => s.rotate);
  const mode = useBoggle((s) => s.mode);
  return (
    <div className="flex items-center justify-center gap-2 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <IconBtn label="Home" onClick={backToMenu}>
        <House className="size-5" strokeWidth={1.75} />
      </IconBtn>
      <IconBtn label="Rotate board" onClick={rotate}>
        <RotateCw className="size-5" strokeWidth={1.75} />
      </IconBtn>
      {mode === "free" ? (
        <IconBtn label="Done" onClick={finish}>
          <Check className="size-5" strokeWidth={1.75} />
        </IconBtn>
      ) : null}
    </div>
  );
}
