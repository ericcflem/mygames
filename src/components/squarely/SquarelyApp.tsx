import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useSquarely } from "@/game/squarely-store";
import { SquarelyBoard } from "./SquarelyBoard";
import { SquarelyHelp, SquarelyMenu, SquarelyPause, SquarelyStats, SquarelyView } from "./SquarelyMenu";
import { SquarelyToolBar, SquarelyTopBar } from "./SquarelyHud";

export function SquarelyApp() {
  const phase = useSquarely((s) => s.phase);
  const helpOpen = useSquarely((s) => s.helpOpen);
  const statsOpen = useSquarely((s) => s.statsOpen);
  const viewOpen = useSquarely((s) => s.viewOpen);
  const pause = useSquarely((s) => s.pause);
  const resume = useSquarely((s) => s.resume);
  const typeLetter = useSquarely((s) => s.typeLetter);
  const backspace = useSquarely((s) => s.backspace);
  const setCursor = useSquarely((s) => s.setCursor);
  const cursor = useSquarely((s) => s.cursor);
  const submit = useSquarely((s) => s.submit);
  const setHelpOpen = useSquarely((s) => s.setHelpOpen);
  const setStatsOpen = useSquarely((s) => s.setStatsOpen);
  const setViewOpen = useSquarely((s) => s.setViewOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (helpOpen) setHelpOpen(false);
        else if (statsOpen) setStatsOpen(false);
        else if (viewOpen) setViewOpen(false);
        else if (phase === "playing") pause();
        else if (phase === "paused") resume();
        return;
      }
      if (phase !== "playing" || helpOpen || statsOpen || viewOpen) return;
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        backspace();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCursor(cursor - 1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setCursor(cursor + 1);
        return;
      }
      if (e.key.length === 1) typeLetter(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, viewOpen, pause, resume, typeLetter, backspace, setCursor, cursor, submit, setHelpOpen, setStatsOpen, setViewOpen]);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return (
    <div className="felt-table relative h-dvh overflow-hidden text-ivory" data-theme={tableTheme} data-face={tileFace}>
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        {phase === "menu" ? (
          <SquarelyMenu />
        ) : (
          <>
            <SquarelyTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <SquarelyBoard />
            </div>
            <SquarelyToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <SquarelyPause /> : null}
      {helpOpen ? <SquarelyHelp /> : null}
      {statsOpen ? <SquarelyStats /> : null}
      {viewOpen ? <SquarelyView /> : null}
    </div>
  );
}
