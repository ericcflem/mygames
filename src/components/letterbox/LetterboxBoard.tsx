import { useLayoutEffect, useRef } from "react";
import { letterSlots, sideOf } from "@/game/letterbox";
import { useLetterbox } from "@/game/letterbox-store";
import { cn } from "@/lib/utils";

export function LetterboxBoard() {
  const puzzle = useLetterbox((s) => s.puzzle);
  const trail = useLetterbox((s) => s.trail);
  const found = useLetterbox((s) => s.found);
  const notice = useLetterbox((s) => s.notice);
  const tap = useLetterbox((s) => s.tap);
  const listRef = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const sync = () => {
      el.classList.toggle("is-scroll", el.scrollHeight > el.clientHeight + 2);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [found, puzzle]);

  if (!puzzle) return null;

  const slots = letterSlots(puzzle);
  const last = trail[trail.length - 1];
  const lastSide = last ? sideOf(puzzle, last) : -1;
  const need = found.length ? found[found.length - 1]!.slice(-1) : "";
  const pts = trail.split("").map((ch) => {
    const slot = slots.find((s) => s.ch === ch);
    return slot ? `${slot.x},${slot.y}` : "";
  });

  return (
    <div className="lb-play">
      <div className="lb-stage">
        <div className="lb-square">
          <svg className="lb-frame" viewBox="0 0 100 100" aria-hidden>
            <rect x="22" y="22" width="56" height="56" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
            {pts.filter(Boolean).length > 1 ? (
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={pts.filter(Boolean).join(" ")}
              />
            ) : null}
          </svg>
          {slots.map((s) => {
            const on = last === s.ch;
            const used = trail.includes(s.ch);
            const dead = lastSide >= 0 && s.side === lastSide && !on;
            return (
              <button
                key={`${s.side}-${s.i}`}
                type="button"
                className={cn("lb-letter", on && "is-on", used && !on && "is-used", dead && "is-dead")}
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                onClick={() => tap(s.ch)}
              >
                {s.ch.toUpperCase()}
              </button>
            );
          })}
        </div>

        <ol ref={listRef} className="lb-found">
          {found.map((w) => (
            <li key={w}>{w.toUpperCase()}</li>
          ))}
          {need ? <li className="is-empty">{need.toUpperCase()}…</li> : null}
        </ol>
      </div>

      <p className={cn("lb-spell", notice && "is-note")}>{notice || trail.toUpperCase() || "\u00a0"}</p>
    </div>
  );
}