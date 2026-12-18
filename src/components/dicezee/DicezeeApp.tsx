import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useDicezee } from "@/game/dicezee-store";
import { DicezeeBoard } from "./DicezeeBoard";
import { DicezeeHelp, DicezeeMenu, DicezeeOver, DicezeePause, DicezeeStats } from "./DicezeeMenu";
import { DicezeeToolBar, DicezeeTopBar } from "./DicezeeHud";

export function DicezeeApp() {
  const phase = useDicezee((s) => s.phase);
  const helpOpen = useDicezee((s) => s.helpOpen);
  const statsOpen = useDicezee((s) => s.statsOpen);
  const pause = useDicezee((s) => s.pause);
  const resume = useDicezee((s) => s.resume);
  const setHelpOpen = useDicezee((s) => s.setHelpOpen);
  const setStatsOpen = useDicezee((s) => s.setStatsOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
  }, []);

  useEffect(() => {
    const holdKey: Record<string, number> = {
      Digit1: 0,
      Digit2: 1,
      Digit3: 2,
      Digit4: 3,
      Digit5: 4,
      Numpad1: 0,
      Numpad2: 1,
      Numpad3: 2,
      Numpad4: 3,
      Numpad5: 4,
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (helpOpen) setHelpOpen(false);
        else if (statsOpen) setStatsOpen(false);
        else if (phase === "playing") pause();
        else if (phase === "paused") resume();
        return;
      }
      if (phase !== "playing" || helpOpen || statsOpen) return;
      if (e.key === " ") {
        e.preventDefault();
        useDicezee.getState().roll();
        return;
      }
      const die = holdKey[e.code];
      if (die != null) {
        e.preventDefault();
        useDicezee.getState().toggleHold(die);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen]);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return (
    <div className="felt-table relative h-svh overflow-hidden text-ivory" data-theme={tableTheme} data-face={tileFace}>
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        {phase === "menu" ? (
          <DicezeeMenu />
        ) : (
          <>
            <DicezeeTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <DicezeeBoard />
            </div>
            <DicezeeToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <DicezeePause /> : null}
      {phase === "over" ? <DicezeeOver /> : null}
      {helpOpen ? <DicezeeHelp /> : null}
      {statsOpen ? <DicezeeStats /> : null}
    </div>
  );
}
