import { useEffect } from "react";
import { QuartetsBoard } from "./QuartetsBoard";
import { QuartetsTopBar } from "./QuartetsHud";
import { QuartetsHelp, QuartetsMenu, QuartetsPause, QuartetsStats } from "./QuartetsMenu";
import { unlockAudio } from "@/game/audio";
import { useQuartets } from "@/game/quartets-store";
import { hydrateMute, useGame } from "@/game/store";

export function QuartetsApp() {
  const phase = useQuartets((s) => s.phase);
  const helpOpen = useQuartets((s) => s.helpOpen);
  const statsOpen = useQuartets((s) => s.statsOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
  }, []);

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
          <QuartetsMenu />
        ) : (
          <>
            <QuartetsTopBar />
            <QuartetsBoard />
            {phase === "paused" ? <QuartetsPause /> : null}
          </>
        )}
      </div>
      {helpOpen ? <QuartetsHelp /> : null}
      {statsOpen ? <QuartetsStats /> : null}
    </div>
  );
}
