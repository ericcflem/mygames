import { useCallback, useEffect, useRef, useState } from "react";
import { cellKey, dragPath, type Pt } from "@/game/wordfind";
import { useWordFind } from "@/game/wordfind-store";
import { cn } from "@/lib/utils";

const STROKES = ["#e2c56a", "#7fd0a8", "#8bb8e8", "#e0a36b", "#d4a0d8", "#9ad7c2"];

function lineD(cells: Pt[]) {
  return cells
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.c + 0.5} ${p.r + 0.5}`)
    .join(" ");
}

export function WordFindBoard() {
  const stageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [boardPx, setBoardPx] = useState(240);
  const [drag, setDrag] = useState<Pt[] | null>(null);
  const startRef = useRef<Pt | null>(null);
  const puzzle = useWordFind((s) => s.puzzle);
  const found = useWordFind((s) => s.found);
  const hintCell = useWordFind((s) => s.hintCell);
  const phase = useWordFind((s) => s.phase);
  const tryPath = useWordFind((s) => s.tryPath);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !puzzle) return;
    const measure = () => {
      const side = Math.max(8, Math.min(stage.clientWidth, stage.clientHeight) - 8);
      setBoardPx(Math.floor(side));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [puzzle]);

  const cellAt = useCallback(
    (clientX: number, clientY: number): Pt | null => {
      const el = gridRef.current;
      if (!el || !puzzle) return null;
      const box = el.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) return null;
      const c = Math.floor(((clientX - box.left) / box.width) * puzzle.size);
      const r = Math.floor(((clientY - box.top) / box.height) * puzzle.size);
      if (r < 0 || c < 0 || r >= puzzle.size || c >= puzzle.size) return null;
      return { r, c };
    },
    [puzzle],
  );

  const onDown = (e: React.PointerEvent) => {
    if (phase !== "playing") return;
    const p = cellAt(e.clientX, e.clientY);
    if (!p) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    startRef.current = p;
    setDrag([p]);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!startRef.current || !puzzle) return;
    const p = cellAt(e.clientX, e.clientY);
    if (!p) return;
    setDrag(dragPath(startRef.current, p, puzzle.size));
  };

  const onUp = () => {
    if (drag && drag.length >= 2) tryPath(drag);
    startRef.current = null;
    setDrag(null);
  };

  if (!puzzle) return null;
  const n = puzzle.size;
  const foundSet = new Set(found);
  const dragKeys = new Set((drag ?? []).map(cellKey));

  return (
    <div className="find-play">
      <ul className="find-list">
        {puzzle.words.map((w) => (
          <li key={w.word} className={cn("find-word", foundSet.has(w.word) && "is-found")}>
            {w.word}
          </li>
        ))}
      </ul>
      <div ref={stageRef} className="find-stage">
        <div
          ref={gridRef}
          className="find-grid"
          style={{ width: boardPx, height: boardPx, fontSize: Math.max(11, boardPx / n * 0.48) }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <svg className="find-marks" viewBox={`0 0 ${n} ${n}`} preserveAspectRatio="none">
            {puzzle.words.map((w, i) =>
              foundSet.has(w.word) ? (
                <path
                  key={w.word}
                  d={lineD(w.cells)}
                  fill="none"
                  stroke={STROKES[i % STROKES.length]}
                  strokeWidth="0.62"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.55"
                />
              ) : null,
            )}
            {drag && drag.length >= 1 ? (
              <path
                d={lineD(drag)}
                fill="none"
                stroke="var(--color-selected)"
                strokeWidth="0.62"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.7"
              />
            ) : null}
          </svg>
          <div
            className="find-letters"
            style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, gridTemplateRows: `repeat(${n}, 1fr)` }}
          >
            {puzzle.grid.map((ch, i) => {
              const r = Math.floor(i / n);
              const c = i % n;
              const k = cellKey({ r, c });
              const hinted = hintCell && hintCell.r === r && hintCell.c === c;
              return (
                <div key={i} className={cn("find-cell", dragKeys.has(k) && "is-drag", hinted && "is-hint")}>
                  {ch}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
