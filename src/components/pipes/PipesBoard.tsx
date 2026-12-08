import type { CSSProperties } from "react";
import { DIRS, E, N, PIPES_PREVIEW, S, W, popcount, type PipesPuzzle } from "@/game/pipes";
import { usePipes } from "@/game/pipes-store";
import { cn } from "@/lib/utils";

function armPath(bit: number): string {
  if (bit === N) return "M 16 16 L 16 0";
  if (bit === E) return "M 16 16 L 32 16";
  if (bit === S) return "M 16 16 L 16 32";
  return "M 16 16 L 0 16";
}

function PipeGlyph({
  mask,
  rows,
  cols,
  index,
  tiles,
}: {
  mask: number;
  rows: number;
  cols: number;
  index: number;
  tiles: number[];
}) {
  const r = Math.floor(index / cols);
  const c = index % cols;
  const end = popcount(mask) === 1;
  return (
    <svg viewBox="0 0 32 32" className="pp-glyph" aria-hidden>
      {DIRS.map((d) => {
        if ((mask & d.bit) === 0) return null;
        const nr = r + d.dr;
        const nc = c + d.dc;
        const j = nr >= 0 && nr < rows && nc >= 0 && nc < cols ? nr * cols + nc : null;
        const ok = j != null && (tiles[j]! & d.opp) !== 0;
        return <path key={d.bit} d={armPath(d.bit)} className={ok ? "is-lit" : "is-open"} />;
      })}
      <circle cx="16" cy="16" r={end ? 6.2 : 5.1} className={end ? "pp-node is-end" : "pp-node"} />
    </svg>
  );
}

export function PipesBoard() {
  const puzzle = usePipes((s) => s.puzzle);
  const tiles = usePipes((s) => s.tiles);
  const phase = usePipes((s) => s.phase);
  const hinted = usePipes((s) => s.hinted);
  const tap = usePipes((s) => s.tap);
  if (!puzzle) return null;
  const { rows, cols } = puzzle;
  const playing = phase === "playing";

  return (
    <div className="pp-play">
      <div
        className={cn("pp-board", phase === "won" && "is-won")}
        style={{ "--cols": cols, "--rows": rows } as CSSProperties}
        role="grid"
        aria-label="Pipes"
      >
        {tiles.map((mask, i) => (
          <button
            key={i}
            type="button"
            role="gridcell"
            aria-label="Rotate pipe"
            disabled={!playing}
            onClick={() => tap(i)}
            className={cn("pp-cell", hinted === i && "is-hint")}
          >
            <PipeGlyph mask={mask} rows={rows} cols={cols} index={i} tiles={tiles} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function PipesPreview({ compact }: { compact?: boolean }) {
  const puzzle: PipesPuzzle = { rows: 3, cols: 3, tiles: PIPES_PREVIEW, solution: PIPES_PREVIEW };
  return (
    <div className={cn("pp-preview", compact && "is-compact")} aria-hidden>
      <div className="pp-board is-preview" style={{ "--cols": 3, "--rows": 3 } as CSSProperties}>
        {puzzle.tiles.map((mask, i) => (
          <div key={i} className="pp-cell">
            <PipeGlyph mask={mask} rows={3} cols={3} index={i} tiles={puzzle.tiles} />
          </div>
        ))}
      </div>
    </div>
  );
}
