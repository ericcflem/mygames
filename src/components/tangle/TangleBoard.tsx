import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  HEX_DIRS,
  START_PORT_A,
  START_PORT_B,
  START_SIDE,
  keyOf,
  oppositePort,
  pairForPort,
  playableCoords,
  ringCoords,
  rotatePort,
  type HexCoord,
  type TangleTile,
  type TraceResult,
} from "@/game/tangle";
import { useTangle } from "@/game/tangle-store";

const R = 46;
const SQRT3 = Math.sqrt(3);
const HANDLE = R * 0.5;
// Previous same-edge cubic (handle 0.32R) bulged to 0.75 of that length.
// This U is 20% deeper, with parallel legs and a round cap, so the turn
// stays rounded instead of pinching. The seam tangent is unchanged.
const TURN_DEPTH = 0.32 * R * 0.75 * 1.2;
const KAPPA = 0.5522847498;
const PORT_T = [0.34, 0.66] as const;
const ALL_PLAYABLE = playableCoords();
const WALLS = ringCoords(4);

type Pt = { x: number; y: number };

// Quarter-turn so the board's points face up and down. The outline is then
// narrower than it is tall, which lets it draw larger on a phone.
function turn(p: Pt): Pt {
  return { x: -p.y, y: p.x };
}

function centerOf(c: HexCoord): Pt {
  return turn({
    x: SQRT3 * R * (c.q + c.r / 2),
    y: 1.5 * R * c.r,
  });
}

function vertex(i: number): Pt {
  const angle = ((-90 + i * 60) * Math.PI) / 180;
  return turn({ x: R * Math.cos(angle), y: R * Math.sin(angle) });
}

