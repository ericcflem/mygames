import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useTripeaks } from "@/game/tripeaks-store";
import { TripeaksBoard } from "./TripeaksBoard";
import { TripeaksHelp, TripeaksMenu, TripeaksOver, TripeaksPause } from "./TripeaksMenu";
import { TripeaksToolBar, TripeaksTopBar } from "./TripeaksHud";
import { preloadCardArt } from "../solitaire/PlayingCard";

export function TripeaksApp() {
  const phase = useTripeaks((s) => s.phase);
  const helpOpen = useTripeaks((s) => s.helpOpen);
  const tick = useTripeaks((s) => s.tick);
  const pause = useTripeaks((s) => s.pause);
  const resume = useTripeaks((s) => s.resume);
  const hint = useTripeaks((s) => s.hint);
  const undo = useTripeaks((s) => s.undo);
  const setHelpOpen = useTripeaks((s) => s.setHelpOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
    preloadCardArt();
    const layout = useGame.getState().records.activeGame === "revpeaks" ? "reverse" : "classic";
    const s = useTripeaks.getState();
    if (s.state && s.state.layout !== layout) {
      useTripeaks.setState({ phase: "menu", state: null, hinted: null, helpOpen: false });
    }
  }, []);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [tick]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (helpOpen) {
          setHelpOpen(false);
          return;
        }
        if (phase === "playing") pause();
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
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") useTripeaks.getState().saveContinue();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  return (
    <div className="felt-table relative h-dvh overflow-hidden text-ivory" data-theme={tableTheme} data-face={tileFace}>
      <div className="felt-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex h-full min-h-0 flex-col">
        {phase === "menu" ? (
          <TripeaksMenu />
        ) : (
          <>
            <TripeaksTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <TripeaksBoard />
            </div>
            <TripeaksToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <TripeaksPause /> : null}
      {phase === "won" ? <TripeaksOver won /> : null}
      {phase === "stuck" ? <TripeaksOver won={false} /> : null}
      {helpOpen ? <TripeaksHelp /> : null}
    </div>
  );
}
