import { useRef } from "react";
import { useMines } from "@/game/mines-store";
import { cn } from "@/lib/utils";

export function MinesPreview({ compact }: { compact?: boolean } = {}) {
  const n = compact ? 18 : 24;
  const cells = [
    { k: "c", t: "" },
    { k: "n", t: "1" },
    { k: "c", t: "" },
    { k: "n", t: "2" },
    { k: "f", t: "" },
    { k: "n", t: "1" },
    { k: "c", t: "" },
    { k: "m", t: "" },
    { k: "c", t: "" },
  ];
  return (
    <div className="mines-preview" style={{ width: n * 3 + 4, height: n * 3 + 4 }} aria-hidden>
      {cells.map((cell, i) => (
        <span key={i} className={cn("mines-cell", `is-${cell.k}`)} data-n={cell.t || undefined}>
          {cell.k === "n" ? cell.t : cell.k === "f" ? "⚑" : cell.k === "m" ? "●" : ""}
        </span>
      ))}
    </div>
  );
}

export function MinesBoard() {
  const board = useMines((s) => s.board);
  const boom = useMines((s) => s.boom);
  const phase = useMines((s) => s.phase);
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const hold = useRef<{ id: number; t: number; x: number; y: number } | null>(null);
  const skip = useRef(false);

  function clearHold() {
    if (hold.current) {
      window.clearTimeout(hold.current.t);
      hold.current = null;
    }
  }

  function onDown(e: React.PointerEvent, r: number, c: number) {
    if (phase !== "playing") return;
    if (e.button === 2) {
      e.preventDefault();
      useMines.getState().flag(r, c);
      skip.current = true;
      return;
    }
    skip.current = false;
    const cell = useMines.getState().board[r]?.[c];
    if (!cell || cell.open) return;
    const id = e.pointerId;
    const t = window.setTimeout(() => {
      if (hold.current?.id !== id) return;
      useMines.getState().flag(r, c);
      skip.current = true;
      hold.current = null;
    }, 480);
    hold.current = { id, t, x: e.clientX, y: e.clientY };
  }

  function onMove(e: React.PointerEvent) {
    const h = hold.current;
    if (!h) return;
    if (Math.hypot(e.clientX - h.x, e.clientY - h.y) > 12) clearHold();
  }

  function onUp(e: React.PointerEvent, r: number, c: number) {
    clearHold();
    if (phase !== "playing") return;
    if (e.button === 2) return;
    if (skip.current) {
      skip.current = false;
      return;
    }
    const s = useMines.getState();
    const cell = s.board[r]?.[c];
    if (!cell) return;
    if (cell.open) s.chord(r, c);
    else if (s.flagMode) s.flag(r, c);
    else s.open(r, c);
  }

  return (
    <div className="mines-play">
      <div
        className="mines-board"
        role="grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
        onContextMenu={(e) => e.preventDefault()}
      >
        {board.map((row, r) =>
          row.map((cell, c) => {
            const isBoom = boom?.[0] === r && boom?.[1] === c;
            const lost = phase === "lost";
            const wrong = lost && cell.flag && !cell.mine;
            const showMine = cell.mine && (cell.open || lost);
            const showFlag = cell.flag && !wrong;
            const n = cell.open && !cell.mine && cell.adj > 0 ? String(cell.adj) : "";
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                role="gridcell"
                aria-label={cell.open ? n || "empty" : cell.flag ? "flag" : "hidden"}
                className={cn(
                  "mines-cell",
                  cell.open || showMine ? "is-open" : "is-closed",
                  showFlag && "is-flag",
                  showMine && "is-mine",
                  isBoom && "is-boom",
                  wrong && "is-wrong",
                )}
                data-n={n || undefined}
                disabled={phase !== "playing"}
                onPointerDown={(e) => onDown(e, r, c)}
                onPointerMove={onMove}
                onPointerUp={(e) => onUp(e, r, c)}
                onPointerCancel={clearHold}
              >
                {showFlag ? "⚑" : showMine ? "●" : wrong ? "✕" : n}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
