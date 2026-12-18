import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useWord } from "@/game/word-store";
import { WordBoard } from "./WordBoard";
import { WordHelp, WordMenu, WordOver, WordPause, WordStatsOverlay } from "./WordMenu";
import { WordToolBar, WordTopBar } from "./WordHud";

export function WordApp() {
  const phase = useWord((s) => s.phase);
  const helpOpen = useWord((s) => s.helpOpen);
  const statsOpen = useWord((s) => s.statsOpen);
  const pause = useWord((s) => s.pause);
  const resume = useWord((s) => s.resume);
  const typeLetter = useWord((s) => s.typeLetter);
  const backspace = useWord((s) => s.backspace);
  const setCursor = useWord((s) => s.setCursor);
  const cursor = useWord((s) => s.cursor);
  const submit = useWord((s) => s.submit);
  const setHelpOpen = useWord((s) => s.setHelpOpen);
  const setStatsOpen = useWord((s) => s.setStatsOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (helpOpen) {
          setHelpOpen(false);
          return;
        }
        if (statsOpen) {
          setStatsOpen(false);
          return;
        }
        if (phase === "playing") pause();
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
        backspace();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCursor(cursor - 1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setCursor(cursor + 1);
        return;
      }
      if (e.key.length === 1) typeLetter(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, typeLetter, backspace, setCursor, cursor, submit, setHelpOpen, setStatsOpen]);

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
    <div
      className="felt-table relative h-dvh overflow-hidden text-ivory"
      data-theme={tableTheme}
      data-face={tileFace}
    >
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        {phase === "menu" ? (
          <WordMenu />
        ) : (
          <>
            <WordTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <WordBoard />
            </div>
            <WordToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <WordPause /> : null}
      {phase === "won" ? <WordOver won /> : null}
      {phase === "lost" ? <WordOver won={false} /> : null}
      {helpOpen ? <WordHelp /> : null}
      {statsOpen ? <WordStatsOverlay /> : null}
    </div>
  );
}
