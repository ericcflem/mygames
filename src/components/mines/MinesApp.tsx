import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { useMines } from "@/game/mines-store";
import { hydrateMute, useGame } from "@/game/store";
import { MinesBoard } from "./MinesBoard";
import { MinesHelp, MinesMenu, MinesOver, MinesPause, MinesStatsOverlay } from "./MinesMenu";
import { MinesToolBar, MinesTopBar } from "./MinesHud";

export function MinesApp() {
  const phase = useMines((s) => s.phase);
  const helpOpen = useMines((s) => s.helpOpen);
  const statsOpen = useMines((s) => s.statsOpen);
  const pause = useMines((s) => s.pause);
  const resume = useMines((s) => s.resume);
  const setHelpOpen = useMines((s) => s.setHelpOpen);
  const setStatsOpen = useMines((s) => s.setStatsOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
  }, []);

  useEffect(() => {
    let last = performance.now();
    let id = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      useMines.getState().tick(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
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
          <MinesMenu />
        ) : (
          <>
            <MinesTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <MinesBoard />
            </div>
            <MinesToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <MinesPause /> : null}
      {phase === "won" ? <MinesOver won /> : null}
      {phase === "lost" ? <MinesOver won={false} /> : null}
      {helpOpen ? <MinesHelp /> : null}
      {statsOpen ? <MinesStatsOverlay /> : null}
    </div>
  );
}
