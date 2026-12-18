import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { usePhases } from "@/game/phases-store";
import { hydrateMute, useGame } from "@/game/store";
import { PhasesBoard } from "./PhasesBoard";
import { PhasesToolBar, PhasesTopBar } from "./PhasesHud";
import { PhasesHelp, PhasesMenu, PhasesOver, PhasesPause, PhasesStats } from "./PhasesMenu";
import { preloadPhaseArt } from "./PhaseCard";

export function PhasesApp() {
  const phase = usePhases((s) => s.phase);
  const helpOpen = usePhases((s) => s.helpOpen);
  const statsOpen = usePhases((s) => s.statsOpen);
  const pause = usePhases((s) => s.pause);
  const resume = usePhases((s) => s.resume);
  const setHelpOpen = usePhases((s) => s.setHelpOpen);
  const setStatsOpen = usePhases((s) => s.setStatsOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
    preloadPhaseArt();
    const n = useGame.getState().records.phases.players;
    usePhases.setState({ players: n });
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
          <PhasesMenu />
        ) : (
          <>
            <PhasesTopBar />
            <div className="relative isolate min-h-0 flex-1 overflow-hidden">
              <PhasesBoard />
              {phase === "over" ? <PhasesOver /> : null}
            </div>
            <PhasesToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <PhasesPause /> : null}
      {helpOpen ? <PhasesHelp /> : null}
      {statsOpen ? <PhasesStats /> : null}
    </div>
  );
}
