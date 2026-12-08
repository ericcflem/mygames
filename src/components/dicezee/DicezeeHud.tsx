import { House, Pause, Volume2, VolumeX } from "lucide-react";
import type { ReactNode } from "react";
import { useDicezee } from "@/game/dicezee-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";

function IconBtn({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-md",
        "text-ivory/90 transition-colors duration-150",
        "hover:bg-ivory/10 hover:text-ivory",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory",
      )}
    >
      {children}
    </button>
  );
}

export function DicezeeTopBar() {
  const muted = useGame((s) => s.records.muted);
  const pause = useDicezee((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);

  return (
    <header className="flex items-center gap-2 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-1">
      <p className="shrink-0 font-display text-sm tracking-wide text-ivory/90">Dicezee</p>
      <div className="ml-auto flex shrink-0 justify-end gap-1">
        <IconBtn label={muted ? "Unmute" : "Mute"} onClick={toggleMute}>
          {muted ? <VolumeX className="size-5" strokeWidth={1.75} /> : <Volume2 className="size-5" strokeWidth={1.75} />}
        </IconBtn>
        <IconBtn label="Pause" onClick={pause}>
          <Pause className="size-5" strokeWidth={1.75} />
        </IconBtn>
      </div>
    </header>
  );
}

export function DicezeeToolBar() {
  const backToMenu = useDicezee((s) => s.backToMenu);
  return (
    <div className="flex items-center justify-center gap-2 px-3 pt-1 pb-[max(0.6rem,env(safe-area-inset-bottom))]">
      <IconBtn label="Home" onClick={backToMenu}>
        <House className="size-5" strokeWidth={1.75} />
      </IconBtn>
    </div>
  );
}
