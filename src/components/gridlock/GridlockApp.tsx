import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useGridlock } from "@/game/gridlock-store";
import { GridlockBoard } from "./GridlockBoard";
import { GridlockHelp, GridlockMenu, GridlockOver, GridlockPause, GridlockStats } from "./GridlockMenu";
import { GridlockToolBar, GridlockTopBar } from "./GridlockHud";

export function GridlockApp() {
  const phase = useGridlock((s) => s.phase);
  const helpOpen = useGridlock((s) => s.helpOpen);
  const statsOpen = useGridlock((s) => s.statsOpen);
  const pause = useGridlock((s) => s.pause);
  const resume = useGridlock((s) => s.resume);
  const setHelpOpen = useGridlock((s) => s.setHelpOpen);
  const setStatsOpen = useGridlock((s) => s.setStatsOpen);
  const undo = useGridlock((s) => s.undo);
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
      if (phase === "playing" && (e.key === "z" || e.key === "Z") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen, undo]);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  return (
    <div className="felt-table relative h-dvh overflow-hidden text-ivory" data-theme={tableTheme} data-face={tileFace}>
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        {phase === "menu" ? (
          <GridlockMenu />
        ) : (
          <>
            <GridlockTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <GridlockBoard />
              {phase === "won" ? <GridlockOver /> : null}
            </div>
            <GridlockToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <GridlockPause /> : null}
      {helpOpen ? <GridlockHelp /> : null}
      {statsOpen ? <GridlockStats /> : null}
    </div>
  );
}
