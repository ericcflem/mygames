import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useFleet } from "@/game/fleet-store";
import { FleetBoard } from "./FleetBoard";
import { FleetHelp, FleetMenu, FleetOver, FleetPause, FleetStats } from "./FleetMenu";
import { FleetToolBar, FleetTopBar } from "./FleetHud";

export function FleetApp() {
  const phase = useFleet((s) => s.phase);
  const helpOpen = useFleet((s) => s.helpOpen);
  const statsOpen = useFleet((s) => s.statsOpen);
  const pause = useFleet((s) => s.pause);
  const resume = useFleet((s) => s.resume);
  const setHelpOpen = useFleet((s) => s.setHelpOpen);
  const setStatsOpen = useFleet((s) => s.setStatsOpen);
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
      else if (phase === "playing" || phase === "placing") pause();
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

  const over = phase === "won" || phase === "lost";

  return (
    <div className="felt-table relative h-dvh overflow-hidden text-ivory" data-theme={tableTheme} data-face={tileFace}>
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        {phase === "menu" ? (
          <FleetMenu />
        ) : (
          <>
            <FleetTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <FleetBoard />
            </div>
            <FleetToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <FleetPause /> : null}
      {over ? <FleetOver /> : null}
      {helpOpen ? <FleetHelp /> : null}
      {statsOpen ? <FleetStats /> : null}
    </div>
  );
}
