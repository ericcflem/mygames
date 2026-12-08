import { CAP, SORT_HUES, isComplete, type Tube } from "@/game/sort";
import { useSort } from "@/game/sort-store";
import { cn } from "@/lib/utils";

export function SortPreview({ compact }: { compact?: boolean } = {}) {
  const n = compact ? 3 : 4;
  const sample: number[][] = [
    [1, 3, 3],
    [2, 2],
    [1, 1],
  ];
  return (
    <div className={cn("ws-preview", compact && "is-compact")} aria-hidden>
      {sample.slice(0, n).map((t, i) => (
        <span key={i} className="ws-tube is-mini">
          <span className="ws-glass">
            {t.map((c, k) => (
              <i key={k} className="ws-drop" style={{ background: SORT_HUES[c - 1] }} />
            ))}
          </span>
        </span>
      ))}
    </div>
  );
}

export function SortBoard() {
  const tubes = useSort((s) => s.tubes);
  const selected = useSort((s) => s.selected);
  const hinted = useSort((s) => s.hinted);
  const tap = useSort((s) => s.tap);
  const phase = useSort((s) => s.phase);

  return (
    <div className="ws-play">
      <div className="ws-rack">
        {tubes.map((tube, i) => (
          <TubeView
            key={i}
            tube={tube}
            selected={selected === i}
            hinted={hinted === i}
            done={isComplete(tube)}
            disabled={phase !== "playing"}
            onTap={() => tap(i)}
          />
        ))}
      </div>
    </div>
  );
}

function TubeView({
  tube,
  selected,
  hinted,
  done,
  disabled,
  onTap,
}: {
  tube: Tube;
  selected: boolean;
  hinted: boolean;
  done: boolean;
  disabled: boolean;
  onTap: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onTap}
      aria-label={done ? "Sorted tube" : tube.length ? `Tube, ${tube.length} of ${CAP}` : "Empty tube"}
      aria-pressed={selected}
      className={cn("ws-tube", selected && "is-on", hinted && "is-hint", done && "is-done")}
    >
      <span className="ws-glass">
        {Array.from({ length: CAP }, (_, slot) => {
          const color = tube[slot];
          if (!color) return <i key={slot} className="ws-drop is-empty" />;
          return <i key={slot} className="ws-drop" style={{ background: SORT_HUES[(color - 1) % SORT_HUES.length] }} />;
        })}
      </span>
    </button>
  );
}
