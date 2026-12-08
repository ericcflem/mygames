import { Delete, House, Palette, Pause, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLetterbox } from "@/game/letterbox-store";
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

export function LetterboxTopBar() {
  const found = useLetterbox((s) => s.found);
  const muted = useGame((s) => s.records.muted);
  const pause = useLetterbox((s) => s.pause);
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
          <p className="font-display text-sm tracking-wide text-ivory/90">Letterbox</p>
          <p className="font-sans text-xs text-muted tabular-nums">
            {found.length} word{found.length === 1 ? "" : "s"}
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

export function LetterboxToolBar() {
  const backToMenu = useLetterbox((s) => s.backToMenu);
  const dropLast = useLetterbox((s) => s.dropLast);
  const submit = useLetterbox((s) => s.submit);
  const finish = useLetterbox((s) => s.finish);
  const trail = useLetterbox((s) => s.trail);
  const found = useLetterbox((s) => s.found);
  const phase = useLetterbox((s) => s.phase);
  const canDelete = trail.length > (found.length ? 1 : 0);
  if (phase !== "playing") return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <IconBtn label="Home" onClick={backToMenu}>
        <House className="size-5" strokeWidth={1.75} />
      </IconBtn>
      <IconBtn label="Delete letter" onClick={dropLast}>
        <span className={cn(!canDelete && "opacity-40")}>
          <Delete className="size-5" strokeWidth={1.75} />
        </span>
      </IconBtn>
      <button
        type="button"
        onClick={submit}
        className="inline-flex h-11 items-center rounded-md bg-ivory px-5 text-sm font-medium text-ink"
      >
        Enter
      </button>
      <button
        type="button"
        onClick={finish}
        className="inline-flex h-11 items-center rounded-md px-4 text-sm font-medium text-muted-strong ring-1 ring-ivory/25 hover:bg-ivory/10"
      >
        I'm done
      </button>
    </div>
  );
}
