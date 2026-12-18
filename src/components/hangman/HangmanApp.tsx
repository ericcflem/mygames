import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useHangman } from "@/game/hangman-store";
import { HangmanBoard } from "./HangmanBoard";
import { HangmanHelp, HangmanMenu, HangmanOver, HangmanPause, HangmanStats } from "./HangmanMenu";
import { HangmanToolBar, HangmanTopBar } from "./HangmanHud";

export function HangmanApp() {
  const phase = useHangman((s) => s.phase);
  const helpOpen = useHangman((s) => s.helpOpen);
  const statsOpen = useHangman((s) => s.statsOpen);
  const pause = useHangman((s) => s.pause);
  const resume = useHangman((s) => s.resume);
  const guess = useHangman((s) => s.guess);
  const setHelpOpen = useHangman((s) => s.setHelpOpen);
  const setStatsOpen = useHangman((s) => s.setStatsOpen);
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
      if (e.key.length === 1) guess(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, guess, setHelpOpen, setStatsOpen]);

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
          <HangmanMenu />
        ) : (
          <>
            <HangmanTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <HangmanBoard />
            </div>
            <HangmanToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <HangmanPause /> : null}
      {phase === "won" ? <HangmanOver won /> : null}
      {phase === "lost" ? <HangmanOver won={false} /> : null}
      {helpOpen ? <HangmanHelp /> : null}
      {statsOpen ? <HangmanStats /> : null}
    </div>
  );
}
