import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useSudoku } from "@/game/sudoku-store";
import { SudokuBoard } from "./SudokuBoard";
import { SudokuHelp, SudokuMenu, SudokuOver, SudokuPause, SudokuStats } from "./SudokuMenu";
import { SudokuToolBar, SudokuTopBar } from "./SudokuHud";

export function SudokuApp() {
  const phase = useSudoku((s) => s.phase);
  const helpOpen = useSudoku((s) => s.helpOpen);
  const statsOpen = useSudoku((s) => s.statsOpen);
  const pause = useSudoku((s) => s.pause);
  const resume = useSudoku((s) => s.resume);
  const enter = useSudoku((s) => s.enter);
  const erase = useSudoku((s) => s.erase);
  const setHelpOpen = useSudoku((s) => s.setHelpOpen);
  const setStatsOpen = useSudoku((s) => s.setStatsOpen);
  const tick = useSudoku((s) => s.tick);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    let last = performance.now();
    let id = 0;
    const loop = (now: number) => {
      tick((now - last) / 1000);
      last = now;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [phase, tick]);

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
      if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        e.preventDefault();
        erase();
        return;
      }
      if (e.key >= "1" && e.key <= "9") enter(Number(e.key));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, enter, erase, setHelpOpen, setStatsOpen]);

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
    <div className="felt-table relative h-dvh overflow-hidden text-ivory" data-theme={tableTheme} data-face={tileFace}>
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        {phase === "menu" ? (
          <SudokuMenu />
        ) : (
          <>
            <SudokuTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <SudokuBoard />
            </div>
            <SudokuToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <SudokuPause /> : null}
      {phase === "won" ? <SudokuOver /> : null}
      {helpOpen ? <SudokuHelp /> : null}
      {statsOpen ? <SudokuStats /> : null}
    </div>
  );
}
