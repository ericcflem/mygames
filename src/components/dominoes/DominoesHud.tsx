import { House, Palette, Pause, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useDominoes } from "@/game/dominoes-store";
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
        "inline-flex size-11 items-center justify-center rounded-md text-ivory/90 transition-colors duration-150 hover:bg-ivory/10 hover:text-ivory",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
        pressed && "bg-ivory/15 text-ivory",
      )}
    >
      {children}
    </button>
  );
}

export function DominoesTopBar() {
  const table = useDominoes((s) => s.table);
  const muted = useGame((s) => s.records.muted);
  const pause = useDominoes((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
  const [lookOpen, setLookOpen] = useState(false);
  const lookRef = useRef<HTMLDivElement>(null);
  const rec = useGame((s) => s.records.dominoes);
  const setFace = useDominoes((s) => s.setFace);
  const setPips = useDominoes((s) => s.setPips);

  useEffect(() => {
    if (!lookOpen) return;
    const onPtr = (e: PointerEvent) => {
      if (lookRef.current?.contains(e.target as Node)) return;
      setLookOpen(false);
    };
    window.addEventListener("pointerdown", onPtr);
    return () => window.removeEventListener("pointerdown", onPtr);
  }, [lookOpen]);

  const mode = table ? `${table.set}–${table.set} · ${table.scoring === "pips" ? "Pips" : "Fives"} · ${table.goal}` : "";

  return (
    <div className="relative z-20" ref={lookRef}>
      <header className="flex items-center justify-between gap-3 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
        <div className="min-w-0">
          <p className="font-display text-sm tracking-wide text-ivory/90">Dominoes</p>
          <p className="truncate font-sans text-xs text-muted tabular-nums">{mode}</p>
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
        <div className="absolute top-full right-3 z-30 w-72 rounded-md bg-felt-deep/95 p-3 ring-1 ring-ivory/15">
          <ThemePicker />
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(["ivory", "ebony"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setFace(id)}
                className={cn(
                  "h-9 rounded-md text-sm capitalize ring-1",
                  rec.face === id ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20",
                )}
              >
                {id}
              </button>
            ))}
            {(["mono", "color"] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setPips(id)}
                className={cn(
                  "h-9 rounded-md text-sm capitalize ring-1",
                  rec.pips === id ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20",
                )}
              >
                {id === "mono" ? "Black & white" : "Color pips"}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function DominoesToolBar() {
  const backToMenu = useDominoes((s) => s.backToMenu);
  return (
    <div className="flex items-center justify-center gap-2 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <IconBtn label="Home" onClick={backToMenu}>
        <House className="size-5" strokeWidth={1.75} />
      </IconBtn>
    </div>
  );
}
