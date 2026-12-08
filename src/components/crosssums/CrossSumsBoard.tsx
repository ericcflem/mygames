import { lineRemaining } from "@/game/crosssums";
import { useCrossSums } from "@/game/crosssums-store";
import { cn } from "@/lib/utils";

export function CrossSumsBoard() {
  const puzzle = useCrossSums((s) => s.puzzle);
  const marks = useCrossSums((s) => s.marks);
  const tool = useCrossSums((s) => s.tool);
  const phase = useCrossSums((s) => s.phase);
  const flash = useCrossSums((s) => s.flash);
  const tap = useCrossSums((s) => s.tap);
  if (!puzzle) return null;
  const n = puzzle.size;
  const playing = phase === "playing";
  const lost = phase === "lost";

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center px-3">
      <div
        className="cross-board"
        style={{ gridTemplateColumns: `2.4rem repeat(${n}, minmax(2.4rem, 1fr))` }}
      >
        <div className="cross-sum" />
        {puzzle.colSum.map((sum, c) => {
          const rem = lineRemaining(puzzle, marks, "col", c);
          return (
            <div key={`c${c}`} className={cn("cross-sum", rem === sum && "is-met")}>
              {sum}
            </div>
          );
        })}
        {Array.from({ length: n }, (_, r) => (
          <div key={`row-${r}`} className="contents">
            <div
              className={cn("cross-sum", lineRemaining(puzzle, marks, "row", r) === puzzle.rowSum[r] && "is-met")}
            >
              {puzzle.rowSum[r]}
            </div>
            {Array.from({ length: n }, (_, c) => {
              const i = r * n + c;
              const mark = marks[i]!;
              const showLock = mark === "lock" || (lost && puzzle.keep[i]);
              const showErase = mark === "erase" || (lost && !puzzle.keep[i] && mark !== "lock");
              return (
                <button
                  key={i}
                  type="button"
                  disabled={!playing || mark !== "idle"}
                  onClick={() => tap(i)}
                  className={cn(
                    "cross-cell",
                    showLock && "is-lock",
                    showErase && "is-erase",
                    flash === i && "is-flash",
                    playing && mark === "idle" && (tool === "erase" ? "tool-erase" : "tool-lock"),
                  )}
                >
                  {puzzle.values[i]}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
