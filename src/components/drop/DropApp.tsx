import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { COLS } from "@/game/drop";
import { useDrop } from "@/game/drop-store";
import { DropBoard } from "./DropBoard";
import { DropHelp, DropMenu, DropOver, DropPause, DropStats } from "./DropMenu";
import { DropToolBar, DropTopBar } from "./DropHud";

export function DropApp() {
  const phase = useDrop((s) => s.phase);
  const helpOpen = useDrop((s) => s.helpOpen);
  const statsOpen = useDrop((s) => s.statsOpen);
  const pause = useDrop((s) => s.pause);
  const resume = useDrop((s) => s.resume);
  const setHelpOpen = useDrop((s) => s.setHelpOpen);
  const setStatsOpen = useDrop((s) => s.setStatsOpen);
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
        else if (phase === "playing") pause();
        else if (phase === "paused") resume();
        return;
      }
      if (phase !== "playing") return;
      const s = useDrop.getState();
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        s.setCol(s.col - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        s.setCol(s.col + 1);
      } else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        s.drop();
      } else if (e.key >= "1" && e.key <= String(COLS)) {
        s.drop(Number(e.key) - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen]);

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
          <DropMenu />
        ) : (
          <>
            <DropTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <DropBoard />
              {phase === "over" ? <DropOver /> : null}
            </div>
            <DropToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <DropPause /> : null}
      {helpOpen ? <DropHelp /> : null}
      {statsOpen ? <DropStats /> : null}
    </div>
  );
}
