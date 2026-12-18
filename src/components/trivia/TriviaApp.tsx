import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useTrivia } from "@/game/trivia-store";
import { TriviaBoard } from "./TriviaBoard";
import { TriviaCatPicker, TriviaHelp, TriviaMenu, TriviaOver, TriviaPause, TriviaStatsOverlay } from "./TriviaMenu";
import { TriviaToolBar, TriviaTopBar } from "./TriviaHud";

export function TriviaApp() {
  const phase = useTrivia((s) => s.phase);
  const helpOpen = useTrivia((s) => s.helpOpen);
  const statsOpen = useTrivia((s) => s.statsOpen);
  const picked = useTrivia((s) => s.picked);
  const pause = useTrivia((s) => s.pause);
  const resume = useTrivia((s) => s.resume);
  const pick = useTrivia((s) => s.pick);
  const next = useTrivia((s) => s.next);
  const setHelpOpen = useTrivia((s) => s.setHelpOpen);
  const setStatsOpen = useTrivia((s) => s.setStatsOpen);
  const catOpen = useTrivia((s) => s.catOpen);
  const setCatOpen = useTrivia((s) => s.setCatOpen);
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
        else if (catOpen) setCatOpen(false);
        else if (phase === "playing") pause();
        else if (phase === "paused") resume();
        return;
      }
      if (phase !== "playing" || helpOpen || statsOpen || catOpen) return;
      if (e.key === "Enter") {
        e.preventDefault();
        next();
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= 4) {
        e.preventDefault();
        pick(n - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, catOpen, picked, pause, resume, pick, next, setHelpOpen, setStatsOpen, setCatOpen]);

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
          <TriviaMenu />
        ) : (
          <>
            <TriviaTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <TriviaBoard />
            </div>
            <TriviaToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <TriviaPause /> : null}
      {phase === "won" ? <TriviaOver /> : null}
      {helpOpen ? <TriviaHelp /> : null}
      {statsOpen ? <TriviaStatsOverlay /> : null}
      {catOpen ? <TriviaCatPicker /> : null}
    </div>
  );
}
