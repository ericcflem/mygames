import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useCrossSums } from "@/game/crosssums-store";
import { CrossSumsBoard } from "./CrossSumsBoard";
import { CrossSumsHelp, CrossSumsMenu, CrossSumsOver, CrossSumsPause, CrossSumsStats } from "./CrossSumsMenu";
import { CrossSumsToolBar, CrossSumsTopBar } from "./CrossSumsHud";

export function CrossSumsApp() {
  const phase = useCrossSums((s) => s.phase);
  const helpOpen = useCrossSums((s) => s.helpOpen);
  const statsOpen = useCrossSums((s) => s.statsOpen);
  const pause = useCrossSums((s) => s.pause);
  const resume = useCrossSums((s) => s.resume);
  const setHelpOpen = useCrossSums((s) => s.setHelpOpen);
  const setStatsOpen = useCrossSums((s) => s.setStatsOpen);
  const setTool = useCrossSums((s) => s.setTool);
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
      if (phase !== "playing" || helpOpen || statsOpen) return;
      if (e.key === "e" || e.key === "E") setTool("erase");
      if (e.key === "l" || e.key === "L") setTool("lock");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen, setTool]);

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
          <CrossSumsMenu />
        ) : (
          <>
            <CrossSumsTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <CrossSumsBoard />
            </div>
            <CrossSumsToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <CrossSumsPause /> : null}
      {phase === "won" ? <CrossSumsOver won /> : null}
      {phase === "lost" ? <CrossSumsOver won={false} /> : null}
      {helpOpen ? <CrossSumsHelp /> : null}
      {statsOpen ? <CrossSumsStats /> : null}
    </div>
  );
}
