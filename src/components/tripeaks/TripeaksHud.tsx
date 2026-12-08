import { House, Lightbulb, Palette, Pause, Undo2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { leftover } from "@/game/tripeaks";
import { useTripeaks } from "@/game/tripeaks-store";
import { formatTime } from "@/game/persist";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { ThemePicker } from "../game/Overlays";
import { CARD_BACKS, backSrc, type CardBackId } from "../solitaire/PlayingCard";
import { useKlondike } from "@/game/klondike-store";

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

export function TripeaksTopBar() {
  const elapsed = useTripeaks((s) => s.elapsed);
  const left = useTripeaks((s) => (s.state ? leftover(s.state) : 28));
  const reverse = useGame((s) => s.records.activeGame === "revpeaks");
  const muted = useGame((s) => s.records.muted);
  const pause = useTripeaks((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
  const cardBack = useGame((s) => s.records.klondike.cardBack) as CardBackId;
  const setCardBack = useKlondike((s) => s.setCardBack);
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
          <p className="font-display text-sm tracking-wide text-ivory/90">{reverse ? "Reverse Tripeaks" : "Tripeaks"}</p>
          <p className="font-sans text-xs text-muted tabular-nums">
            {formatTime(elapsed)}
            <span className="mx-2 text-ivory/25">·</span>
            {left} left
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
        <div className="absolute top-full right-3 z-30 w-64 space-y-3 rounded-md bg-felt-deep/95 p-3 ring-1 ring-ivory/15">
          <ThemePicker />
          <div className="flex items-center justify-between gap-3" role="radiogroup" aria-label="Card back">
            <span className="text-xs text-muted">Back</span>
            <div className="flex gap-2">
              {CARD_BACKS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={cardBack === opt.id}
                  aria-label={opt.label}
                  onClick={() => setCardBack(opt.id)}
                  className={cn(
                    "h-8 w-6 overflow-hidden rounded-sm ring-1 ring-ivory/20",
                    cardBack === opt.id && "ring-2 ring-ivory",
                  )}
                >
                  <img src={backSrc(opt.id)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function TripeaksToolBar() {
  const backToMenu = useTripeaks((s) => s.backToMenu);
  const undo = useTripeaks((s) => s.undo);
  const hint = useTripeaks((s) => s.hint);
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
