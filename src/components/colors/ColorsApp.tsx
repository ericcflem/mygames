import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { useColors } from "@/game/fourcolors-store";
import { hydrateMute, useGame } from "@/game/store";
import { ColorsBoard } from "./ColorsBoard";
import { ColorsToolBar, ColorsTopBar } from "./ColorsHud";
import { ColorsHelp, ColorsMenu, ColorsOver, ColorsPause, ColorsStats } from "./ColorsMenu";
import { preloadFourArt } from "./FourCard";

export function ColorsApp() {
  const phase = useColors((s) => s.phase);
  const helpOpen = useColors((s) => s.helpOpen);
  const statsOpen = useColors((s) => s.statsOpen);
  const pause = useColors((s) => s.pause);
  const resume = useColors((s) => s.resume);
  const setHelpOpen = useColors((s) => s.setHelpOpen);
  const setStatsOpen = useColors((s) => s.setStatsOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
    preloadFourArt();
    const n = useGame.getState().records.colors.players;
    useColors.setState({ players: n });
  }, []);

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
          <ColorsMenu />
        ) : (
          <>
            <ColorsTopBar />
            <div className="relative isolate min-h-0 flex-1 overflow-hidden">
              <ColorsBoard />
              {phase === "over" ? <ColorsOver /> : null}
            </div>
            <ColorsToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <ColorsPause /> : null}
      {helpOpen ? <ColorsHelp /> : null}
      {statsOpen ? <ColorsStats /> : null}
    </div>
  );
}
