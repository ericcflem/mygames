import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useWordchain } from "@/game/wordchain-store";
import { WordchainBoard } from "./WordchainBoard";
import { WordchainHelp, WordchainMenu, WordchainOver, WordchainPause, WordchainStats } from "./WordchainMenu";
import { WordchainToolBar, WordchainTopBar } from "./WordchainHud";

export function WordchainApp() {
  const phase = useWordchain((s) => s.phase);
  const helpOpen = useWordchain((s) => s.helpOpen);
  const statsOpen = useWordchain((s) => s.statsOpen);
  const pause = useWordchain((s) => s.pause);
  const resume = useWordchain((s) => s.resume);
  const tap = useWordchain((s) => s.tap);
  const dropLast = useWordchain((s) => s.dropLast);
  const submit = useWordchain((s) => s.submit);
  const setHelpOpen = useWordchain((s) => s.setHelpOpen);
  const setStatsOpen = useWordchain((s) => s.setStatsOpen);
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
          <WordchainMenu />
        ) : (
          <>
            <WordchainTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <WordchainBoard />
            </div>
            <WordchainToolBar />
          </>
        )}
      </div>
      {helpOpen ? <WordchainHelp /> : null}
      {statsOpen ? <WordchainStats /> : null}
      {phase === "paused" ? <WordchainPause /> : null}
      {phase === "won" ? <WordchainOver /> : null}
    </div>
  );
}
