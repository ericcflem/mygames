import { House, Palette, Pause, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFleet } from "@/game/fleet-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { ThemePicker } from "../game/Overlays";
import { FleetStatus, FleetTray } from "./FleetBoard";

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

export function FleetTopBar() {
  const note = useFleet((s) => s.note);
  const turn = useFleet((s) => s.turn);
  const phase = useFleet((s) => s.phase);
  const muted = useGame((s) => s.records.muted);
  const pause = useFleet((s) => s.pause);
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

  const sub =
    phase === "placing"
      ? note
      : turn === "cpu"
        ? "Computer is firing"
        : note || "Your shot";

  return (
    <div className="relative z-20" ref={lookRef}>
      <header className="flex items-center justify-between gap-3 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
        <div className="min-w-0">
          <p className="font-display text-sm tracking-wide text-ivory/90">Sea Battle</p>
          <p className="truncate font-sans text-xs text-muted">{sub}</p>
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

export function FleetToolBar() {
  const phase = useFleet((s) => s.phase);
  const backToMenu = useFleet((s) => s.backToMenu);
  return (
    <div className="flex flex-col gap-1 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      {phase === "placing" ? <FleetTray /> : <FleetStatus />}
      <div className="flex items-center justify-center">
        <IconBtn label="Home" onClick={backToMenu}>
          <House className="size-5" strokeWidth={1.75} />
        </IconBtn>
      </div>
    </div>
  );
}
