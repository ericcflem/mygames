import { useEffect, useMemo, useRef, useState } from "react";
import {
  FLY_STEP_MS,
  STEP,
  flyRail,
  flyTravel,
  snakeAt,
  type Dir,
  type Piece,
} from "@/game/arrows";
import { useArrows } from "@/game/arrows-store";
import { cn } from "@/lib/utils";

const SHEET_PAD = 1.05;

function center(r: number, c: number, s: number): [number, number] {
  return [(c + 0.5) * s, (r + 0.5) * s];
}

function lineD(piece: Piece, s: number) {
  return piece.cells
    .map((p, i) => {
      const [x, y] = center(p.r, p.c, s);
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
}

function headPts(piece: Piece, s: number) {
  const last = piece.cells[piece.cells.length - 1]!;
  const { dr, dc } = STEP[piece.dir];
  const [x, y] = center(last.r, last.c, s);
  const len = s * 0.48;
  const ux = dc;
  const uy = dr;
  const vx = -uy;
  const vy = ux;
  const tipX = x + ux * len;
  const tipY = y + uy * len;
  const w = s * 0.34;
  return `${tipX},${tipY} ${x + vx * w - ux * s * 0.06},${y + vy * w - uy * s * 0.06} ${x - vx * w - ux * s * 0.06},${y - vy * w - uy * s * 0.06}`;
}

export function ArrowPaths({
  pieces,
  rows,
  cols,
  cell,
  hinted,
  flying,
  bumped,
  armed,
  onTap,
}: {
  pieces: Piece[];
  rows: number;
  cols: number;
  cell: number;
  hinted?: number | null;
  flying?: number | null;
  bumped?: number | null;
  armed?: number[];
  onTap?: (id: number) => void;
}) {
  const stroke = Math.max(2, cell * 0.16);
  const pad = cell * SHEET_PAD;
  const w = cell * cols + pad * 2;
  const h = cell * rows + pad * 2;
  return (
    <svg
      width={w}
      height={h}
      viewBox={`${-pad} ${-pad} ${w} ${h}`}
      className="arrow-sheet overflow-visible"
    >
      {pieces.map((p) => (
        <g
          key={p.id}
          role={onTap ? "button" : undefined}
          tabIndex={onTap ? 0 : undefined}
          aria-label={`Arrow ${STEP[p.dir].label}`}
          onClick={onTap ? () => onTap(p.id) : undefined}
          onKeyDown={
            onTap
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onTap(p.id);
                  }
                }
              : undefined
          }
          className={cn(
            "arrow-piece",
            hinted === p.id && "is-hint",
            flying === p.id && "is-fly",
            bumped === p.id && "is-bump",
            armed?.includes(p.id) && "is-armed",
          )}
          data-dir={p.dir as Dir}
        >
          {p.cells.map((pt, i) => (
            <rect
              key={i}
              x={pt.c * cell}
              y={pt.r * cell}
              width={cell}
              height={cell}
              fill="transparent"
            />
          ))}
          <path
            d={lineD(p, cell)}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pointerEvents: "none" }}
          />
          <polygon points={headPts(p, cell)} fill="currentColor" style={{ pointerEvents: "none" }} />
        </g>
      ))}
    </svg>
  );
}

export function ArrowsBoard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [cell, setCell] = useState(36);
  const [t, setT] = useState(0);
  const board = useArrows((s) => s.board);
  const hinted = useArrows((s) => s.hinted);
  const flying = useArrows((s) => s.flying);
  const bumping = useArrows((s) => s.bumping);
  const armed = useArrows((s) => s.armed);
  const tap = useArrows((s) => s.tap);
  const finishFly = useArrows((s) => s.finishFly);
  const finishBump = useArrows((s) => s.finishBump);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.max(1, el.clientWidth - 12);
      const h = Math.max(1, el.clientHeight - 12);
      const side = Math.max(
        8,
        Math.min(w / (board.cols + SHEET_PAD * 2), h / (board.rows + SHEET_PAD * 2)),
      );
      setCell(side);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [board.rows, board.cols]);

  useEffect(() => {
    if (!flying) {
      if (!bumping) setT(0);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = flyTravel(flying.cells, flying.dir, board.rows, board.cols);
    if (reduce) {
      finishFly(flying.id);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const nt = (now - start) / FLY_STEP_MS;
      setT(nt);
      if (nt >= total) {
        finishFly(flying.id);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [flying, board.rows, board.cols, finishFly, bumping]);

  useEffect(() => {
    if (!bumping) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const peak = Math.max(bumping.steps, 1.4);
    const total = peak * 2;
    if (reduce) {
      finishBump(bumping.id);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const nt = (now - start) / FLY_STEP_MS;
      const tOut = nt <= peak ? nt : Math.max(0, total - nt);
      setT(tOut);
      if (nt >= total) {
        finishBump(bumping.id);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [bumping, finishBump]);

  const pieces = useMemo(() => {
    const moving = flying ?? bumping;
    if (!moving) return board.pieces;
    const rail = flyRail(moving.cells, moving.dir, board.rows, board.cols);
    const cells = snakeAt(rail, t, moving.cells.length);
    return board.pieces.map((p) => (p.id === moving.id ? { ...p, cells } : p));
  }, [board.pieces, flying, bumping, t, board.rows, board.cols]);

  return (
    <div ref={wrapRef} className="flex h-full min-h-0 items-center justify-center overflow-hidden px-2">
      <ArrowPaths
        pieces={pieces}
        rows={board.rows}
        cols={board.cols}
        cell={cell}
        hinted={hinted}
        flying={flying?.id ?? null}
        bumped={bumping?.id ?? null}
        armed={armed}
        onTap={tap}
      />
    </div>
  );
}
