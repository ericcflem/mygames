import { useEffect } from "react";
import { CODE_COLORS } from "@/game/code";
import { useCode } from "@/game/code-store";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { CodeBoard } from "./CodeBoard";
import { CodeHelp, CodeMenu, CodeOver, CodePause, CodeStatsOverlay } from "./CodeMenu";
import { CodeToolBar, CodeTopBar } from "./CodeHud";

export function CodeApp() {
  const phase = useCode((s) => s.phase);
  const helpOpen = useCode((s) => s.helpOpen);
  const statsOpen = useCode((s) => s.statsOpen);
  const pause = useCode((s) => s.pause);
  const resume = useCode((s) => s.resume);
  const pushPeg = useCode((s) => s.pushPeg);
  const backspace = useCode((s) => s.backspace);
  const submit = useCode((s) => s.submit);
  const setHelpOpen = useCode((s) => s.setHelpOpen);
  const setStatsOpen = useCode((s) => s.setStatsOpen);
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
        backspace();
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= CODE_COLORS) {
        e.preventDefault();
        pushPeg(n - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, pushPeg, backspace, submit, setHelpOpen, setStatsOpen]);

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
          <CodeMenu />
        ) : (
          <>
            <CodeTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <CodeBoard />
            </div>
            <CodeToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <CodePause /> : null}
      {phase === "won" ? <CodeOver won /> : null}
      {phase === "lost" ? <CodeOver won={false} /> : null}
      {helpOpen ? <CodeHelp /> : null}
      {statsOpen ? <CodeStatsOverlay /> : null}
    </div>
  );
}