const VERTICES = Array.from({ length: 6 }, (_, i) => vertex(i));
const HEX_POINTS = VERTICES.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`).join(" ");

function portPoint(port: number): Pt {
  const p = ((port % 12) + 12) % 12;
  const side = Math.floor(p / 2);
  const lane = p % 2;
  const a = VERTICES[side]!;
  const b = VERTICES[(side + 1) % 6]!;
  const t = PORT_T[lane]!;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function inwardTangent(port: number): Pt {
  const side = Math.floor((((port % 12) + 12) % 12) / 2);
  const angle = ((-60 + side * 60 + 180) * Math.PI) / 180;
  return turn({ x: Math.cos(angle), y: Math.sin(angle) });
}

function sameSide(aPort: number, bPort: number): boolean {
  const a = ((aPort % 12) + 12) % 12;
  const b = ((bPort % 12) + 12) % 12;
  return Math.floor(a / 2) === Math.floor(b / 2);
}

function curvePath(aPort: number, bPort: number): string {
  if (sameSide(aPort, bPort)) return turnaroundPath(aPort, bPort);
  const a = portPoint(aPort);
  const b = portPoint(bPort);
  const ta = inwardTangent(aPort);
  const tb = inwardTangent(bPort);
  const c1 = { x: a.x + ta.x * HANDLE, y: a.y + ta.y * HANDLE };
  const c2 = { x: b.x + tb.x * HANDLE, y: b.y + tb.y * HANDLE };
  return `M ${fmt(a)} C ${fmt(c1)}, ${fmt(c2)}, ${fmt(b)}`;
}

function fmt(p: Pt): string {
  return `${p.x.toFixed(3)} ${p.y.toFixed(3)}`;
}

/** Same-edge U: parallel legs, then a semicircular cap. */
function turnaroundPath(aPort: number, bPort: number): string {
  const a = portPoint(aPort);
  const b = portPoint(bPort);
  const n = inwardTangent(aPort);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const w = Math.hypot(dx, dy) || 1;
  const leg = Math.max(0, TURN_DEPTH - w / 2);
  const s = { x: a.x + n.x * leg, y: a.y + n.y * leg };
  const e = { x: b.x + n.x * leg, y: b.y + n.y * leg };
  const u = { x: dx / w, y: dy / w };
  const apex = { x: (a.x + b.x) / 2 + n.x * TURN_DEPTH, y: (a.y + b.y) / 2 + n.y * TURN_DEPTH };
  const k = KAPPA * (w / 2);
  const c1 = { x: s.x + n.x * k, y: s.y + n.y * k };
  const c2 = { x: apex.x - u.x * k, y: apex.y - u.y * k };
  const c3 = { x: apex.x + u.x * k, y: apex.y + u.y * k };
  const c4 = { x: e.x + n.x * k, y: e.y + n.y * k };
  return `M ${fmt(a)} L ${fmt(s)} C ${fmt(c1)}, ${fmt(c2)}, ${fmt(apex)} C ${fmt(c3)}, ${fmt(c4)}, ${fmt(e)} L ${fmt(b)}`;
}

function tilePaths(tile: TangleTile): { a: number; b: number; d: string }[] {
  const out: { a: number; b: number; d: string }[] = [];
  for (let i = 0; i < 12; i += 2) {
    const a = rotatePort(tile.endpoints[i]!, tile.rotation);
    const b = rotatePort(tile.endpoints[i + 1]!, tile.rotation);
    out.push({ a, b, d: curvePath(a, b) });
  }
  return out;
}

function TilePaths({ tile, activePairs, quiet }: { tile: TangleTile; activePairs?: Set<string>; quiet?: boolean }) {
  return (
    <>
      {tilePaths(tile).map(({ a, b, d }) => {
        const pairKey = a < b ? `${a}:${b}` : `${b}:${a}`;
        const on = activePairs?.has(pairKey) ?? false;
        const gone = quiet && !on;
        return (
          <g key={pairKey}>
            <path d={d} className={gone ? "tg-path-edge is-gone" : "tg-path-edge"} />
            <path d={d} className={on ? "tg-path is-active" : gone ? "tg-path is-gone" : "tg-path"} />
          </g>
        );
      })}
    </>
  );
}

function pairsFromTrace(trace: TraceResult): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const step of trace.steps) {
    const set = map.get(step.key) ?? new Set<string>();
    const k = step.entry < step.exit ? `${step.entry}:${step.exit}` : `${step.exit}:${step.entry}`;
    set.add(k);
    map.set(step.key, set);
  }
  return map;
}

function boundsOf(coords: HexCoord[], pad: number) {
  const centers = coords.map(centerOf);
  return {
    minX: Math.min(...centers.map((p) => p.x)) - R - pad,
    maxX: Math.max(...centers.map((p) => p.x)) + R + pad,
    minY: Math.min(...centers.map((p) => p.y)) - R - pad,
    maxY: Math.max(...centers.map((p) => p.y)) + R + pad,
  };
}

function viewBoxFor(coords: HexCoord[], pad: number): string {
  const box = boundsOf(coords, pad);
  return `${box.minX} ${box.minY} ${box.maxX - box.minX} ${box.maxY - box.minY}`;
}

const STEP_MS = 280;

type SpinSeen = { endpoints: string; rotation: number; angle: number };

function spinDelta(from: number, to: number): number {
  let delta = ((to - from) % 6 + 6) % 6;
  if (delta > 3) delta -= 6;
  return delta;
}

export function TangleBoard() {
  const board = useTangle((s) => s.board);
  const current = useTangle((s) => s.current);
  const spare = useTangle((s) => s.spare);
  const trace = useTangle((s) => s.trace);
  const phase = useTangle((s) => s.phase);
  const place = useTangle((s) => s.place);
  const swap = useTangle((s) => s.swap);
  const svgRef = useRef<SVGSVGElement>(null);
  const spinRef = useRef<SVGGElement>(null);
  const spinSeen = useRef<SpinSeen | null>(null);
  const active = useMemo(() => pairsFromTrace(trace), [trace]);
  const requiredKey = trace.required ? keyOf(trace.required) : null;
  const live = phase === "playing";
  const finished = phase === "over";
  const cells = [...ALL_PLAYABLE, ...WALLS, { q: 0, r: 0 }];
  const box = boundsOf(cells, 7);
  const swapAt = { x: box.minX + R + 10, y: box.maxY - R - 10 };
  const viewBox = `${box.minX} ${box.minY} ${box.maxX - box.minX} ${Math.max(box.maxY, swapAt.y + R + 36) - box.minY}`;

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (useTangle.getState().phase !== "playing") return;
      e.preventDefault();
      useTangle.getState().rotate(e.deltaY > 0 ? 1 : -1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // The paths are already drawn in the new orientation. Offset them backward
  // and ease to zero so a clockwise turn actually travels clockwise.
  useLayoutEffect(() => {
    const el = spinRef.current;
    let raf = 0;
    if (!el || !current) {
      spinSeen.current = null;
      return;
    }
    const endpoints = current.endpoints.join(",");
    const rotation = current.rotation;
    const prev = spinSeen.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sameTile = prev != null && prev.endpoints === endpoints;
    const delta = sameTile ? spinDelta(prev.rotation, rotation) : 0;
    const from = !sameTile || reduce ? 0 : delta !== 0 ? prev.angle - delta * 60 : prev.angle;
    const animate = sameTile && !reduce && from !== 0;
    el.setAttribute("transform", `rotate(${from.toFixed(2)})`);
    spinSeen.current = { endpoints, rotation, angle: from };
    if (!animate) return;

    const start = performance.now();
    const dur = (Math.abs(from) / 60) * STEP_MS;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - (1 - t) ** 3;
      const angle = from * (1 - eased);
      if (spinSeen.current && spinSeen.current.endpoints === endpoints && spinSeen.current.rotation === rotation) {
        spinSeen.current.angle = angle;
      }
      el.setAttribute("transform", `rotate(${angle.toFixed(2)})`);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [current]);

  return (
    <div className="tg-play">
      <svg
        ref={svgRef}
        className="tg-board"
        viewBox={viewBox}
        aria-label="Tangle board"
      >
        {WALLS.map((coord) => {
          const c = centerOf(coord);
          return <polygon key={`wall-${keyOf(coord)}`} points={HEX_POINTS} transform={`translate(${c.x} ${c.y})`} className="tg-wall" />;
        })}

        {ALL_PLAYABLE.map((coord) => {
          const c = centerOf(coord);
          const key = keyOf(coord);
          const tile = board[key];
          const isRequired = key === requiredKey && live;
          return (
            <g
              key={key}
              transform={`translate(${c.x} ${c.y})`}
              className={isRequired ? "tg-cell is-required" : "tg-cell"}
              onClick={isRequired ? (e) => { e.stopPropagation(); place(); } : undefined}
              role={isRequired ? "button" : undefined}
              tabIndex={isRequired ? 0 : undefined}
              onKeyDown={isRequired ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  place();
                }
              } : undefined}
              aria-label={isRequired ? "Place the current tile" : undefined}
            >
              <polygon points={HEX_POINTS} className="tg-hex" />
              {tile ? <TilePaths tile={tile} activePairs={active.get(key)} quiet={finished} /> : null}
              {isRequired && current ? (
                <g ref={spinRef} className="tg-current">
                  <TilePaths tile={current} activePairs={activePair(current, trace.entryPort)} />
                </g>
              ) : null}
            </g>
          );
        })}

        <g transform={`translate(${centerOf({ q: 0, r: 0 }).x} ${centerOf({ q: 0, r: 0 }).y})`}>
          <polygon points={HEX_POINTS} className="tg-start" />
          <path d={curvePath(START_PORT_A, START_PORT_B)} className="tg-path-edge" />
          <path d={curvePath(START_PORT_A, START_PORT_B)} className="tg-path is-active" />
          <circle r="13" className="tg-start-dot" />
        </g>

        {spare ? (
          <g
            transform={`translate(${swapAt.x} ${swapAt.y})`}
            className={finished ? "tg-swap is-gone" : live ? "tg-swap is-live" : "tg-swap"}
            onClick={live ? (e) => { e.stopPropagation(); swap(); } : undefined}
            role={live ? "button" : undefined}
            tabIndex={live ? 0 : undefined}
            aria-label={live ? "Swap tile" : undefined}
            onKeyDown={live ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                swap();
              }
            } : undefined}
          >
            <rect x={-R - 4} y={-R - 4} width={R * 2 + 8} height={R * 2 + 40} fill="transparent" />
            <polygon points={HEX_POINTS} className="tg-swap-hex" />
            <TilePaths tile={spare} />
            <text className="tg-swap-label" y={R + 22}>Swap</text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}

function activePair(tile: TangleTile, entry: number | null): Set<string> | undefined {
  if (entry == null) return undefined;
  const exit = pairForPort(tile, entry);
  const key = entry < exit ? `${entry}:${exit}` : `${exit}:${entry}`;
  return new Set([key]);
}

const PREVIEW_TILE: TangleTile = {
  endpoints: [0, 7, 1, 4, 2, 9, 3, 10, 5, 11, 6, 8],
  rotation: 0,
};

export function TanglePreview({ compact }: { compact?: boolean }) {
  const cells: HexCoord[] = [{ q: 0, r: 0 }, ...HEX_DIRS];
  const open = HEX_DIRS[START_SIDE]!;
  const openPt = centerOf(open);
  const origin = centerOf({ q: 0, r: 0 });
  return (
    <svg className={cn("tg-preview", compact && "is-compact")} viewBox={viewBoxFor(cells, 4)} aria-hidden>
      {cells.map((coord) => {
        const c = centerOf(coord);
        const home = coord.q === 0 && coord.r === 0;
        const hot = coord.q === open.q && coord.r === open.r;
        return (
          <g key={keyOf(coord)} transform={`translate(${c.x} ${c.y})`}>
            <polygon points={HEX_POINTS} className={home ? "tg-start" : hot ? "tg-hex is-hot" : "tg-hex"} />
          </g>
        );
      })}
      <g transform={`translate(${openPt.x} ${openPt.y})`}>
        <TilePaths tile={PREVIEW_TILE} activePairs={activePair(PREVIEW_TILE, oppositePort(START_PORT_B))} />
      </g>
      <g transform={`translate(${origin.x} ${origin.y})`}>
        <path d={curvePath(START_PORT_A, START_PORT_B)} className="tg-path-edge" />
        <path d={curvePath(START_PORT_A, START_PORT_B)} className="tg-path is-active" />
        <circle r="13" className="tg-start-dot" />
      </g>
    </svg>
  );
}
