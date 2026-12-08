import { Delete } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { lockedFromGuesses, sideBank, squareKeyMarks } from "@/game/squarely";
import { useSquarely } from "@/game/squarely-store";
import { WORD_LEN } from "@/game/word";
import { cn } from "@/lib/utils";
import { SquarelyOver } from "./SquarelyMenu";

const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"] as const;

export function SquarelyBoard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(48);
  const rows = useSquarely((s) => s.rows);
  const guesses = useSquarely((s) => s.guesses);
  const slots = useSquarely((s) => s.slots);
  const cursor = useSquarely((s) => s.cursor);
  const shakeKey = useSquarely((s) => s.shakeKey);
  const notice = useSquarely((s) => s.notice);
  const phase = useSquarely((s) => s.phase);
  const typeLetter = useSquarely((s) => s.typeLetter);
  const backspace = useSquarely((s) => s.backspace);
  const submit = useSquarely((s) => s.submit);
  const setCursor = useSquarely((s) => s.setCursor);
  const setViewOpen = useSquarely((s) => s.setViewOpen);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w < 8 || h < 8) return;
      const gap = 6;
      const tw = (w - gap * 6 - 8) / 6;
      const th = (h - gap * 6 - 12) / 6;
      setSize(Math.max(30, Math.min(58, Math.floor(Math.min(tw, th)))));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!rows) return null;

  const keys = squareKeyMarks(rows, guesses);
  const gap = 6;

  return (
    <div className="flex h-full min-h-0 flex-col px-3">
      <div ref={wrapRef} className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <div className="flex w-fit max-w-full flex-col items-center">
        <div className="sq-board" style={{ gap, ["--sq" as string]: `${size}px` }}>
          {Array.from({ length: WORD_LEN }, (_, i) => (
            <button
              key={`in-${i}`}
              type="button"
              className={cn("letter-tile sq-in", shakeKey > 0 && "tile-shake", cursor === i && "is-caret")}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setCursor(i)}
            >
              {slots[i]?.toUpperCase() ?? ""}
            </button>
          ))}
          <button
            type="button"
            className="sq-view"
            onClick={() => setViewOpen(true)}
            aria-label="View guesses"
          >
            <span className="sq-view-n">{guesses.length}</span>
            <span className="sq-view-l">view</span>
          </button>

          {rows.map((answer, r) => {
            const locked = lockedFromGuesses(answer, guesses);
            const bank = sideBank(answer, guesses);
            return (
              <div key={`row-${r}`} className="contents">
                {locked.map((ch, c) => (
                  <div
                    key={`${r}-${c}`}
                    className="letter-tile"
                    data-mark={ch ? "correct" : undefined}
                  >
                    {ch ? ch.toUpperCase() : ""}
                  </div>
                ))}
                <div className="sq-bank" data-mark={bank ? "present" : undefined} data-n={Math.min(5, bank.length || 1)}>
                  {bank}
                </div>
              </div>
            );
          })}
        </div>
        <p className={cn("sq-note", notice && "is-on")}>{notice || "\u00a0"}</p>
        {phase === "won" ? <SquarelyOver /> : null}
        </div>
      </div>

      {phase === "won" ? null : (
      <div className="mx-auto w-full shrink-0 space-y-1.5 pt-1 pb-1" style={{ maxWidth: size * 12 }}>
        {KEYS.map((row, ri) => (
          <div key={row} className="flex justify-center gap-1">
            {ri === 2 ? (
              <button
                type="button"
                onClick={submit}
                className="letter-key rounded-md bg-ivory px-2 text-xs font-medium text-ink"
              >
                Enter
              </button>
            ) : null}
            {row.split("").map((ch) => (
              <button
                key={ch}
                type="button"
                aria-label={ch}
                onClick={() => typeLetter(ch)}
                data-mark={keys[ch]}
                className={cn("letter-tile letter-key min-w-0 flex-1 text-sm", !keys[ch] && "hover:brightness-105")}
              >
                {ch}
              </button>
            ))}
            {ri === 2 ? (
              <button
                type="button"
                aria-label="Delete"
                onClick={backspace}
                className="letter-key inline-flex items-center justify-center rounded-md bg-ivory/15 px-2 text-ivory"
              >
                <Delete className="size-5" strokeWidth={1.75} />
              </button>
            ) : null}
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
