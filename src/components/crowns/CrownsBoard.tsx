import { useRef } from "react";
import { conflictCells } from "@/game/crowns";
import { useCrowns } from "@/game/crowns-store";
import { cn } from "@/lib/utils";

function CrownMark() {
  return (
    <svg viewBox="0 0 24 24" className="crowns-mark" aria-hidden>
      <path
        d="M4 17.5h16v1.8H4v-1.8Zm1.2-2.2 3.3-7.4 3.1 4.6 3.4-6.2 4.2 9H5.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CrossMark() {
  return (
    <svg viewBox="0 0 24 24" className="crowns-x" aria-hidden>
      <path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function edgeOf(n: number, regions: number[], i: number): { n: 1 | 2; e: 1 | 2; s: 1 | 2; w: 1 | 2 } {
  const r = Math.floor(i / n);
  const c = i % n;
  const id = regions[i]!;
  return {
    n: r === 0 || regions[i - n] !== id ? 2 : 1,
    e: c === n - 1 || regions[i + 1] !== id ? 2 : 1,
    s: r === n - 1 || regions[i + n] !== id ? 2 : 1,
    w: c === 0 || regions[i - 1] !== id ? 2 : 1,
  };
}

const PREVIEW_HUES = [0, 0, 1, 2, 3, 1, 1, 2, 3, 4, 2, 2, 5, 4, 4, 2];

export function CrownsPreview({ compact }: { compact?: boolean } = {}) {
  const crown = 5;
  return (
    <div className={cn("crowns-preview", compact && "is-compact")} aria-hidden>
      {PREVIEW_HUES.map((h, i) => {
        const edge = edgeOf(4, PREVIEW_HUES, i);
        return (
          <span key={i} className="crowns-cell" data-hue={h} data-n={edge.n} data-e={edge.e} data-s={edge.s} data-w={edge.w}>
            {i === crown ? <CrownMark /> : i === 2 || i === 10 ? <CrossMark /> : null}
          </span>
        );
      })}
    </div>
  );
}

const DOUBLE_MS = 350;

export function CrownsBoard() {
  const puzzle = useCrowns((s) => s.puzzle);
  const marks = useCrowns((s) => s.marks);
  const phase = useCrowns((s) => s.phase);
  const hinted = useCrowns((s) => s.hinted);
  const n = puzzle.n;
  const bad = conflictCells(n, puzzle.regions, marks);
  const boardRef = useRef<HTMLDivElement>(null);
  const hold = useRef<{ id: number; t: number; x: number; y: number } | null>(null);
  const drag = useRef<{ id: number; start: number; painted: boolean; x: number; y: number } | null>(null);
  const skipTap = useRef(false);
  const skipClick = useRef(false);
  const lastTap = useRef<{ i: number; at: number } | null>(null);

  function cellAt(clientX: number, clientY: number): number {
    const board = boardRef.current;
    if (!board) return -1;
    const rect = board.getBoundingClientRect();
    const cs = getComputedStyle(board);
    const left = rect.left + parseFloat(cs.borderLeftWidth);
    const top = rect.top + parseFloat(cs.borderTopWidth);
    const w = rect.width - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    const h = rect.height - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth);
    if (w <= 0 || h <= 0) return -1;
    const x = clientX - left;
    const y = clientY - top;
    if (x < 0 || y < 0 || x >= w || y >= h) return -1;
    const c = Math.min(n - 1, Math.floor((x / w) * n));
    const r = Math.min(n - 1, Math.floor((y / h) * n));
    return r * n + c;
  }

  function clearHold() {
    if (hold.current) {
      window.clearTimeout(hold.current.t);
      hold.current = null;
    }
  }

  function onDown(e: React.PointerEvent) {
    if (phase !== "playing") return;
    const i = cellAt(e.clientX, e.clientY);
    if (i < 0) return;
    skipClick.current = true;
    if (e.button === 2) {
      e.preventDefault();
      useCrowns.getState().plant(i);
      skipTap.current = true;
      return;
    }
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const now = performance.now();
    const last = lastTap.current;
    if (last && last.i === i && now - last.at <= DOUBLE_MS) {
      lastTap.current = null;
      skipTap.current = true;
      useCrowns.getState().plant(i);
      return;
    }
    skipTap.current = false;
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* pointer already released */ }
    const t = window.setTimeout(() => {
      if (hold.current?.id !== e.pointerId) return;
      useCrowns.getState().plant(i);
      skipTap.current = true;
      lastTap.current = null;
      hold.current = null;
    }, 420);
    hold.current = { id: e.pointerId, t, x: e.clientX, y: e.clientY };
    drag.current = { id: e.pointerId, start: i, painted: false, x: e.clientX, y: e.clientY };
  }

  function onMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) <= 12) return;
    clearHold();
    lastTap.current = null;
    if (skipTap.current) return;
    if (!d.painted) {
      useCrowns.getState().beginStroke();
      useCrowns.getState().paintEmpty(d.start);
      d.painted = true;
    }
    const i = cellAt(e.clientX, e.clientY);
    if (i >= 0) useCrowns.getState().paintEmpty(i);
  }

  function onUp(e: React.PointerEvent) {
    const d = drag.current;
    if (d && d.id === e.pointerId) drag.current = null;
    else if (d) return;
    clearHold();
    useCrowns.getState().endStroke();
    if (phase !== "playing") return;
    if (e.button === 2) return;
    if (skipTap.current) {
      skipTap.current = false;
      lastTap.current = null;
      return;
    }
    if (d?.painted) return;
    const i = d?.start ?? cellAt(e.clientX, e.clientY);
    if (i < 0) return;
    lastTap.current = { i, at: performance.now() };
    useCrowns.getState().tap(i);
  }

  function onClickCell(i: number) {
    if (skipClick.current) {
      skipClick.current = false;
      return;
    }
    if (phase !== "playing") return;
    useCrowns.getState().tap(i);
  }

  return (
    <div className="flex h-full min-h-0 items-center justify-center px-3 py-2">
      <div
        ref={boardRef}
        className="crowns-board"
        style={{
          gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${n}, minmax(0, 1fr))`,
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        {marks.map((mark, i) => {
          const edge = edgeOf(n, puzzle.regions, i);
          return (
            <button
              key={i}
              type="button"
              className={cn(
                "crowns-cell",
                mark === 2 && "is-crown",
                mark === 1 && "is-x",
                hinted === i && "is-hint",
                bad.has(i) && "is-bad",
              )}
              data-hue={puzzle.regions[i]}
              data-n={edge.n}
              data-e={edge.e}
              data-s={edge.s}
              data-w={edge.w}
              aria-label={
                mark === 2 ? "Crown" : mark === 1 ? "Blocked" : `Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}`
              }
              onClick={() => onClickCell(i)}
              disabled={phase !== "playing"}
            >
              {mark === 2 ? <CrownMark /> : mark === 1 ? <CrossMark /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
