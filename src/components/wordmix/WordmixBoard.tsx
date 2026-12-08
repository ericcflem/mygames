import { useEffect, useRef, useState } from "react";
import { answerColCount, packAnswerColumns } from "@/game/wordmix";
import { useWordmix } from "@/game/wordmix-store";
import { cn } from "@/lib/utils";

export function WordmixBoard() {
  const puzzle = useWordmix((s) => s.puzzle);
  const found = useWordmix((s) => s.found);
  const revealed = useWordmix((s) => s.revealed);
  const trail = useWordmix((s) => s.trail);
  const notice = useWordmix((s) => s.notice);
  const startTrail = useWordmix((s) => s.startTrail);
  const addTrail = useWordmix((s) => s.addTrail);
  const endTrail = useWordmix((s) => s.endTrail);
  const letterRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  const [maxFit, setMaxFit] = useState(3);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const apply = () => setMaxFit(el.clientWidth < 420 ? 2 : 3);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [puzzle]);

  if (!puzzle) return null;

  const cols = packAnswerColumns(puzzle.words, answerColCount(puzzle.words.length, maxFit));
  const n = puzzle.letters.length;
  const pts = puzzle.letters.map((_, i) => {
    const ang = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + Math.cos(ang) * 36, y: 50 + Math.sin(ang) * 36 };
  });
  const current = trail.map((i) => puzzle.letters[i]).join("");

  const hitAt = (x: number, y: number) => {
    let best = -1;
    let bestD = 28;
    letterRefs.current.forEach((el, i) => {
      if (!el) return;
      const b = el.getBoundingClientRect();
      const d = Math.hypot(x - (b.left + b.width / 2), y - (b.top + b.height / 2));
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  };

  return (
    <div className="mix-play">
      <div className="mix-answers" ref={boxRef}>
        {cols.map((col, ci) => (
          <div className="mix-col" key={ci}>
            {col.map((word) => (
              <div className="mix-row" key={word}>
                {word.split("").map((ch, i) => {
                  const on = found.includes(word) || revealed.includes(`${word}-${i}`);
                  return (
                    <span key={`${word}-${i}`} className={cn("mix-cell", on && "is-on")}>
                      {on ? ch.toUpperCase() : ""}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        ))}
      </div>

      <p className={cn("mix-spell", notice && "is-note")}>{notice || current.toUpperCase() || "\u00a0"}</p>

      <div
        className="mix-wheel"
        onPointerDown={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          const i = hitAt(e.clientX, e.clientY);
          if (i >= 0) startTrail(i);
        }}
        onPointerMove={(e) => {
          if (!(e.currentTarget as HTMLElement).hasPointerCapture(e.pointerId)) return;
          const i = hitAt(e.clientX, e.clientY);
          if (i >= 0) addTrail(i);
        }}
        onPointerUp={() => endTrail()}
        onPointerCancel={() => endTrail()}
      >
        <svg className="mix-path" viewBox="0 0 100 100" aria-hidden>
          {trail.length > 1 ? (
            <polyline
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={trail.map((i) => `${pts[i]!.x},${pts[i]!.y}`).join(" ")}
            />
          ) : null}
        </svg>
        {puzzle.letters.map((ch, i) => (
          <button
            key={`${ch}-${i}`}
            type="button"
            ref={(el) => {
              letterRefs.current[i] = el;
            }}
            className={cn("mix-letter", trail.includes(i) && "is-on")}
            style={{ left: `${pts[i]!.x}%`, top: `${pts[i]!.y}%` }}
          >
            {ch.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
