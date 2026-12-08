import { maskWord } from "@/game/hangman";
import { useHangman } from "@/game/hangman-store";
import { cn } from "@/lib/utils";
import { Gallows } from "./HangmanMenu";

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"] as const;

export function HangmanBoard() {
  const word = useHangman((s) => s.word);
  const guessed = useHangman((s) => s.guessed);
  const wrong = useHangman((s) => s.wrong);
  const phase = useHangman((s) => s.phase);
  const guess = useHangman((s) => s.guess);
  const set = new Set(guessed);
  const letters = maskWord(word, set);
  const playing = phase === "playing";

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-3 px-3">
      <Gallows wrong={wrong} />
      <p className="flex flex-wrap justify-center gap-1.5 font-mono text-3xl font-semibold uppercase leading-none text-ivory" aria-label="Word">
        {letters.map((ch, i) => (
          <span
            key={i}
            className="inline-flex h-10 w-8 items-end justify-center border-b-2 border-ivory/50 pb-1"
          >
            {ch === "_" ? <span className="invisible select-none" aria-hidden>M</span> : ch}
          </span>
        ))}
      </p>
      <div className="flex w-full max-w-md flex-col items-center gap-1.5">
        {ROWS.map((row) => (
          <div key={row} className="flex justify-center gap-1">
            {row.split("").map((ch) => {
              const used = set.has(ch);
              const hit = used && word.includes(ch);
              const miss = used && !word.includes(ch);
              return (
                <button
                  key={ch}
                  type="button"
                  disabled={!playing || used}
                  onClick={() => guess(ch)}
                  className={cn(
                    "letter-key inline-flex min-h-11 min-w-8 items-center justify-center rounded-md px-1.5 text-sm font-semibold uppercase",
                    !used && "bg-ivory/15 text-ivory ring-1 ring-ivory/15 hover:bg-ivory/25",
                    hit && "bg-[var(--color-suit-green)] text-ivory",
                    miss && "bg-ivory/10 text-ivory/30",
                  )}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
