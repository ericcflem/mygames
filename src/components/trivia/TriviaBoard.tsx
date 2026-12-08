import { TRIVIA_ROUND, catLabel } from "@/game/trivia";
import { useTrivia } from "@/game/trivia-store";
import { cn } from "@/lib/utils";
import { asset } from "@/lib/asset";

const LETTERS = ["A", "B", "C", "D"] as const;

export function TriviaBoard() {
  const round = useTrivia((s) => s.round);
  const index = useTrivia((s) => s.index);
  const picked = useTrivia((s) => s.picked);
  const mode = useTrivia((s) => s.mode);
  const pick = useTrivia((s) => s.pick);
  const next = useTrivia((s) => s.next);
  const q = round[index];
  if (!q) return null;
  const revealed = picked != null;
  const missed = revealed && picked !== q.answer;
  const last = mode === "ten" ? index >= round.length - 1 : mode === "run" && missed;

  return (
    <div className="trivia-play">
      <p className="trivia-cat">{catLabel(q.cat)}</p>
      <p className="trivia-q">{q.q}</p>
      <div className="trivia-choices" role="list">
        {q.choices.map((text, i) => {
          const state =
            !revealed ? "idle" : i === q.answer ? "good" : i === picked ? "bad" : "dim";
          return (
            <button
              key={i}
              type="button"
              role="listitem"
              className={cn("trivia-choice", `is-${state}`)}
              disabled={revealed}
              onClick={() => pick(i)}
            >
              <span className="trivia-letter">{LETTERS[i]}</span>
              <span className="trivia-text">{text}</span>
            </button>
          );
        })}
      </div>
      <div className="trivia-next-wrap">
        {revealed ? (
          <button type="button" className="trivia-next" onClick={next}>
            {last ? "See score" : "Next"}
          </button>
        ) : (
          <p className="trivia-step">
            {mode === "ten" ? `${index + 1} / ${TRIVIA_ROUND}` : "Keep going"}
          </p>
        )}
      </div>
    </div>
  );
}

export function TriviaPreview({ compact }: { compact?: boolean } = {}) {
  return (
    <img
      src={asset("trivia-owl.png")}
      alt=""
      className={cn("trivia-owl", compact && "is-compact")}
      aria-hidden
    />
  );
}
