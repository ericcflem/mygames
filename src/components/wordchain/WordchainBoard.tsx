import { Delete } from "lucide-react";
import { CHAIN_LEN } from "@/game/wordchain";
import { useWordchain } from "@/game/wordchain-store";
import { cn } from "@/lib/utils";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"] as const;

export function WordchainBoard() {
  const puzzle = useWordchain((s) => s.puzzle);
  const step = useWordchain((s) => s.step);
  const typed = useWordchain((s) => s.typed);
  const revealed = useWordchain((s) => s.revealed);
  const shakeKey = useWordchain((s) => s.shakeKey);
  const phase = useWordchain((s) => s.phase);
  const tap = useWordchain((s) => s.tap);
  const dropLast = useWordchain((s) => s.dropLast);
  const submit = useWordchain((s) => s.submit);
  const skip = useWordchain((s) => s.skip);
  const playing = phase === "playing";
  const words = puzzle?.words ?? [];
  const need = words[step]?.length ?? 0;
  const prev = step > 0 ? words[step - 1] : "";
  const canEnter = playing && typed.length === need && need > 0;

  return (
    <div className="wc-play">
      <div className="wc-main">
        <p className="wc-phrase" aria-live="polite">
          {playing && prev ? (
            <>
              <span>{prev}</span>
              <span className="wc-phrase-plus">+</span>
              <span>{typed}</span>
            </>
          ) : (
            "\u00a0"
          )}
        </p>

        <ol className="wc-chain" aria-label="Word chain">
          {words.map((word, i) => {
            const done = i < step || phase === "won";
            const current = i === step && playing;
            const letters = current
              ? word.split("").map((_, k) => typed[k] ?? "")
              : done
                ? word.split("")
                : word.split("").map(() => "");
            return (
              <li
                key={`${word}-${i}-${current ? shakeKey : 0}`}
                className="wc-row"
                data-state={current ? "now" : done ? "done" : "wait"}
              >
                <span className="wc-idx tabular-nums">{i + 1}</span>
                <span className={cn("wc-letters", current && shakeKey > 0 && "tile-shake")}>
                  {letters.map((ch, k) => (
                    <span
                      key={k}
                      className={cn(
                        "wc-cell",
                        current && k === typed.length && "is-caret",
                        current && k === 0 && "is-lock",
                        done && revealed[i] && i > 0 && "is-skip",
                      )}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="wc-keys">
        {playing ? (
          <div className="wc-acts">
            <button type="button" className="wc-act is-ghost" onClick={skip}>
              Skip
            </button>
            <button type="button" className="wc-act" onClick={submit} disabled={!canEnter}>
              Enter
            </button>
          </div>
        ) : (
          <div className="wc-acts" />
        )}
        {ROWS.map((row, ri) => (
          <div key={row} className="flex justify-center gap-1">
            {ri === 2 ? (
              <button
                type="button"
                disabled={!playing}
                onClick={dropLast}
                className="letter-key inline-flex min-h-11 min-w-10 items-center justify-center rounded-md bg-ivory/15 px-2 text-ivory ring-1 ring-ivory/15 hover:bg-ivory/25"
                aria-label="Delete"
              >
                <Delete className="size-4" strokeWidth={2} />
              </button>
            ) : null}
            {row.split("").map((ch) => (
              <button
                key={ch}
                type="button"
                disabled={!playing}
                onClick={() => tap(ch)}
                className="letter-key letter-tile min-h-11 min-w-8 flex-1 px-1.5 text-sm font-semibold uppercase hover:brightness-105"
              >
                {ch}
              </button>
            ))}
            {ri === 2 ? (
              <button
                type="button"
                disabled={!canEnter}
                onClick={submit}
                className="letter-key inline-flex min-h-11 min-w-12 items-center justify-center rounded-md bg-ivory px-2 text-xs font-semibold tracking-wide text-ink uppercase disabled:opacity-40"
              >
                Go
              </button>
            ) : null}
          </div>
        ))}
      </div>
      <span className="sr-only">{CHAIN_LEN} words</span>
    </div>
  );
}
