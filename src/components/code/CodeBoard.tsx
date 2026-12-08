import { Delete } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CODE_COLORS, CODE_LEN, CODE_NAMES, CODE_TRIES, type Code, type CodeMarks } from "@/game/code";
import { useCode } from "@/game/code-store";
import { cn } from "@/lib/utils";

function Peg({ color, size }: { color: number | null; size: number }) {
  return (
    <span
      className={cn("code-peg", color == null && "is-empty")}
      data-c={color == null ? undefined : color}
      style={{ width: size, height: size }}
    />
  );
}

function Pips({ marks, size }: { marks?: CodeMarks; size: number }) {
  const bits: ("exact" | "near" | "off")[] = [];
  const exact = marks?.exact ?? 0;
  const near = marks?.near ?? 0;
  for (let i = 0; i < CODE_LEN; i++) {
    if (i < exact) bits.push("exact");
    else if (i < exact + near) bits.push("near");
    else bits.push("off");
  }
  return (
    <span className="code-pips" style={{ width: size, height: size }} aria-hidden>
      {bits.map((k, i) => (
        <span key={i} className="code-pip" data-k={k} />
      ))}
    </span>
  );
}

export function CodeBoard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(44);
  const rows = useCode((s) => s.rows);
  const current = useCode((s) => s.current);
  const shakeKey = useCode((s) => s.shakeKey);
  const phase = useCode((s) => s.phase);
  const pushPeg = useCode((s) => s.pushPeg);
  const backspace = useCode((s) => s.backspace);
  const submit = useCode((s) => s.submit);
  const playing = phase === "playing";

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w < 8 || h < 8) return;
      const gap = 6;
      const rowH = (h - gap * (CODE_TRIES - 1)) / CODE_TRIES;
      const peg = Math.max(22, Math.min(52, Math.floor(rowH * 0.88)));
      setSize(peg);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const display: { guess: Code; marks?: CodeMarks; active?: boolean }[] = Array.from(
    { length: CODE_TRIES },
    (_, r) => {
      if (r < rows.length) return rows[r]!;
      if (r === rows.length) {
        return {
          guess: Array.from({ length: CODE_LEN }, (_, i) => current[i] ?? -1).map((n) => (n < 0 ? -1 : n)),
          active: true,
        };
      }
      return { guess: [] };
    },
  );

  return (
    <div className="code-play">
      <div ref={wrapRef} className="code-grid" data-shake={shakeKey || undefined}>
        {display.map((row, r) => {
          const guess = Array.from({ length: CODE_LEN }, (_, i) => {
            const v = row.guess[i];
            return v == null || v < 0 ? null : v;
          });
          return (
            <div
              key={row.active ? `a-${shakeKey}` : r}
              className={cn("code-row", row.active && "is-active", row.active && shakeKey > 0 && "is-shake")}
            >
              {guess.map((c, i) => (
                <Peg key={i} color={c} size={size} />
              ))}
              <Pips marks={row.marks} size={Math.round(size * 0.72)} />
            </div>
          );
        })}
      </div>
      <div className="code-tray">
        {Array.from({ length: CODE_COLORS }, (_, c) => (
          <button
            key={c}
            type="button"
            className="code-swatch"
            data-c={c}
            disabled={!playing}
            aria-label={CODE_NAMES[c]}
            onClick={() => pushPeg(c)}
          />
        ))}
        <button type="button" className="code-tool" disabled={!playing} aria-label="Backspace" onClick={backspace}>
          <Delete className="size-5" strokeWidth={1.75} />
        </button>
        <button type="button" className="code-tool is-enter" disabled={!playing} onClick={submit}>
          Enter
        </button>
      </div>
    </div>
  );
}
