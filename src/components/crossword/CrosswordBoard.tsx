import { Delete } from "lucide-react";
import type { CSSProperties } from "react";
import { cellNum, wordAt, wrongCells } from "@/game/crossword";
import { useCrossword } from "@/game/crossword-store";
import { cn } from "@/lib/utils";

const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"] as const;

const PREVIEW: (string | null)[][] = [
  ["", null, "W", null, null],
  ["C", "R", "O", "S", "S"],
  ["", null, "R", null, ""],
  [null, null, "D", null, null],
  [null, "", "S", "", ""],
];

export function CrosswordPreview({ compact }: { compact?: boolean } = {}) {
  return (
    <div className={cn("xw-preview", compact && "is-compact")} aria-hidden>
      {PREVIEW.flatMap((row, r) =>
        row.map((ch, c) => (
          <span
            key={`${r}-${c}`}
            className={cn("xw-cell", ch == null && "is-black")}
          >
            {ch ? <span className="xw-letter">{ch}</span> : null}
          </span>
        )),
      )}
    </div>
  );
}

export function CrosswordBoard() {
  const puzzle = useCrossword((s) => s.puzzle);
  const fill = useCrossword((s) => s.fill);
  const dir = useCrossword((s) => s.dir);
  const sr = useCrossword((s) => s.r);
  const sc = useCrossword((s) => s.c);
  const phase = useCrossword((s) => s.phase);
  const checkErrors = useCrossword((s) => s.checkErrors);
  const select = useCrossword((s) => s.select);
  const type = useCrossword((s) => s.type);
  const erase = useCrossword((s) => s.erase);
  const toggleDir = useCrossword((s) => s.toggleDir);
  const setCluesOpen = useCrossword((s) => s.setCluesOpen);
  if (!puzzle) return null;

  const n = puzzle.size;
  const word = wordAt(puzzle, sr, sc, dir);
  const bad = checkErrors ? wrongCells(puzzle, fill) : new Set<string>();
  const playing = phase === "playing";
  const showHi = playing || phase === "paused";

  return (
    <div className="xw-play">
      <div className="xw-clue">
        <button
          type="button"
          className="xw-clue-tag"
          onClick={() => playing && toggleDir()}
          disabled={!playing}
        >
          {word ? `${word.number} ${dir === "across" ? "Across" : "Down"}` : dir === "across" ? "Across" : "Down"}
        </button>
        <button
          type="button"
          className="xw-clue-text"
          onClick={() => playing && setCluesOpen(true)}
          disabled={!playing}
        >
          {word?.clue ?? "Tap a square"}
        </button>
      </div>
      <div className="xw-stage">
        <div className="xw-board" style={{ "--n": String(n) } as CSSProperties}>
          <div className="xw-grid" role="grid" aria-label="Crossword">
            {puzzle.grid.map((row, r) =>
              row.map((ans, c) => {
                const white = ans != null;
                const key = `${r},${c}`;
                const num = white ? cellNum(puzzle, r, c) : null;
                const letter = fill[r]![c] || "";
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!playing || !white}
                    aria-label={
                      white
                        ? `Row ${r + 1} column ${c + 1}${num ? `, ${num}` : ""}${letter ? `, ${letter}` : ", empty"}`
                        : undefined
                    }
                    onClick={() => select(r, c)}
                    className={cn(
                      "xw-cell",
                      !white && "is-black",
                      white && showHi && sr === r && sc === c && "is-sel",
                      white && bad.has(key) && "is-bad",
                    )}
                  >
                    {num ? <span className="xw-num">{num}</span> : null}
                    {white && letter ? <span className="xw-letter">{letter}</span> : null}
                  </button>
                );
              }),
            )}
          </div>
          {word && showHi ? (
            <div
              className={cn("xw-ring", dir === "across" ? "is-across" : "is-down")}
              style={
                {
                  "--r": String(word.row),
                  "--c": String(word.col),
                  "--len": String(word.length),
                } as CSSProperties
              }
              aria-hidden
            />
          ) : null}
        </div>
      </div>
      <div className="xw-keys">
        {ROWS.map((row, i) => (
          <div key={row} className="xw-key-row">
            {i === 2 ? (
              <button type="button" className="xw-key is-wide" onClick={toggleDir} disabled={!playing} aria-label="Switch direction">
                {dir === "across" ? "Across" : "Down"}
              </button>
            ) : null}
            {row.split("").map((ch) => (
              <button
                key={ch}
                type="button"
                disabled={!playing}
                onClick={() => type(ch)}
                className="xw-key"
                aria-label={ch}
              >
                {ch}
              </button>
            ))}
            {i === 2 ? (
              <button type="button" className="xw-key is-wide" onClick={erase} disabled={!playing} aria-label="Erase">
                <Delete className="size-5" strokeWidth={1.75} />
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
