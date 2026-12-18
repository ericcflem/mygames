import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { useCrossword } from "@/game/crossword-store";
import { hydrateMute, useGame } from "@/game/store";
import { CrosswordBoard } from "./CrosswordBoard";
import { CrosswordToolBar, CrosswordTopBar } from "./CrosswordHud";
import {
  CrosswordClues,
  CrosswordHelp,
  CrosswordMenu,
  CrosswordOver,
  CrosswordPause,
  CrosswordStats,
} from "./CrosswordMenu";

export function CrosswordApp() {
  const phase = useCrossword((s) => s.phase);
  const helpOpen = useCrossword((s) => s.helpOpen);
  const statsOpen = useCrossword((s) => s.statsOpen);
  const cluesOpen = useCrossword((s) => s.cluesOpen);
  const pause = useCrossword((s) => s.pause);
  const resume = useCrossword((s) => s.resume);
  const undo = useCrossword((s) => s.undo);
  const type = useCrossword((s) => s.type);
  const erase = useCrossword((s) => s.erase);
  const toggleDir = useCrossword((s) => s.toggleDir);
  const move = useCrossword((s) => s.move);
  const nextWord = useCrossword((s) => s.nextWord);
  const setHelpOpen = useCrossword((s) => s.setHelpOpen);
  const setStatsOpen = useCrossword((s) => s.setStatsOpen);
  const setCluesOpen = useCrossword((s) => s.setCluesOpen);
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
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      useCrossword.getState().tick(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (helpOpen) setHelpOpen(false);
        else if (statsOpen) setStatsOpen(false);
        else if (cluesOpen) setCluesOpen(false);
        else if (phase === "playing") pause();
        else if (phase === "paused") resume();
        return;
      }
      if (phase !== "playing" || helpOpen || statsOpen || cluesOpen) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        nextWord(e.shiftKey);
        return;
      }
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggleDir();
        return;
      }
      if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        erase();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        move(0, -1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        move(0, 1);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        move(-1, 0);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        move(1, 0);
        return;
      }
      if (e.repeat) return;
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        e.preventDefault();
        type(e.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    phase,
    helpOpen,
    statsOpen,
    cluesOpen,
    pause,
    resume,
    undo,
    type,
    erase,
    toggleDir,
    move,
    nextWord,
    setHelpOpen,
    setStatsOpen,
    setCluesOpen,
  ]);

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
          <CrosswordMenu />
        ) : (
          <>
            <CrosswordTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <CrosswordBoard />
            </div>
            <CrosswordToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <CrosswordPause /> : null}
      {phase === "won" ? <CrosswordOver /> : null}
      {helpOpen ? <CrosswordHelp /> : null}
      {statsOpen ? <CrosswordStats /> : null}
      {cluesOpen ? <CrosswordClues /> : null}
    </div>
  );
}
