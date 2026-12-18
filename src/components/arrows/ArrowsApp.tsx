import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useArrows } from "@/game/arrows-store";
import { ArrowsBoard } from "./ArrowsBoard";
import { ArrowsHelp, ArrowsMenu, ArrowsOver, ArrowsPause, ArrowsStats } from "./ArrowsMenu";
import { ArrowsToolBar, ArrowsTopBar } from "./ArrowsHud";

export function ArrowsApp() {
  const phase = useArrows((s) => s.phase);
  const helpOpen = useArrows((s) => s.helpOpen);
  const statsOpen = useArrows((s) => s.statsOpen);
  const pause = useArrows((s) => s.pause);
  const resume = useArrows((s) => s.resume);
  const setHelpOpen = useArrows((s) => s.setHelpOpen);
  const setStatsOpen = useArrows((s) => s.setStatsOpen);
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
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen]);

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
          <ArrowsMenu />
        ) : (
          <>
            <ArrowsTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <ArrowsBoard />
            </div>
            <ArrowsToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <ArrowsPause /> : null}
      {phase === "won" ? <ArrowsOver won /> : null}
      {phase === "lost" ? <ArrowsOver won={false} /> : null}
      {helpOpen ? <ArrowsHelp /> : null}
      {statsOpen ? <ArrowsStats /> : null}
    </div>
  );
}
