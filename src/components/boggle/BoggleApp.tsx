import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { warmBoggle } from "@/game/boggle";
import { useBoggle } from "@/game/boggle-store";
import { hydrateMute, useGame } from "@/game/store";
import { BoggleBoard } from "./BoggleBoard";
import { BoggleHelp, BoggleMenu, BoggleOver, BogglePause, BoggleStats } from "./BoggleMenu";
import { BoggleToolBar, BoggleTopBar } from "./BoggleHud";

export function BoggleApp() {
  const phase = useBoggle((s) => s.phase);
  const helpOpen = useBoggle((s) => s.helpOpen);
  const statsOpen = useBoggle((s) => s.statsOpen);
  const pause = useBoggle((s) => s.pause);
  const resume = useBoggle((s) => s.resume);
  const type = useBoggle((s) => s.type);
  const erase = useBoggle((s) => s.erase);
  const submit = useBoggle((s) => s.submit);
  const setHelpOpen = useBoggle((s) => s.setHelpOpen);
  const setStatsOpen = useBoggle((s) => s.setStatsOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
    warmBoggle();
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    let last = performance.now();
    let id = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      useBoggle.getState().tick(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [phase]);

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
        erase();
        return;
      }
      if (e.repeat) return;
      if (e.key.length === 1) type(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, type, erase, submit, setHelpOpen, setStatsOpen]);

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
          <BoggleMenu />
        ) : (
          <>
            <BoggleTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <BoggleBoard />
            </div>
            <BoggleToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <BogglePause /> : null}
      {phase === "over" ? <BoggleOver /> : null}
      {helpOpen ? <BoggleHelp /> : null}
      {statsOpen ? <BoggleStats /> : null}
    </div>
  );
}
