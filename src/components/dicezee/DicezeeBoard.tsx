import { House } from "lucide-react";
import {
  CAT_LABEL,
  LOWER,
  UPPER,
  grandTotal,
  upperBonus,
  upperSubtotal,
  scoreOptions,
  type Cat,
} from "@/game/dicezee";
import { useDicezee } from "@/game/dicezee-store";
import { cn } from "@/lib/utils";

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function Face({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn("die-face", className)}>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={cn("die-pip", PIPS[n]?.includes(i) && "on")} />
      ))}
    </span>
  );
}

function MiniDie({ n }: { n: number }) {
  return (
    <span className="zee-mini" aria-hidden>
      <Face n={n} />
    </span>
  );
}

function CatMark({ cat }: { cat: Cat }) {
  const i = UPPER.indexOf(cat);
  if (i >= 0) return <MiniDie n={i + 1} />;
  if (cat === "threeKind") return <span className="zee-txt">3×</span>;
  if (cat === "fourKind") return <span className="zee-txt">4×</span>;
  if (cat === "fullHouse") return <House className="size-4" strokeWidth={2.2} />;
  if (cat === "smallStraight") return <span className="zee-txt zee-txt-sm">SMALL</span>;
  if (cat === "largeStraight") return <span className="zee-txt zee-txt-sm">LARGE</span>;
  if (cat === "dicezee") return <span className="zee-txt zee-zee">ZEE</span>;
  return <span className="zee-txt">?</span>;
}

function ScoreCell({
  value,
  ghost,
  open,
  seat,
  label,
  onClick,
}: {
  value: number | null;
  ghost?: number;
  open: boolean;
  seat: "you" | "cpu";
  label: string;
  onClick?: () => void;
}) {
  const filled = value != null;
  const show = filled ? value : open ? ghost : null;
  const cls = cn(
    "zee-cell",
    seat === "you" ? "zee-you" : "zee-cpu",
    filled && "is-filled",
    open && !filled && "is-open",
    open && ghost != null && ghost > 0 && "is-hot",
  );
  if (open && onClick) {
    return (
      <button type="button" className={cls} onClick={onClick} aria-label={`${label}, ${show ?? "empty"}`}>
        {show ?? ""}
      </button>
    );
  }
  return <span className={cls}>{filled ? value : ""}</span>;
}

function Die({
  n,
  held,
  onClick,
  disabled,
  blank,
}: {
  n: number;
  held: boolean;
  onClick: () => void;
  disabled: boolean;
  blank: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={blank ? "Not rolled" : `${n}${held ? ", held" : ""}`}
      aria-pressed={held}
      disabled={disabled}
      onClick={onClick}
      className={cn("die zee-die", held && "die-held", blank && "is-blank")}
    >
      {blank ? <span className="zee-star" aria-hidden /> : <Face n={n} />}
    </button>
  );
}

export function DicezeeBoard() {
  const you = useDicezee((s) => s.you);
  const cpu = useDicezee((s) => s.cpu);
  const dice = useDicezee((s) => s.dice);
  const held = useDicezee((s) => s.held);
  const rollsLeft = useDicezee((s) => s.rollsLeft);
  const rolled = useDicezee((s) => s.rolled);
  const turn = useDicezee((s) => s.turn);
  const roll = useDicezee((s) => s.roll);
  const toggleHold = useDicezee((s) => s.toggleHold);
  const score = useDicezee((s) => s.score);
  const yours = turn === "you";
  const ghosts = rolled && yours ? scoreOptions(dice, you) : [];
  const ghostOf = (cat: Cat) => ghosts.find((g) => g.cat === cat)?.score;
  const used = 3 - rollsLeft;
  const youTotal = grandTotal(you);
  const cpuTotal = grandTotal(cpu);

  const row = (cat: Cat) => (
    <div key={cat} className="zee-row">
      <span className="zee-mark" title={CAT_LABEL[cat]} aria-hidden>
        <CatMark cat={cat} />
      </span>
      <ScoreCell
        value={you.scores[cat]}
        ghost={ghostOf(cat)}
        open={yours && rolled && you.scores[cat] == null}
        seat="you"
        label={CAT_LABEL[cat]}
        onClick={yours && rolled ? () => score(cat) : undefined}
      />
      <ScoreCell value={cpu.scores[cat]} open={false} seat="cpu" label={CAT_LABEL[cat]} />
    </div>
  );

  return (
    <div className="zee-play">
      <div className="zee-vs" aria-live="polite">
        <span className={cn("zee-vs-seat is-you", turn === "you" && "is-turn")}>
          <small>You</small>
          <b>{youTotal}</b>
        </span>
        <span className="zee-vs-mid">VS</span>
        <span className={cn("zee-vs-seat is-cpu", turn === "cpu" && "is-turn")}>
          <small>CPU</small>
          <b>{cpuTotal}</b>
        </span>
      </div>
      <div className="zee-pad">
        <div className="zee-col">
          {UPPER.map(row)}
          <div className="zee-row zee-bonus">
            <span className="zee-bonus-lab">
              BONUS
              <em>+35</em>
            </span>
            <span className={cn("zee-meter", upperBonus(you) ? "is-on" : undefined)}>
              {upperBonus(you) ? "+35" : `${upperSubtotal(you)}/63`}
            </span>
            <span className={cn("zee-meter", upperBonus(cpu) ? "is-on" : undefined)}>
              {upperBonus(cpu) ? "+35" : `${upperSubtotal(cpu)}/63`}
            </span>
          </div>
        </div>
        <div className="zee-col">
          {LOWER.map(row)}
        </div>
      </div>
      <div className="zee-tray">
        <div className="zee-dice">
          {dice.map((n, i) => (
            <Die
              key={i}
              n={n}
              blank={!rolled}
              held={rolled && held[i]!}
              disabled={!yours || !rolled}
              onClick={() => toggleHold(i)}
            />
          ))}
        </div>
        <div className="zee-roll-row">
          <button
            type="button"
            onClick={roll}
            disabled={!yours || rollsLeft <= 0}
            className="zee-roll"
            aria-label={rolled ? `Roll again, ${rollsLeft} of 3 left` : "Roll the dice"}
          >
            Roll
            <span className="zee-pips" aria-hidden title="Rolls">
              {[1, 2, 3].map((n) => (
                <i key={n} className={cn(used >= n && "is-done", used + 1 === n && rolled && "is-next")} />
              ))}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
