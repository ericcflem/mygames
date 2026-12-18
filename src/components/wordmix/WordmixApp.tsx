import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useWordmix } from "@/game/wordmix-store";
import { WordmixBoard } from "./WordmixBoard";
import { WordmixHelp, WordmixMenu, WordmixOver, WordmixPause, WordmixStats } from "./WordmixMenu";
import { WordmixToolBar, WordmixTopBar } from "./WordmixHud";

export function WordmixApp() {
  const phase = useWordmix((s) => s.phase);
  const helpOpen = useWordmix((s) => s.helpOpen);
  const statsOpen = useWordmix((s) => s.statsOpen);
  const pause = useWordmix((s) => s.pause);
  const resume = useWordmix((s) => s.resume);
  const typeLetter = useWordmix((s) => s.typeLetter);
  const dropLast = useWordmix((s) => s.dropLast);
  const endTrail = useWordmix((s) => s.endTrail);
  const setHelpOpen = useWordmix((s) => s.setHelpOpen);
  const setStatsOpen = useWordmix((s) => s.setStatsOpen);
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
        endTrail();
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        dropLast();
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        typeLetter(e.key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen, typeLetter, dropLast, endTrail]);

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
          <WordmixMenu />
        ) : (
          <>
            <WordmixTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <WordmixBoard />
            </div>
            <WordmixToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <WordmixPause /> : null}
      {phase === "won" ? <WordmixOver /> : null}
      {helpOpen ? <WordmixHelp /> : null}
      {statsOpen ? <WordmixStats /> : null}
    </div>
  );
}
