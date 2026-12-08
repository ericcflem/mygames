import { House, Lightbulb, Palette, Pause, Sparkles, Timer, TimerOff, Undo2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { canAutoFinish } from "@/game/klondike";
import { useKlondike } from "@/game/klondike-store";
import { formatTime } from "@/game/persist";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { ThemePicker } from "../game/Overlays";
import { CARD_BACKS, backSrc, type CardBackId } from "./PlayingCard";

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

function BackPicker() {
  const cardBack = useGame((s) => s.records.klondike.cardBack) as CardBackId;
  const setCardBack = useKlondike((s) => s.setCardBack);
  return (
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
              "h-8 w-6 overflow-hidden rounded-sm ring-1 ring-ivory/20 transition-shadow duration-150",
              cardBack === opt.id && "ring-2 ring-ivory",
            )}
          >
            <img src={backSrc(opt.id)} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function SolitaireTopBar() {
  const elapsed = useKlondike((s) => s.elapsed);
  const score = useKlondike((s) => s.state?.score ?? 0);
  const moves = useKlondike((s) => s.state?.moves ?? 0);
  const muted = useGame((s) => s.records.muted);
  const zen = useGame((s) => s.zen);
  const pause = useKlondike((s) => s.pause);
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
      <header className="flex items-center justify-between gap-3 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
        <div className="min-w-0">
          <p className="font-display text-sm tracking-wide text-ivory/90">Klondike</p>
          <p className="font-sans text-xs text-muted tabular-nums">
            {zen ? "Zen" : formatTime(elapsed)}
            <span className="mx-2 text-ivory/25">·</span>
            {moves} moves
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <p className="mr-2 font-sans text-sm tabular-nums text-ivory">{score}</p>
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
            <BackPicker />
          </div>
          <ThemePicker />
        </div>
      ) : null}
    </div>
  );
}

export function SolitaireToolBar() {
  const undo = useKlondike((s) => s.undo);
  const hint = useKlondike((s) => s.hint);
  const finish = useKlondike((s) => s.finish);
  const finishing = useKlondike((s) => s.finishing);
  const backToMenu = useKlondike((s) => s.backToMenu);
  const state = useKlondike((s) => s.state);
  const canFinish = state ? canAutoFinish(state) && !state.won && !finishing : false;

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
      {canFinish ? (
        <button
          type="button"
          onClick={finish}
          className="inline-flex min-h-11 items-center gap-2 rounded-md bg-ivory px-3 text-sm font-medium text-ink transition-opacity duration-150 hover:opacity-90"
        >
          <Sparkles className="size-5" strokeWidth={1.75} />
          Finish
        </button>
      ) : null}
    </div>
  );
}
