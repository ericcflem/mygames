import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useFlow } from "@/game/flow-store";
import { FlowBoard } from "./FlowBoard";
import { FlowHelp, FlowMenu, FlowOver, FlowPause, FlowStats } from "./FlowMenu";
import { FlowToolBar, FlowTopBar } from "./FlowHud";

export function FlowApp() {
  const phase = useFlow((s) => s.phase);
  const helpOpen = useFlow((s) => s.helpOpen);
  const statsOpen = useFlow((s) => s.statsOpen);
  const pause = useFlow((s) => s.pause);
  const resume = useFlow((s) => s.resume);
  const setHelpOpen = useFlow((s) => s.setHelpOpen);
  const setStatsOpen = useFlow((s) => s.setStatsOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (helpOpen) setHelpOpen(false);
      else if (statsOpen) setStatsOpen(false);
      else if (phase === "playing") pause();
      else if (phase === "paused") resume();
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
          <FlowMenu />
        ) : (
          <>
            <FlowTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <FlowBoard />
              {phase === "won" ? <FlowOver /> : null}
            </div>
            <FlowToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <FlowPause /> : null}
      {helpOpen ? <FlowHelp /> : null}
      {statsOpen ? <FlowStats /> : null}
    </div>
  );
}
