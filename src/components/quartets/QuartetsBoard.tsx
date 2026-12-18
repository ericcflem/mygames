import { LIVES } from "@/game/quartets";
import { useQuartets } from "@/game/quartets-store";
import { cn } from "@/lib/utils";
import { QuartetsOver } from "./QuartetsMenu";

export function QuartetsBoard() {
  const puzzle = useQuartets((s) => s.puzzle);
  const board = useQuartets((s) => s.board);
  const selected = useQuartets((s) => s.selected);
  const solved = useQuartets((s) => s.solved);
  const mistakes = useQuartets((s) => s.mistakes);
  const notice = useQuartets((s) => s.notice);
  const toggle = useQuartets((s) => s.toggle);
  const submit = useQuartets((s) => s.submit);
  const shuffleBoard = useQuartets((s) => s.shuffleBoard);
  const deselect = useQuartets((s) => s.deselect);
  const phase = useQuartets((s) => s.phase);

  if (!puzzle) return null;
  const ready = selected.length === 4 && phase === "playing";

  return (
    <div className="isolate flex min-h-0 flex-1 flex-col items-center gap-3 px-3 pb-3">
      <div className="qt-stage flex min-w-0 flex-col items-center gap-2 overflow-y-auto pt-1">
        {solved.map((g) => (
          <div key={g.category} className={cn("qt-bar", `is-${g.difficulty}`)}>
            <p className="font-display text-sm font-semibold tracking-wide">{g.category}</p>
            <p className="mt-0.5 font-sans text-xs font-semibold tracking-wider opacity-80">
              {g.words.join(" · ")}
            </p>
          </div>
        ))}
        {board.length ? (
          <div className="qt-grid">
            {board.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => toggle(word)}
                className={cn("qt-tile", selected.includes(word) && "is-on")}
              >
                {word}
              </button>
            ))}
          </div>
        ) : null}
        {phase === "won" ? <QuartetsOver won /> : null}
        {phase === "lost" ? <QuartetsOver won={false} /> : null}
      </div>

      <p className="min-h-6 font-sans text-sm tracking-wide text-muted-strong">{notice || "\u00a0"}</p>

      {phase === "playing" ? (
      <div className="flex w-full max-w-[28rem] flex-wrap items-center justify-center gap-2">
        <div className="qt-lives" aria-label={`${LIVES - mistakes} lives left`}>
          {Array.from({ length: LIVES }, (_, i) => (
            <span key={i} className={cn("qt-pip", i < mistakes && "is-on")} />
          ))}
        </div>
        <button
          type="button"
          onClick={deselect}
          className="inline-flex h-11 items-center rounded-md px-3 text-sm text-muted-strong ring-1 ring-ivory/20 hover:bg-ivory/10"
        >
          Deselect
        </button>
        <button
          type="button"
          onClick={shuffleBoard}
          className="inline-flex h-11 items-center rounded-md px-3 text-sm text-muted-strong ring-1 ring-ivory/20 hover:bg-ivory/10"
        >
          Shuffle
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={submit}
          className={cn(
            "inline-flex h-11 items-center rounded-md bg-ivory px-5 text-sm font-medium text-ink",
            !ready && "opacity-40",
          )}
        >
          Submit
        </button>
      </div>
      ) : null}
    </div>
  );
}
