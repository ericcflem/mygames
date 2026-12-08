import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useGame } from "@/game/store";
import { useTangle } from "@/game/tangle-store";
import { AllGames } from "../shell/GameNav";
import { TanglePreview } from "./TangleBoard";

function Panel({ children }: { children: ReactNode }) {
  return <div className="flex w-full max-w-md flex-col items-center px-5 py-6">{children}</div>;
}

function GhostButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 w-full items-center justify-center rounded-md px-5 text-sm font-medium text-muted-strong ring-1 ring-ivory/25 transition-colors duration-150 hover:bg-ivory/10"
    >
      {children}
    </button>
  );
}

function SolidButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-12 w-full items-center justify-center rounded-md bg-ivory px-5 font-medium text-ink transition-opacity duration-150 hover:opacity-90"
    >
      {children}
    </button>
  );
}

export function TangleMenu() {
  const start = useTangle((s) => s.start);
  const resume = useTangle((s) => s.resume);
  const setHelpOpen = useTangle((s) => s.setHelpOpen);
  const saved = useGame((s) => s.records.tangle);
  const best = saved?.best ?? null;
  const canContinue = Boolean(saved?.continue);
  return (
    <div className="h-full min-h-0 overflow-y-auto px-6">
      <div className="rise-in mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <AllGames />
        <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-ivory">Tangle</h1>
        <p className="mt-1 font-display text-lg text-muted-strong">Build one continuous path</p>
        <div className="my-5">
          <TanglePreview />
        </div>
        {best != null ? <p className="mb-3 text-sm text-muted tabular-nums">Best {best}</p> : null}
        {canContinue ? (
          <>
            <SolidButton onClick={resume}>Continue</SolidButton>
            <div className="mt-2 w-full"><GhostButton onClick={start}>New game</GhostButton></div>
          </>
        ) : (
          <SolidButton onClick={start}>New game</SolidButton>
        )}
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="mt-2 inline-flex min-h-11 items-center px-3 text-sm text-muted-strong transition-colors duration-150 hover:text-ivory"
        >
          How to play
        </button>
      </div>
    </div>
  );
}

export function TangleHelp() {
  const setHelpOpen = useTangle((s) => s.setHelpOpen);
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">How to play</h2>
        <ol className="mt-4 mb-6 list-decimal space-y-3 pl-5 text-left text-sm leading-relaxed text-muted-strong">
          <li>The bright line is the path you are extending. The outlined hex is the only place the next tile can go.</li>
          <li>Rotate until the tile’s curves lead somewhere useful, then place it. Left and right arrows or the wheel turn it. On a phone, tap the board to set the tile down. Tap the left side of the screen, outside the board, to turn it counter-clockwise, and the right side to turn it clockwise. Space or Enter also sets it down.</li>
          <li>A spare tile sits at the lower left. It is not the next tile. Press S, or tap the spare, to trade it with the one you’re about to play. After you place, the next tile still comes from the queue, and the spare stays put until you use it.</li>
          <li>The path can wind back through tiles already on the board. Each new stretch is a point, so a long snake scores more than a short step.</li>
          <li>The run ends if the line hits the outer wall, comes back to the center, or loops onto a way it already took.</li>
        </ol>
        <GhostButton onClick={() => setHelpOpen(false)}>Close</GhostButton>
      </Panel>
    </div>
  );
}

export function TangleTouchHint({ onDone }: { onDone: () => void }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-felt-deep/70 p-4 backdrop-blur-sm">
      <Panel>
        <h2 className="font-display text-2xl text-ivory">On a phone</h2>
        <ul className="mt-4 mb-6 list-disc space-y-3 pl-5 text-left text-sm leading-relaxed text-muted-strong">
          <li>Tap anywhere on the board to set the tile down.</li>
          <li>Tap the left side of the screen, outside the board, to turn it counter-clockwise.</li>
          <li>Tap the right side, outside the board, to turn it clockwise.</li>
          <li>Tap the spare at the lower left to swap.</li>
        </ul>
        <SolidButton onClick={onDone}>Got it</SolidButton>
      </Panel>
    </div>
  );
}

function boardFoot(): { left: number; width: number; bottom: number } | null {
  const host = document.querySelector(".tg-stage");
  const walls = document.querySelectorAll(".tg-wall");
  if (!(host instanceof HTMLElement) || walls.length === 0) return null;
  const hostBox = host.getBoundingClientRect();
  let left = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  walls.forEach((el) => {
    const box = el.getBoundingClientRect();
    left = Math.min(left, box.left);
    right = Math.max(right, box.right);
    bottom = Math.max(bottom, box.bottom);
  });
  const edgeLeft = Math.max(hostBox.left, left);
  const edgeRight = Math.min(hostBox.right, right);
  return {
    left: edgeLeft - hostBox.left,
    width: Math.max(0, edgeRight - edgeLeft),
    bottom: Math.max(0, hostBox.bottom - bottom),
  };
}

export function TangleOver() {
  const start = useTangle((s) => s.start);
  const backToMenu = useTangle((s) => s.backToMenu);
  const score = useTangle((s) => s.score);
  const longest = useTangle((s) => s.longestPath);
  const placements = useTangle((s) => s.placements);
  const [foot, setFoot] = useState<ReturnType<typeof boardFoot>>(null);

  useLayoutEffect(() => {
    const measure = () => setFoot(boardFoot());
    measure();
    const ro = new ResizeObserver(measure);
    const stage = document.querySelector(".tg-stage");
    const svg = document.querySelector(".tg-board");
    if (stage) ro.observe(stage);
    if (svg) ro.observe(svg);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div className="tg-stage pointer-events-none absolute inset-0 z-30">
      <div
        className="look-sheet tg-over pointer-events-auto absolute rounded-md px-5 py-6 shadow-tile ring-1 ring-ivory/10"
        style={foot ? { left: foot.left, width: foot.width, bottom: foot.bottom } : { visibility: "hidden" }}
      >
        <h2 className="text-center font-display text-lg leading-tight text-ivory">Game Over</h2>
        <p className="mt-2 text-center font-sans text-base font-semibold tabular-nums text-ivory">Score {score}</p>
        <p className="mt-1 text-center text-xs text-muted tabular-nums">
          {placements} tiles · longest stretch {longest}
        </p>
        <div className="tg-over-actions">
          <button
            type="button"
            onClick={start}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-ivory px-3 text-sm font-medium text-ink transition-opacity duration-150 hover:opacity-90"
          >
            Play again
          </button>
          <button
            type="button"
            onClick={backToMenu}
            className="inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-medium text-ivory/90 ring-1 ring-ivory/25 transition-colors duration-150 hover:bg-ivory/10"
          >
            Game menu
          </button>
        </div>
      </div>
    </div>
  );
}
