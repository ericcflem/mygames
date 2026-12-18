import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { useCrowns } from "@/game/crowns-store";
import { hydrateMute, useGame } from "@/game/store";
import { CrownsBoard } from "./CrownsBoard";
import { CrownsHelp, CrownsMenu, CrownsOver, CrownsPause, CrownsStatsOverlay } from "./CrownsMenu";
import { CrownsToolBar, CrownsTopBar } from "./CrownsHud";

export function CrownsApp() {
  const phase = useCrowns((s) => s.phase);
  const helpOpen = useCrowns((s) => s.helpOpen);
  const statsOpen = useCrowns((s) => s.statsOpen);
  const pause = useCrowns((s) => s.pause);
  const resume = useCrowns((s) => s.resume);
  const undo = useCrowns((s) => s.undo);
  const hint = useCrowns((s) => s.hint);
  const setHelpOpen = useCrowns((s) => s.setHelpOpen);
  const setStatsOpen = useCrowns((s) => s.setStatsOpen);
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
      useCrowns.getState().tick(dt);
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
        return;
      }
      if (phase !== "playing" || helpOpen || statsOpen) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
      if (e.key.toLowerCase() === "h") hint();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, undo, hint, setHelpOpen, setStatsOpen]);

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
          <CrownsMenu />
        ) : (
          <>
            <CrownsTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <CrownsBoard />
            </div>
            <CrownsToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <CrownsPause /> : null}
      {phase === "won" ? <CrownsOver /> : null}
      {helpOpen ? <CrownsHelp /> : null}
      {statsOpen ? <CrownsStatsOverlay /> : null}
    </div>
  );
}
