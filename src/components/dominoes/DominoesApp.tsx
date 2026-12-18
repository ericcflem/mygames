import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { useDominoes } from "@/game/dominoes-store";
import { hydrateMute, useGame } from "@/game/store";
import { DominoesBoard } from "./DominoesBoard";
import { DominoesHelp, DominoesMenu, DominoesOver, DominoesPause, DominoesRound } from "./DominoesMenu";
import { DominoesToolBar, DominoesTopBar } from "./DominoesHud";

export function DominoesApp() {
  const phase = useDominoes((s) => s.phase);
  const helpOpen = useDominoes((s) => s.helpOpen);
  const pause = useDominoes((s) => s.pause);
  const resume = useDominoes((s) => s.resume);
  const setHelpOpen = useDominoes((s) => s.setHelpOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (helpOpen) setHelpOpen(false);
        else if (phase === "playing") pause();
        else if (phase === "paused") resume();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, pause, resume, setHelpOpen]);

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
          <DominoesMenu />
        ) : (
          <>
            <DominoesTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <DominoesBoard />
              {phase === "round" ? <DominoesRound /> : null}
              {phase === "won" ? <DominoesOver /> : null}
            </div>
            <DominoesToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <DominoesPause /> : null}
      {helpOpen ? <DominoesHelp /> : null}
    </div>
  );
}
