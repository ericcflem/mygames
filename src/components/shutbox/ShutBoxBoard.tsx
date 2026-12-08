import { useEffect, useState } from "react";
import { diceTotal, dieCount, selectionOk, tilesFor } from "@/game/shutbox";
import { useShutBox } from "@/game/shutbox-store";
import { cn } from "@/lib/utils";

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DieFace({ n }: { n: number }) {
  return (
    <div className="die" aria-hidden>
      <span className="die-face">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={cn("die-pip", PIPS[n]?.includes(i) && "on")} />
        ))}
      </span>
    </div>
  );
}

export function ShutBoxBoard() {
  const size = useShutBox((s) => s.size);
  const open = useShutBox((s) => s.open);
  const dice = useShutBox((s) => s.dice);
  const selected = useShutBox((s) => s.selected);
  const hinted = useShutBox((s) => s.hinted);
  const rolling = useShutBox((s) => s.rolling);
  const phase = useShutBox((s) => s.phase);
  const toggle = useShutBox((s) => s.toggle);
  const roll = useShutBox((s) => s.roll);
  const shut = useShutBox((s) => s.shut);
  const [faces, setFaces] = useState<number[]>([1, 1]);
  const tiles = tilesFor(size);
  const diceN = dieCount(open, size);

  useEffect(() => {
    if (!rolling) {
      setFaces(dice.length ? dice : Array.from({ length: diceN }, () => 1));
      return;
    }
    let id = 0;
    const tick = () => {
      setFaces(Array.from({ length: diceN }, () => 1 + Math.floor(Math.random() * 6)));
      id = window.setTimeout(tick, 70);
    };
    tick();
    return () => window.clearTimeout(id);
  }, [rolling, dice, diceN]);

  const total = dice.length ? diceTotal(dice) : 0;
  const canShut = selectionOk(open, selected, total);
  const needRoll = !dice.length || rolling;
  const playing = phase === "playing";

  return (
    <div className="box-play">
      <div className={cn("box-lids", size === 12 && "is-12")}>
        {tiles.map((n) => (
          <button
            key={n}
            type="button"
            disabled={!playing || !open[n] || needRoll}
            aria-pressed={selected.includes(n)}
            aria-label={`Lid ${n}${open[n] ? "" : ", shut"}`}
            onClick={() => toggle(n)}
            className={cn(
              "box-lid",
              !open[n] && "is-shut",
              selected.includes(n) && "is-on",
              hinted.includes(n) && "is-hint",
            )}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="box-dice">
        {faces.map((n, i) => (
          <DieFace key={i} n={n} />
        ))}
      </div>
      <p className="box-total">
        {rolling ? "Rolling…" : dice.length ? `Total ${total}` : diceN === 1 ? "One die" : "Two dice"}
      </p>
      {needRoll || rolling ? (
        <button type="button" className="box-go" disabled={!playing || rolling} onClick={roll}>
          Roll
        </button>
      ) : (
        <button type="button" className="box-go" disabled={!playing || !canShut} onClick={shut}>
          Shut
        </button>
      )}
    </div>
  );
}
