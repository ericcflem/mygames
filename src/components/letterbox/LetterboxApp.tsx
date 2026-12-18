import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useLetterbox } from "@/game/letterbox-store";
import { LetterboxBoard } from "./LetterboxBoard";
import { LetterboxHelp, LetterboxMenu, LetterboxOver, LetterboxPause, LetterboxStats } from "./LetterboxMenu";
import { LetterboxToolBar, LetterboxTopBar } from "./LetterboxHud";

export function LetterboxApp() {
  const phase = useLetterbox((s) => s.phase);
  const helpOpen = useLetterbox((s) => s.helpOpen);
  const statsOpen = useLetterbox((s) => s.statsOpen);
  const pause = useLetterbox((s) => s.pause);
  const resume = useLetterbox((s) => s.resume);
  const tap = useLetterbox((s) => s.tap);
  const dropLast = useLetterbox((s) => s.dropLast);
  const submit = useLetterbox((s) => s.submit);
  const setHelpOpen = useLetterbox((s) => s.setHelpOpen);
  const setStatsOpen = useLetterbox((s) => s.setStatsOpen);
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
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        dropLast();
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        tap(e.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen, tap, dropLast, submit]);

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
          <LetterboxMenu />
        ) : (
          <>
            <LetterboxTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <LetterboxBoard />
            </div>
            <LetterboxToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <LetterboxPause /> : null}
      {phase === "won" ? <LetterboxOver /> : null}
      {helpOpen ? <LetterboxHelp /> : null}
      {statsOpen ? <LetterboxStats /> : null}
    </div>
  );
}
