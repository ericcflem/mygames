import { useRef, type CSSProperties, type PointerEvent } from "react";
import { countAt, islandStatus, type Island } from "@/game/bridges";
import { useBridges } from "@/game/bridges-store";
import { cn } from "@/lib/utils";

function islandAt(svg: SVGSVGElement, clientX: number, clientY: number, islands: Island[], cols: number, rows: number) {
  const rect = svg.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const x = ((clientX - rect.left) / rect.width) * cols;
  const y = ((clientY - rect.top) / rect.height) * rows;
  let best: Island | null = null;
  let bestD = 0.46;
  for (const isl of islands) {
    const d = Math.hypot(x - (isl.c + 0.5), y - (isl.r + 0.5));
    if (d < bestD) {
      bestD = d;
      best = isl;
    }
  }
  return best;
}

export function BridgesBoard() {
  const puzzle = useBridges((s) => s.puzzle);
  const edges = useBridges((s) => s.edges);
  const selected = useBridges((s) => s.selected);
  const targets = useBridges((s) => s.targets);
  const hinted = useBridges((s) => s.hinted);
  const phase = useBridges((s) => s.phase);
  const tap = useBridges((s) => s.tap);
  const link = useBridges((s) => s.link);
  const svgRef = useRef<SVGSVGElement>(null);
  const from = useRef<number | null>(null);

  if (!puzzle) return null;
  const { rows, cols, islands } = puzzle;
  const targetSet = new Set(targets);

  const hit = (e: PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return null;
    return islandAt(svg, e.clientX, e.clientY, islands, cols, rows);
  };

  return (
    <div className="bridges-play">
      <div
        className={cn("bridges-board", phase === "won" && "is-won")}
        style={{ "--cols": cols, "--rows": rows } as CSSProperties}
      >
        <svg
          ref={svgRef}
          className="bridges-svg"
          viewBox={`0 0 ${cols} ${rows}`}
          role="img"
          aria-label="Bridges puzzle"
          onPointerDown={(e) => {
            if (phase !== "playing") return;
            e.preventDefault();
            (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
            from.current = hit(e)?.id ?? null;
          }}
          onPointerUp={(e) => {
            if (phase !== "playing") return;
            const start = from.current;
            from.current = null;
            const end = hit(e)?.id ?? null;
            if (start == null) return;
            if (end != null && end !== start) link(start, end);
            else tap(start);
          }}
          onPointerCancel={() => {
            from.current = null;
          }}
        >
          {Array.from({ length: rows * cols }, (_, i) => {
            const r = Math.floor(i / cols);
            const c = i % cols;
            if (islands.some((isl) => isl.r === r && isl.c === c)) return null;
            return <circle key={`d-${i}`} className="bridges-dot" cx={c + 0.5} cy={r + 0.5} r={0.03} />;
          })}
          {edges.map((edge) => {
            const a = islands[edge.a]!;
            const b = islands[edge.b]!;
            const x1 = a.c + 0.5;
            const y1 = a.r + 0.5;
            const x2 = b.c + 0.5;
            const y2 = b.r + 0.5;
            const horiz = a.r === b.r;
            const glow =
              hinted &&
              ((hinted[0] === edge.a && hinted[1] === edge.b) || (hinted[0] === edge.b && hinted[1] === edge.a));
            if (edge.n === 2) {
              const dx = horiz ? 0 : 0.07;
              const dy = horiz ? 0.07 : 0;
              return (
                <g key={`${edge.a}-${edge.b}`} className={cn("bridges-span", glow && "is-hinted")}>
                  <line x1={x1 + dx} y1={y1 + dy} x2={x2 + dx} y2={y2 + dy} />
                  <line x1={x1 - dx} y1={y1 - dy} x2={x2 - dx} y2={y2 - dy} />
                </g>
              );
            }
            return (
              <g key={`${edge.a}-${edge.b}`} className={cn("bridges-span", glow && "is-hinted")}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} />
              </g>
            );
          })}
          {islands.map((isl) => {
            const have = countAt(isl.id, edges);
            const status = islandStatus(isl.need, have);
            const picked = selected === isl.id;
            const aim = targetSet.has(isl.id);
            return (
              <g key={isl.id} className="bridges-node">
                {picked || aim ? (
                  <circle
                    cx={isl.c + 0.5}
                    cy={isl.r + 0.5}
                    r={0.42}
                    className={cn("bridges-halo", picked && "is-picked", aim && !picked && "is-aim")}
                  />
                ) : null}
                <circle
                  cx={isl.c + 0.5}
                  cy={isl.r + 0.5}
                  r={0.32}
                  className={cn(
                    "bridges-island",
                    status === "ok" && "is-done",
                    status === "over" && "is-over",
                    picked && "is-picked",
                  )}
                />
                <text
                  x={isl.c + 0.5}
                  y={isl.r + 0.5}
                  fontSize={0.34}
                  className={cn("bridges-num", status === "ok" && "is-done")}
                >
                  {isl.need}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function BridgesPreview({ compact }: { compact?: boolean }) {
  const w = compact ? 72 : 120;
  return (
    <svg width={w} height={w} viewBox="0 0 5 5" aria-hidden className="bridges-preview">
      <rect x="0" y="0" width="5" height="5" rx="0.35" className="bridges-preview-felt" />
      <g className="bridges-span">
        <line x1="0.9" y1="1.1" x2="3.9" y2="1.1" />
        <line x1="0.9" y1="1.24" x2="3.9" y2="1.24" />
        <line x1="0.9" y1="2.5" x2="2.5" y2="2.5" />
        <line x1="2.5" y1="1.17" x2="2.5" y2="3.9" />
      </g>
      {[
        [0.9, 1.17, "3"],
        [2.5, 1.17, "4"],
        [3.9, 1.17, "2"],
        [0.9, 2.5, "1"],
        [2.5, 2.5, "3"],
        [2.5, 3.9, "2"],
      ].map(([x, y, n]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x as number} cy={y as number} r="0.38" className="bridges-island" />
          <text x={x as number} y={y as number} fontSize={0.38} className="bridges-num">
            {n}
          </text>
        </g>
      ))}
    </svg>
  );
}
