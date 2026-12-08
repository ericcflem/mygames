import type { CSSProperties } from "react";
import { COLS, ROWS, canDrop } from "@/game/drop";
import { useDrop } from "@/game/drop-store";
import { cn } from "@/lib/utils";

function Tile({ v, pulse }: { v: number; pulse?: boolean }) {
  if (!v) return <span className="drop-cell" />;
  return (
    <span className={cn("drop-tile", pulse && "is-pulse")} data-v={v > 2048 ? "max" : String(v)}>
      {v}
    </span>
  );
}

export function DropBoard() {
  const board = useDrop((s) => s.board);
  const incoming = useDrop((s) => s.incoming);
  const next = useDrop((s) => s.next);
  const col = useDrop((s) => s.col);
  const merged = useDrop((s) => s.merged);
  const phase = useDrop((s) => s.phase);
  const busy = useDrop((s) => s.busy);
  const setCol = useDrop((s) => s.setCol);
  const drop = useDrop((s) => s.drop);
  const playing = phase === "playing" && !busy;
  const mergedAt = (r: number, c: number) => merged.some((m) => m.r === r && m.c === c);

  return (
    <div className="drop-play">
      <div className="drop-next" aria-hidden>
        <span className="text-[0.65rem] font-bold tracking-widest text-muted uppercase">Next</span>
        <Tile v={next} />
      </div>
      <div
        className="drop-well"
        style={{ "--drop-cols": COLS, "--drop-rows": ROWS } as CSSProperties}
      >
        <div className="drop-incoming">
          {Array.from({ length: COLS }, (_, c) => (
            <button
              key={c}
              type="button"
              className={cn("drop-slot", c === col && "is-aim")}
              disabled={!playing}
              aria-label={`Column ${c + 1}${canDrop(board, c) ? "" : ", full"}`}
              onPointerEnter={() => playing && setCol(c)}
              onFocus={() => playing && setCol(c)}
              onClick={() => drop(c)}
            >
              {c === col ? <Tile v={incoming} /> : <span className="drop-cell" />}
            </button>
          ))}
        </div>
        <div className="drop-grid">
          {Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, (_, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                className="drop-slot"
                disabled={!playing}
                aria-label={`Column ${c + 1}`}
                onPointerEnter={() => playing && setCol(c)}
                onClick={() => drop(c)}
              >
                <Tile v={board[r]![c]!} pulse={mergedAt(r, c)} />
              </button>
            )),
          )}
        </div>
      </div>
    </div>
  );
}
