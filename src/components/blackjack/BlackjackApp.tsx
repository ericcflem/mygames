import { useEffect } from "react";
import { unlockAudio } from "@/game/audio";
import { useBlackjack } from "@/game/blackjack-store";
import { hydrateMute, useGame } from "@/game/store";
import { preloadCardArt } from "../solitaire/PlayingCard";
import { BlackjackBoard } from "./BlackjackBoard";
import { BlackjackBroke, BlackjackHelp, BlackjackMenu, BlackjackPause, BlackjackStatsOverlay } from "./BlackjackMenu";
import { BlackjackToolBar, BlackjackTopBar } from "./BlackjackHud";

export function BlackjackApp() {
  const phase = useBlackjack((s) => s.phase);
  const helpOpen = useBlackjack((s) => s.helpOpen);
  const statsOpen = useBlackjack((s) => s.statsOpen);
  const pause = useBlackjack((s) => s.pause);
  const resume = useBlackjack((s) => s.resume);
  const setHelpOpen = useBlackjack((s) => s.setHelpOpen);
  const setStatsOpen = useBlackjack((s) => s.setStatsOpen);
  const tablePhase = useBlackjack((s) => s.table.phase);
  const tableTheme = useGame((s) => s.records.tableTheme);
  const tileFace = useGame((s) => s.records.tileFace);

  useEffect(() => {
    hydrateMute();
    preloadCardArt();
  }, []);

  useEffect(() => {
    let last = performance.now();
    let id = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      useBlackjack.getState().tick(dt);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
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
      const st = useBlackjack.getState();
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (tablePhase === "bet" || tablePhase === "settle") st.dealHand();
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "h") st.hit();
      if (k === "s") st.stand();
      if (k === "d") st.double();
      if (k === "p") st.split();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, helpOpen, statsOpen, pause, resume, setHelpOpen, setStatsOpen, tablePhase]);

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
          <BlackjackMenu />
        ) : (
          <>
            <BlackjackTopBar />
            <div className="relative isolate min-h-0 flex-1">
              <BlackjackBoard />
            </div>
            <BlackjackToolBar />
          </>
        )}
      </div>
      {phase === "paused" ? <BlackjackPause /> : null}
      {phase === "broke" ? <BlackjackBroke /> : null}
      {helpOpen ? <BlackjackHelp /> : null}
      {statsOpen ? <BlackjackStatsOverlay /> : null}
    </div>
  );
}
