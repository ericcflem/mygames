import { Delete } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MAX_GUESSES, WORD_LEN, type Mark } from "@/game/word";
import { useWord } from "@/game/word-store";
import { cn } from "@/lib/utils";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"] as const;

function Tile({
  letter,
  mark,
  pop,
  delay,
  size,
  selected,
  onSelect,
}: {
  letter: string;
  mark?: Mark;
  pop?: boolean;
  delay?: number;
  size: number;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const className = cn("letter-tile", pop && "letter-pop", selected && "is-caret");
  const style = {
    width: size,
    height: size,
    fontSize: size * 0.48,
    animationDelay: delay ? `${delay}ms` : undefined,
  };
  if (onSelect) {
    return (
      <button
        type="button"
        aria-label={letter ? letter : "Empty"}
        aria-pressed={selected}
        className={className}
        style={style}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onSelect}
      >
        {letter}
      </button>
    );
  }
  return (
    <div className={className} data-mark={mark} style={style}>
      {letter}
    </div>
  );
}

export function WordBoard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(52);
  const guesses = useWord((s) => s.guesses);
  const slots = useWord((s) => s.slots);
  const cursor = useWord((s) => s.cursor);
  const picked = useWord((s) => s.picked);
  const marks = useWord((s) => s.marks);
  const keyMarks = useWord((s) => s.keyMarks);
  const shakeKey = useWord((s) => s.shakeKey);
  const typeLetter = useWord((s) => s.typeLetter);
  const backspace = useWord((s) => s.backspace);
  const setCursor = useWord((s) => s.setCursor);
  const submit = useWord((s) => s.submit);
  const lastRow = guesses.length - 1;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w < 8 || h < 8) return;
      const gap = 6;
      const tw = (w - gap * (WORD_LEN - 1)) / WORD_LEN;
      const th = (h - gap * (MAX_GUESSES - 1)) / MAX_GUESSES;
      setSize(Math.max(28, Math.min(64, Math.floor(Math.min(tw, th)))));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rows = Array.from({ length: MAX_GUESSES }, (_, r) => {
    if (r < guesses.length) return { letters: guesses[r]!.split(""), marks: marks[r], pop: r === lastRow, live: false };
    if (r === guesses.length) {
      return {
        letters: Array.from({ length: WORD_LEN }, (_, i) => slots[i] ?? ""),
        marks: undefined,
        pop: false,
        live: true,
      };
    }
    return { letters: Array.from({ length: WORD_LEN }, () => ""), marks: undefined, pop: false, live: false };
  });

  const gap = 6;
  const gridW = WORD_LEN * size + (WORD_LEN - 1) * gap;

  return (
    <div className="flex h-full min-h-0 flex-col px-3">
      <div ref={wrapRef} className="flex min-h-0 flex-1 items-center justify-center">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${WORD_LEN}, ${size}px)`,
            gap,
          }}
        >
          {rows.map((row, r) =>
            row.letters.map((ch, c) => (
              <div
                key={`${r}-${c}-${shakeKey}`}
                className={cn(r === guesses.length && shakeKey > 0 && "tile-shake")}
              >
                <Tile
                  letter={ch}
                  mark={row.marks?.[c]}
                  pop={row.pop}
                  delay={row.pop ? c * 80 : 0}
                  size={size}
                  selected={row.live && picked && cursor === c}
                  onSelect={row.live ? () => setCursor(c) : undefined}
                />
              </div>
            )),
          )}
        </div>
      </div>

      <div
        className="mx-auto w-full shrink-0 space-y-1.5 pt-2 pb-1"
        style={{ maxWidth: Math.round(gridW * 1.5) }}
      >
        {ROWS.map((row, ri) => (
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
                data-mark={keyMarks[ch]}
                className={cn(
                  "letter-tile letter-key min-w-0 flex-1 text-sm",
                  !keyMarks[ch] && "hover:brightness-105",
                )}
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
    </div>
  );
}
