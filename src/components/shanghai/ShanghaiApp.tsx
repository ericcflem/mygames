import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { useShanghai } from "@/game/shanghai-store";
import { hydrateMute, useGame } from "@/game/store";
import { preloadClassicTiles } from "../game/TileFace";
import { ShanghaiBoard } from "./ShanghaiBoard";
import { ShanghaiHelp, ShanghaiMenu, ShanghaiOver, ShanghaiPause } from "./ShanghaiMenu";
import { ShanghaiToolBar, ShanghaiTopBar } from "./ShanghaiHud";

export function ShanghaiApp() {
  const phase = useShanghai((s) => s.phase);
  const helpOpen = useShanghai((s) => s.helpOpen);
  const pause = useShanghai((s) => s.pause);
  const resume = useShanghai((s) => s.resume);
  const setHelpOpen = useShanghai((s) => s.setHelpOpen);
  const hint = useShanghai((s) => s.hint);
  const undo = useShanghai((s) => s.undo);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
    preloadClassicTiles();
    useShanghai.setState({ layout: useGame.getState().records.shanghai.layout });
  }, []);

  useEffect(() => {
    let last = performance.now();
    let id = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      useShanghai.getState().tick(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (helpOpen) setHelpOpen(false);
        else if (phase === "playing") pause();
        else if (phase === "paused") resume();
        return;
      }
      if (phase !== "playing" || helpOpen) return;
      if (e.key === "h" || e.key === "H") hint();
      if (e.key === "z" || e.key === "Z") undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, pause, resume, hint, undo, setHelpOpen]);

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
          <ShanghaiMenu />
        ) : (
          <>
            <ShanghaiTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <ShanghaiBoard />
            </div>
            <ShanghaiToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <ShanghaiPause /> : null}
      {phase === "won" ? <ShanghaiOver /> : null}
      {helpOpen ? <ShanghaiHelp /> : null}
    </div>
  );
}
