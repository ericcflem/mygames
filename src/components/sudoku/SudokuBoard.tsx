import { useEffect, useRef, useState } from "react";
import { conflicts, notesList, sameUnit } from "@/game/sudoku";
import { useSudoku } from "@/game/sudoku-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";

export function SudokuBoard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(36);
  const grid = useSudoku((s) => s.grid);
  const given = useSudoku((s) => s.given);
  const notes = useSudoku((s) => s.notes);
  const solution = useSudoku((s) => s.solution);
  const selected = useSudoku((s) => s.selected);
  const notesOn = useSudoku((s) => s.notesOn);
  const select = useSudoku((s) => s.select);
  const enter = useSudoku((s) => s.enter);
  const erase = useSudoku((s) => s.erase);
  const toggleNotes = useSudoku((s) => s.toggleNotes);
  const checkErrors = useGame((s) => s.records.sudoku.checkErrors);
  const bad = conflicts(grid);
  const selVal = selected != null ? grid[selected] : 0;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const padH = 118;
      const side = Math.max(180, Math.min(w - 8, h - padH));
      setSize(Math.floor(side / 9));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const board = size * 9;

  return (
    <div ref={wrapRef} className="flex h-full min-h-0 flex-col items-center justify-center px-2">
      <div
        className="sudoku-board"
        style={{ width: board, height: board, gridTemplateColumns: `repeat(9, ${size}px)` }}
      >
        {grid.map((n, i) => {
          const r = Math.floor(i / 9);
          const c = i % 9;
          const isSel = selected === i;
          const inUnit = selected != null && sameUnit(selected, i);
          const match = Boolean(selVal && n === selVal);
          const wrong = Boolean(checkErrors && n && !given[i] && n !== solution[i]);
          const clash = Boolean(n && bad[i]);
          return (
            <button
              key={i}
              type="button"
              aria-label={`Row ${r + 1} column ${c + 1}${n ? `, ${n}` : ""}`}
              onClick={() => select(i)}
              className={cn(
                "sudoku-cell",
                c % 3 === 0 && c !== 0 && "box-l",
                r % 3 === 0 && r !== 0 && "box-t",
                isSel && "is-sel",
                inUnit && !isSel && "in-unit",
                match && !isSel && "is-match",
                (clash || wrong) && "is-bad",
                given[i] && "is-given",
              )}
              style={{ width: size, height: size, fontSize: Math.max(16, size * 0.48) }}
            >
              {n ? (
                n
              ) : notes[i] ? (
                <span className="sudoku-notes">
                  {notesList(notes[i]!).map((d) => (
                    <span key={d} style={{ gridArea: `${Math.ceil(d / 3)} / ${((d - 1) % 3) + 1}` }}>
                      {d}
                    </span>
                  ))}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex w-full max-w-sm flex-col items-center gap-1.5">
        <div className="grid w-full grid-cols-9 gap-1">
          {([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => enter(d)}
              className="inline-flex h-11 items-center justify-center rounded-md bg-ivory/15 font-sans text-base font-semibold text-ivory ring-1 ring-ivory/15 hover:bg-ivory/25"
            >
              {d}
            </button>
          ))}
        </div>
        <div className="flex w-full gap-2">
          <button
            type="button"
            onClick={toggleNotes}
            aria-pressed={notesOn}
            className={cn(
              "inline-flex h-11 flex-1 items-center justify-center rounded-md text-sm font-medium ring-1",
              notesOn ? "bg-ivory text-ink ring-ivory" : "text-muted-strong ring-ivory/20 hover:bg-ivory/10",
            )}
          >
            Notes
          </button>
          <button
            type="button"
            onClick={erase}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-md text-sm font-medium text-muted-strong ring-1 ring-ivory/20 hover:bg-ivory/10"
          >
            Erase
          </button>
        </div>
      </div>
    </div>
  );
}
