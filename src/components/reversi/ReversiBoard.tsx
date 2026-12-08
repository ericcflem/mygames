import { useEffect, useRef, useState } from "react";
import { BLACK, EMPTY, WHITE, legalMoves } from "@/game/reversi";
import { useReversi } from "@/game/reversi-store";
import { cn } from "@/lib/utils";

export function ReversiBoard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [cell, setCell] = useState(36);
  const board = useReversi((s) => s.board);
  const last = useReversi((s) => s.last);
  const flipped = useReversi((s) => s.flipped);
  const hintAt = useReversi((s) => s.hintAt);
  const thinking = useReversi((s) => s.thinking);
  const phase = useReversi((s) => s.phase);
  const place = useReversi((s) => s.place);
  const legal = phase === "playing" && !thinking ? legalMoves(board, BLACK) : [];
  const legalSet = new Set(legal);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const side = Math.max(200, Math.min(el.clientWidth, el.clientHeight) - 8);
      setCell(Math.floor(side / 8));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const px = cell * 8;

  return (
    <div ref={wrapRef} className="rev-stage">
      <div className="rev-board" style={{ width: px, height: px }}>
        {board.map((v, i) => {
          const can = legalSet.has(i);
          return (
            <button
              key={i}
              type="button"
              disabled={!can}
              aria-label={
                v === BLACK ? "Black" : v === WHITE ? "White" : can ? `Place on row ${Math.floor(i / 8) + 1}, column ${(i % 8) + 1}` : "Empty"
              }
              onClick={() => place(i)}
              className={cn("rev-cell", last === i && "is-last", hintAt === i && "is-hint")}
            >
              {v !== EMPTY ? (
                <span className={cn("rev-disc", v === BLACK ? "is-black" : "is-white", flipped.includes(i) && "is-flip")} />
              ) : can ? (
                <span className="rev-legal" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
