import { useRef, type CSSProperties, type PointerEvent } from "react";
import { EXIT_ROW, LOCK_SIZE, slideRange, type Car } from "@/game/gridlock";
import { useGridlock } from "@/game/gridlock-store";
import { cn } from "@/lib/utils";

export function GridlockBoard() {
  const cars = useGridlock((s) => s.cars);
  const phase = useGridlock((s) => s.phase);
  const hintId = useGridlock((s) => s.hintId);
  const beginDrag = useGridlock((s) => s.beginDrag);
  const dragTo = useGridlock((s) => s.dragTo);
  const endDrag = useGridlock((s) => s.endDrag);
  const boardRef = useRef<HTMLDivElement>(null);
  const grab = useRef<{ dir: "h" | "v"; offset: number } | null>(null);

  const onDown = (e: PointerEvent<HTMLButtonElement>, car: Car) => {
    if (phase !== "playing") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = boardRef.current?.getBoundingClientRect();
    if (!box) return;
    const cell = box.width / LOCK_SIZE;
    const offset =
      car.dir === "h" ? (e.clientX - box.left) / cell - car.c : (e.clientY - box.top) / cell - car.r;
    grab.current = { dir: car.dir, offset };
    beginDrag(car.id);
  };

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    const g = grab.current;
    if (!g || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = boardRef.current?.getBoundingClientRect();
    if (!box) return;
    const cell = box.width / LOCK_SIZE;
    const raw = g.dir === "h" ? (e.clientX - box.left) / cell - g.offset : (e.clientY - box.top) / cell - g.offset;
    dragTo(Math.round(raw));
  };

  const onUp = () => {
    grab.current = null;
    endDrag();
  };

  return (
    <div className="lock-play">
      <div
        ref={boardRef}
        className={cn("lock-lot", (phase === "cleared" || phase === "won") && "is-out")}
        style={{ "--n": LOCK_SIZE, "--exit": EXIT_ROW } as CSSProperties}
      >
        <div className="lock-exit" aria-hidden />
        {cars.map((car) => {
          const range = slideRange(cars, car.id);
          const stuck = range.min === range.max;
          return (
            <button
              key={car.id}
              type="button"
              className={cn(
                "lock-car",
                car.dir === "v" && "is-v",
                car.id === 0 && "is-hero",
                car.id === hintId && "is-hint",
                phase === "cleared" && car.id === 0 && "is-leaving",
              )}
              data-tone={car.id === 0 ? 0 : ((car.id - 1) % 8) + 1}
              style={
                {
                  "--r": car.r,
                  "--c": car.c,
                  "--len": car.len,
                } as CSSProperties
              }
              aria-label={car.id === 0 ? "Hero car" : `Car ${car.id}`}
              disabled={phase !== "playing" || stuck}
              onPointerDown={(e) => onDown(e, car)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              <span className="lock-car-face">{car.id === 0 ? <span className="lock-arrow" /> : null}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
