import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useWordFind } from "@/game/wordfind-store";
import { WordFindBoard } from "./WordFindBoard";
import { WordFindHelp, WordFindMenu, WordFindOver, WordFindPause, WordFindStats } from "./WordFindMenu";
import { WordFindToolBar, WordFindTopBar } from "./WordFindHud";

export function WordFindApp() {
  const phase = useWordFind((s) => s.phase);
  const helpOpen = useWordFind((s) => s.helpOpen);
  const statsOpen = useWordFind((s) => s.statsOpen);
  const pause = useWordFind((s) => s.pause);
  const resume = useWordFind((s) => s.resume);
  const tick = useWordFind((s) => s.tick);
  const setHelpOpen = useWordFind((s) => s.setHelpOpen);
  const setStatsOpen = useWordFind((s) => s.setStatsOpen);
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
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen]);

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
          <WordFindMenu />
        ) : (
          <>
            <WordFindTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <WordFindBoard />
            </div>
            <WordFindToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <WordFindPause /> : null}
      {phase === "won" ? <WordFindOver /> : null}
      {helpOpen ? <WordFindHelp /> : null}
      {statsOpen ? <WordFindStats /> : null}
    </div>
  );
}
