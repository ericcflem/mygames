import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { hydrateMute, useGame } from "@/game/store";
import { useKlondike } from "@/game/klondike-store";
import { KlondikeBoard } from "./KlondikeBoard";
import { preloadCardArt } from "./PlayingCard";
import { SolitaireHelp, SolitaireMenu, SolitairePause, SolitaireWin } from "./SolitaireMenu";
import { SolitaireToolBar, SolitaireTopBar } from "./SolitaireHud";

export function SolitaireApp() {
  const phase = useKlondike((s) => s.phase);
  const helpOpen = useKlondike((s) => s.helpOpen);
  const tick = useKlondike((s) => s.tick);
  const pause = useKlondike((s) => s.pause);
  const resume = useKlondike((s) => s.resume);
  const hint = useKlondike((s) => s.hint);
  const undo = useKlondike((s) => s.undo);
  const setHelpOpen = useKlondike((s) => s.setHelpOpen);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
    preloadCardArt();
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
      if (document.visibilityState === "hidden") useKlondike.getState().saveContinue();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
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
          <SolitaireMenu />
        ) : (
          <>
            <SolitaireTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <KlondikeBoard />
            </div>
            <SolitaireToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <SolitairePause /> : null}
      {phase === "won" ? <SolitaireWin /> : null}
      {helpOpen ? <SolitaireHelp /> : null}
    </div>
  );
}
