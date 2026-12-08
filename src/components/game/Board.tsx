import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { BOARD_SIZES, type Point } from "@/game/types";
import { tileLabel } from "@/game/tiles";
import { useGame } from "@/game/store";
import { TileFace } from "./TileFace";

function same(a: Point | null, b: Point) {
  return a != null && a.r === b.r && a.c === b.c;
}

function inPair(pair: [Point, Point] | null, p: Point) {
  return pair != null && (same(pair[0], p) || same(pair[1], p));
}

export function Board() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tile, setTile] = useState({ w: 34, h: 47, gapX: 2, gapY: 3, padX: 20, padY: 28 });
  const board = useGame((s) => s.board);
  const selected = useGame((s) => s.selected);
  const hinted = useGame((s) => s.hinted);
  const matching = useGame((s) => s.matching);
  const path = useGame((s) => s.path);
  const shakeKey = useGame((s) => s.shakeKey);
  const select = useGame((s) => s.select);
  const tileSet = useGame((s) => s.records.tileSet);
  const size = useGame((s) => s.size);
  const { cols: COLS, rows: ROWS } = BOARD_SIZES[size];
  const isIntro = COLS <= 4 && ROWS <= 4;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w < 8 || h < 8) return;
      const gapX = 2;
      const gapY = 3;
      const aspect = 74 / 100;
      // 4×4 keeps a thinner path gutter so tiles can grow into the felt.
      // Larger tables keep a ~half-tile gutter so edge paths can route around.
      const padRatio = isIntro ? 0.28 : 0.55;
      const twFromW = (w - gapX * (COLS + 1)) / (COLS + 2 * padRatio);
      const thFromH = (h - gapY * (ROWS + 1)) / (ROWS + 2 * padRatio);
      // 4×4 has a ceiling so a monitor doesn't mint poster tiles; 7×8 / 10×12
      // grow until they hit the play area (usually height).
      const maxTw = isIntro ? 168 : Number.POSITIVE_INFINITY;
      const minTw = isIntro ? 56 : 18;
      let tw = Math.min(twFromW, thFromH * aspect, maxTw);
      tw = Math.max(minTw, Math.floor(tw));
      const th = tw / aspect;
      const padX = tw * padRatio + gapX;
      const padY = th * padRatio + gapY;
      setTile({ w: tw, h: th, gapX, gapY, padX, padY });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [COLS, ROWS, isIntro]);

  const gridW = COLS * tile.w + (COLS - 1) * tile.gapX;
  const gridH = ROWS * tile.h + (ROWS - 1) * tile.gapY;

  const toXY = (p: Point) => {
    const x = tile.padX + (p.c - 1) * (tile.w + tile.gapX) + tile.w / 2;
    const y = tile.padY + (p.r - 1) * (tile.h + tile.gapY) + tile.h / 2;
    return `${x},${y}`;
  };

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 flex items-center justify-center px-1"
    >
      <div
        className="relative mx-auto"
        style={{
          width: gridW,
          height: gridH,
          margin: `${tile.padY}px ${tile.padX}px`,
        }}
      >
        {path && path.length >= 2 ? (
          <svg
            className="pointer-events-none absolute z-10 overflow-visible"
            style={{
              left: -tile.padX,
              top: -tile.padY,
              width: gridW + tile.padX * 2,
              height: gridH + tile.padY * 2,
            }}
          >
            <polyline
              points={path.map(toXY).join(" ")}
              fill="none"
              stroke="var(--color-path-stroke)"
              strokeWidth="7"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <polyline
              className="path-draw"
              points={path.map(toXY).join(" ")}
              fill="none"
              stroke="var(--color-path)"
              strokeWidth="3.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        ) : null}

        <div
          className="grid"
          style={{
            width: gridW,
            height: gridH,
            gridTemplateColumns: `repeat(${COLS}, ${tile.w}px)`,
            gridTemplateRows: `repeat(${ROWS}, ${tile.h}px)`,
            columnGap: tile.gapX,
            rowGap: tile.gapY,
          }}
        >
          {Array.from({ length: ROWS }, (_, vr) =>
            Array.from({ length: COLS }, (_, vc) => {
              const p = { r: vr + 1, c: vc + 1 };
              const id = board[p.r]?.[p.c];
              if (id == null) {
                return <div key={`${vr}-${vc}`} />;
              }
              const isSel = same(selected, p);
              const isHint = inPair(hinted, p);
              const isMatch = inPair(matching, p);
              return (
                <button
                  key={`${vr}-${vc}`}
                  type="button"
                  aria-label={tileLabel(id, tileSet)}
                  aria-pressed={isSel}
                  onClick={() => select(p)}
                  className={cn(
                    "mahjong-tile relative",
                    tileSet === "classic" && "tile-art",
                    isSel && "tile-selected",
                    isHint && !isSel && "tile-hint",
                    isMatch && "tile-matching",
                    isSel && shakeKey > 0 && "tile-shake",
                  )}
                >
                  <TileFace id={id} />
                </button>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
}
