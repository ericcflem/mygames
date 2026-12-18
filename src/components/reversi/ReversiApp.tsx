import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useReversi } from "@/game/reversi-store";
import { ReversiBoard } from "./ReversiBoard";
import { ReversiHelp, ReversiMenu, ReversiOver, ReversiPause, ReversiStats } from "./ReversiMenu";
import { ReversiToolBar, ReversiTopBar } from "./ReversiHud";

export function ReversiApp() {
  const phase = useReversi((s) => s.phase);
  const helpOpen = useReversi((s) => s.helpOpen);
  const statsOpen = useReversi((s) => s.statsOpen);
  const pause = useReversi((s) => s.pause);
  const resume = useReversi((s) => s.resume);
  const setHelpOpen = useReversi((s) => s.setHelpOpen);
  const setStatsOpen = useReversi((s) => s.setStatsOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (helpOpen) setHelpOpen(false);
      else if (statsOpen) setStatsOpen(false);
      else if (phase === "playing") pause();
      else if (phase === "paused") resume();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen]);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  const over = phase === "won" || phase === "lost" || phase === "draw";

  return (
    <div className="felt-table relative h-dvh overflow-hidden text-ivory" data-theme={tableTheme} data-face={tileFace}>
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        {phase === "menu" ? (
          <ReversiMenu />
        ) : (
          <>
            <ReversiTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <ReversiBoard />
            </div>
            <ReversiToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <ReversiPause /> : null}
      {over ? <ReversiOver /> : null}
      {helpOpen ? <ReversiHelp /> : null}
      {statsOpen ? <ReversiStats /> : null}
    </div>
  );
}
