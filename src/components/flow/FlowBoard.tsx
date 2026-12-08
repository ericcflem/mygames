import { useRef, type CSSProperties, type PointerEvent } from "react";
import { FLOW_COLORS, colorComplete } from "@/game/flow";
import { useFlow } from "@/game/flow-store";

function cellAt(el: HTMLElement, clientX: number, clientY: number, n: number) {
  const b = el.getBoundingClientRect();
  if (b.width <= 0 || b.height <= 0) return null;
  const c = Math.floor(((clientX - b.left) / b.width) * n);
  const r = Math.floor(((clientY - b.top) / b.height) * n);
  if (r < 0 || c < 0 || r >= n || c >= n) return null;
  return { r, c };
}

export function FlowBoard() {
  const puzzle = useFlow((s) => s.puzzle);
  const paths = useFlow((s) => s.paths);
  const phase = useFlow((s) => s.phase);
  const pulseColor = useFlow((s) => s.pulseColor);
  const pulseTick = useFlow((s) => s.pulseTick);
  const down = useFlow((s) => s.down);
  const move = useFlow((s) => s.move);
  const up = useFlow((s) => s.up);
  const boardRef = useRef<HTMLDivElement>(null);
  const last = useRef<{ r: number; c: number } | null>(null);

  if (!puzzle) return null;
  const n = puzzle.size;

  const hit = (e: PointerEvent<HTMLDivElement>) => {
    const el = boardRef.current;
    if (!el) return null;
    return cellAt(el, e.clientX, e.clientY, n);
  };

  return (
    <div className="flow-play">
      <div
        ref={boardRef}
        className={phase === "cleared" || phase === "won" ? "flow-board is-cleared" : "flow-board"}
        style={{ "--n": String(n) } as CSSProperties}
        onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
          if (phase !== "playing") return;
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          const cell = hit(e);
          if (!cell) return;
          last.current = cell;
          down(cell.r, cell.c);
        }}
        onPointerMove={(e) => {
          if (!(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) return;
          const cell = hit(e);
          if (!cell) return;
          if (last.current && last.current.r === cell.r && last.current.c === cell.c) return;
          last.current = cell;
          move(cell.r, cell.c);
        }}
        onPointerUp={() => {
          last.current = null;
          up();
        }}
        onPointerCancel={() => {
          last.current = null;
          up();
        }}
      >
        <svg className="flow-svg" viewBox={`0 0 ${n} ${n}`} aria-hidden>
          {Array.from({ length: n + 1 }, (_, i) => (
            <g key={i}>
              <line x1={0} y1={i} x2={n} y2={i} className="flow-gridline" />
              <line x1={i} y1={0} x2={i} y2={n} className="flow-gridline" />
            </g>
          ))}
          {paths.map((path, color) =>
            colorComplete(puzzle, paths, color)
              ? path.map((p) => (
                  <rect
                    key={`w-${color}-${p.r}-${p.c}`}
                    className="flow-wash"
                    x={p.c}
                    y={p.r}
                    width={1}
                    height={1}
                    fill={FLOW_COLORS[color % FLOW_COLORS.length]}
                  />
                ))
              : null,
          )}
          {paths.map((path, color) =>
            path.length > 1 ? (
              <polyline
                key={`p-${color}`}
                fill="none"
                stroke={FLOW_COLORS[color % FLOW_COLORS.length]}
                strokeWidth={0.22}
                strokeLinecap="round"
                strokeLinejoin="round"
                points={path.map((p) => `${p.c + 0.5},${p.r + 0.5}`).join(" ")}
              />
            ) : null,
          )}
          {puzzle.pairs.map((pair) => {
            const fill = FLOW_COLORS[pair.color % FLOW_COLORS.length]!;
            const nudge = pulseColor === pair.color;
            return (
              <g key={`d-${pair.color}`}>
                <circle
                  className={nudge ? "flow-dot is-nudge" : "flow-dot"}
                  key={nudge ? `a-${pulseTick}` : "a"}
                  cx={pair.a.c + 0.5}
                  cy={pair.a.r + 0.5}
                  r={0.32}
                  fill={fill}
                />
                <circle
                  className={nudge ? "flow-dot is-nudge" : "flow-dot"}
                  key={nudge ? `b-${pulseTick}` : "b"}
                  cx={pair.b.c + 0.5}
                  cy={pair.b.r + 0.5}
                  r={0.32}
                  fill={fill}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
