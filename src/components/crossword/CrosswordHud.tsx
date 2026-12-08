import { BookOpen, House, Lightbulb, Palette, Pause, Undo2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { filledCount, XW_DIFF_LABEL, XW_SIZE_LABEL, XW_THEME_LABEL, type XwTheme } from "@/game/crossword";
import { useCrossword } from "@/game/crossword-store";
import { formatTime } from "@/game/persist";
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

export function CrosswordTopBar() {
  const puzzle = useCrossword((s) => s.puzzle);
  const fill = useCrossword((s) => s.fill);
  const elapsed = useCrossword((s) => s.elapsed);
  const muted = useGame((s) => s.records.muted);
  const pause = useCrossword((s) => s.pause);
  const toggleMute = useGame((s) => s.toggleMute);
  const [lookOpen, setLookOpen] = useState(false);
  const lookRef = useRef<HTMLDivElement>(null);
  const progress = puzzle ? filledCount(puzzle, fill) : { n: 0, tot: 0 };
  const sizeLabel = puzzle && (puzzle.size === 10 || puzzle.size === 15) ? XW_SIZE_LABEL[puzzle.size] : "Crossword";
  const themeLabel =
    puzzle && puzzle.theme in XW_THEME_LABEL ? XW_THEME_LABEL[puzzle.theme as XwTheme] : puzzle?.theme ?? "";
  const diffLabel =
    puzzle && (puzzle.difficulty === "easy" || puzzle.difficulty === "medium" || puzzle.difficulty === "hard")
      ? XW_DIFF_LABEL[puzzle.difficulty]
      : "";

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
          <p className="font-display text-sm tracking-wide text-ivory/90">Crossword</p>
          <p className="font-sans text-xs text-muted tabular-nums">
            {sizeLabel}
            {diffLabel ? (
              <>
                <span className="mx-1.5 text-ivory/25">·</span>
                {diffLabel}
              </>
            ) : null}
            {themeLabel ? (
              <>
                <span className="mx-1.5 text-ivory/25">·</span>
                {themeLabel}
              </>
            ) : null}
            <span className="mx-1.5 text-ivory/25">·</span>
            {progress.n}/{progress.tot}
            <span className="mx-1.5 text-ivory/25">·</span>
            {formatTime(elapsed)}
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

export function CrosswordToolBar() {
  const backToMenu = useCrossword((s) => s.backToMenu);
  const undo = useCrossword((s) => s.undo);
  const hint = useCrossword((s) => s.hint);
  const cluesOpen = useCrossword((s) => s.cluesOpen);
  const setCluesOpen = useCrossword((s) => s.setCluesOpen);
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
      <IconBtn label="Clues" onClick={() => setCluesOpen(!cluesOpen)} pressed={cluesOpen}>
        <BookOpen className="size-5" strokeWidth={1.75} />
      </IconBtn>
    </div>
  );
}
