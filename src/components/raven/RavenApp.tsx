import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useRaven } from "@/game/raven-store";
import { RavenBoard } from "./RavenBoard";
import { RavenHelp, RavenMenu, RavenOver, RavenPause, RavenRound, RavenStats } from "./RavenMenu";
import { RavenToolBar, RavenTopBar } from "./RavenHud";

export function RavenApp() {
  const phase = useRaven((s) => s.phase);
  const helpOpen = useRaven((s) => s.helpOpen);
  const statsOpen = useRaven((s) => s.statsOpen);
  const pause = useRaven((s) => s.pause);
  const resume = useRaven((s) => s.resume);
  const setHelpOpen = useRaven((s) => s.setHelpOpen);
  const setStatsOpen = useRaven((s) => s.setStatsOpen);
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
      else if (phase === "paused") resume();
      else if (phase !== "menu" && phase !== "won" && phase !== "lost") pause();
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
          <RavenMenu />
        ) : (
          <>
            <RavenTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <RavenBoard />
            </div>
            <RavenToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <RavenPause /> : null}
      {phase === "round" ? <RavenRound /> : null}
      {phase === "won" || phase === "lost" ? <RavenOver /> : null}
      {helpOpen ? <RavenHelp /> : null}
      {statsOpen ? <RavenStats /> : null}
    </div>
  );
}
