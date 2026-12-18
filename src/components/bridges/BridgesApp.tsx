import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { useBridges } from "@/game/bridges-store";
import { hydrateMute, useGame } from "@/game/store";
import { BridgesBoard } from "./BridgesBoard";
import { BridgesHelp, BridgesMenu, BridgesOver, BridgesPause } from "./BridgesMenu";
import { BridgesToolBar, BridgesTopBar } from "./BridgesHud";

export function BridgesApp() {
  const phase = useBridges((s) => s.phase);
  const helpOpen = useBridges((s) => s.helpOpen);
  const pause = useBridges((s) => s.pause);
  const resume = useBridges((s) => s.resume);
  const setHelpOpen = useBridges((s) => s.setHelpOpen);
  const hint = useBridges((s) => s.hint);
  const undo = useBridges((s) => s.undo);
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
      useBridges.getState().tick(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (helpOpen) setHelpOpen(false);
        else if (phase === "playing") pause();
        else if (phase === "paused") resume();
        return;
      }
      if (phase !== "playing" || helpOpen) return;
      if (e.key === "h" || e.key === "H") hint();
      if (e.key === "z" || e.key === "Z") undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, pause, resume, hint, undo, setHelpOpen]);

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
          <BridgesMenu />
        ) : (
          <>
            <BridgesTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <BridgesBoard />
              {phase === "won" ? <BridgesOver /> : null}
            </div>
            <BridgesToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <BridgesPause /> : null}
      {helpOpen ? <BridgesHelp /> : null}
    </div>
  );
}
