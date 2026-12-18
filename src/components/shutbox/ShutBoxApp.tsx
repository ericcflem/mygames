import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useShutBox } from "@/game/shutbox-store";
import { ShutBoxBoard } from "./ShutBoxBoard";
import { ShutBoxHelp, ShutBoxMenu, ShutBoxOver, ShutBoxPause, ShutBoxStats } from "./ShutBoxMenu";
import { ShutBoxToolBar, ShutBoxTopBar } from "./ShutBoxHud";

export function ShutBoxApp() {
  const phase = useShutBox((s) => s.phase);
  const helpOpen = useShutBox((s) => s.helpOpen);
  const statsOpen = useShutBox((s) => s.statsOpen);
  const pause = useShutBox((s) => s.pause);
  const resume = useShutBox((s) => s.resume);
  const setHelpOpen = useShutBox((s) => s.setHelpOpen);
  const setStatsOpen = useShutBox((s) => s.setStatsOpen);
  const roll = useShutBox((s) => s.roll);
  const shut = useShutBox((s) => s.shut);
  const toggle = useShutBox((s) => s.toggle);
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
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const s = useShutBox.getState();
        if (!s.dice.length || s.rolling) roll();
        else shut();
        return;
      }
      if (e.key >= "1" && e.key <= "9") toggle(Number(e.key));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen, roll, shut, toggle]);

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
          <ShutBoxMenu />
        ) : (
          <>
            <ShutBoxTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <ShutBoxBoard />
            </div>
            <ShutBoxToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <ShutBoxPause /> : null}
      {phase === "won" || phase === "stuck" ? <ShutBoxOver /> : null}
      {helpOpen ? <ShutBoxHelp /> : null}
      {statsOpen ? <ShutBoxStats /> : null}
    </div>
  );
}
