import { Delete } from "lucide-react";
import { BOGGLE_MIN, pathWord, rotIndex, scoreWord, unrotIndex } from "@/game/boggle";
import { useBoggle } from "@/game/boggle-store";
import { cn } from "@/lib/utils";

const PREVIEW = ["B", "S", "T", "A", "P", "O", "C", "N", "V", "G", "G", "C", "W", "M", "L", "E"];
const PREVIEW_PATH = new Set([0, 5, 9, 10, 14, 15]);

export function BogglePreview({ compact }: { compact?: boolean } = {}) {
  return (
    <div className={cn("bg-preview", compact && "is-compact")} aria-hidden>
      {PREVIEW.map((ch, i) => (
        <span key={i} className={cn("bg-die", PREVIEW_PATH.has(i) && "is-on")}>
          {ch}
        </span>
      ))}
    </div>
  );
}

export function BoggleBoard() {
  const cells = useBoggle((s) => s.cells);
  const path = useBoggle((s) => s.path);
  const typed = useBoggle((s) => s.typed);
  const found = useBoggle((s) => s.found);
  const flash = useBoggle((s) => s.flash);
  const dealKey = useBoggle((s) => s.dealKey);
  const turn = useBoggle((s) => s.turn);
  const phase = useBoggle((s) => s.phase);
  const tap = useBoggle((s) => s.tap);
  const submit = useBoggle((s) => s.submit);
  const erase = useBoggle((s) => s.erase);
  const playing = phase === "playing";
  const word = pathWord(cells, path);
  const ready = playing && typed === word && word.length >= BOGGLE_MIN;
  const on = new Set(path);

  return (
    <div className="bg-play">
      <p className={cn("bg-word", flash && `is-${flash}`)} aria-live="polite">
        {typed || word ? (
          <span>{typed || word}</span>
        ) : (
          <span className="is-placeholder">Tap or type a word</span>
        )}
        {ready ? <span className="bg-pts">+{scoreWord(word)}</span> : null}
      </p>
      <div className="bg-stage">
        <div key={dealKey} className="bg-board">
          <svg className="bg-lines" viewBox="0 0 4 4" aria-hidden>
            {path.slice(1).map((b, k) => {
              const a = rotIndex(path[k]!, turn);
              const v = rotIndex(b, turn);
              return (
                <line
                  key={`${b}-${k}`}
                  x1={(a & 3) + 0.5}
                  y1={(a >> 2) + 0.5}
                  x2={(v & 3) + 0.5}
                  y2={(v >> 2) + 0.5}
                />
              );
            })}
          </svg>
          {Array.from({ length: 16 }, (_, vis) => {
            const i = unrotIndex(vis, turn);
            const ch = cells[i] ?? "";
            return (
              <button
                key={vis}
                type="button"
                disabled={!playing}
                onClick={() => tap(i)}
                className={cn("bg-die", on.has(i) && "is-on")}
                aria-label={ch === "Qu" ? "Qu" : ch}
              >
                {on.has(i) ? <span className="bg-ord">{path.indexOf(i) + 1}</span> : null}
                <span className={cn("bg-face", ch === "Qu" && "is-qu")}>{ch}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="bg-acts">
        <button type="button" className="bg-act is-ghost" onClick={erase} disabled={!playing || !typed}>
          <Delete className="size-5" strokeWidth={1.75} />
          Erase
        </button>
        <button type="button" className="bg-act" onClick={submit} disabled={!ready}>
          Enter
        </button>
      </div>
      <ul className="bg-found">
        {found.map((w) => (
          <li key={w}>
            {w}
            <span>{scoreWord(w)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
