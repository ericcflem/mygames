import { useState } from "react";
import { FLEET, N, cellsFor, rc, type Dir, type PlacedShip, type Sea, type ShipId } from "@/game/fleet";
import { useFleet } from "@/game/fleet-store";
import { cn } from "@/lib/utils";

const COLS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

function shipAt(ships: PlacedShip[], i: number) {
  return ships.find((s) => s.cells.includes(i));
}

function Grid({
  sea,
  showShips,
  ghost,
  last,
  disabled,
  onCell,
  compact,
  label,
}: {
  sea: Sea;
  showShips: boolean;
  ghost?: number[] | null;
  last?: number | null;
  disabled?: boolean;
  onCell?: (i: number) => void;
  compact?: boolean;
  label: string;
}) {
  return (
    <div className={cn("ft-grid-wrap", compact && "is-compact")}>
      <p className="ft-label">{label}</p>
      <div className="ft-grid" role="grid" aria-label={label} style={{ "--n": N } as React.CSSProperties}>
        {compact ? null : (
          <>
            <span className="ft-corner" />
            {COLS.map((c) => (
              <span key={c} className="ft-colhead">
                {c}
              </span>
            ))}
            {Array.from({ length: N }, (_, r) => (
              <span key={`r${r}`} className="ft-rowhead" style={{ gridRow: r + 2, gridColumn: 1 }}>
                {r + 1}
              </span>
            ))}
          </>
        )}
        {sea.marks.map((mark, i) => {
          const { r, c } = rc(i);
          const ship = showShips ? shipAt(sea.ships, i) : sea.ships.find((s) => s.sunk && s.cells.includes(i));
          const inGhost = ghost?.includes(i);
          return (
            <button
              key={i}
              type="button"
              role="gridcell"
              disabled={disabled}
              aria-label={`${COLS[c]}${r + 1}${mark === 2 ? " hit" : mark === 1 ? " miss" : ""}`}
              onClick={() => onCell?.(i)}
              className={cn(
                "ft-cell",
                mark === 1 && "is-miss",
                mark === 2 && "is-hit",
                ship && "is-ship",
                ship?.sunk && "is-sunk",
                inGhost && "is-ghost",
                last === i && "is-last",
              )}
              style={compact ? undefined : { gridRow: r + 2, gridColumn: c + 2 }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function FleetPreview({ compact }: { compact?: boolean }) {
  const n = compact ? 4 : 5;
  const hits = new Set([1, 5]);
  const miss = new Set([2, 7, 11]);
  const ship = new Set([0, 1, 2]);
  return (
    <div className={cn("ft-preview", compact && "is-compact")} aria-hidden>
      {Array.from({ length: n * n }, (_, i) => (
        <span
          key={i}
          className={cn(
            "ft-cell",
            ship.has(i) && "is-ship",
            hits.has(i) && "is-hit",
            miss.has(i) && "is-miss",
          )}
        />
      ))}
    </div>
  );
}

export function FleetBoard() {
  const phase = useFleet((s) => s.phase);
  const you = useFleet((s) => s.you);
  const cpu = useFleet((s) => s.cpu);
  const turn = useFleet((s) => s.turn);
  const holding = useFleet((s) => s.holding);
  const dir = useFleet((s) => s.dir);
  const lastYou = useFleet((s) => s.lastYou);
  const lastCpu = useFleet((s) => s.lastCpu);
  const drop = useFleet((s) => s.drop);
  const hold = useFleet((s) => s.hold);
  const shoot = useFleet((s) => s.shoot);
  const [hover, setHover] = useState<number | null>(null);

  const placing = phase === "placing";
  const playing = phase === "playing";
  const spec = holding ? FLEET.find((s) => s.id === holding) : null;
  const ghost = placing && spec && hover != null ? cellsFor(hover, dir, spec.len) : null;

  return (
    <div className={cn("ft-play", placing && "is-place")}>
      {placing ? (
        <div
          className="ft-place"
          onPointerMove={(e) => {
            const btn = (e.target as HTMLElement).closest("[data-cell]");
            if (!btn) return;
            const i = Number((btn as HTMLElement).dataset.cell);
            if (!Number.isNaN(i)) setHover(i);
          }}
          onPointerLeave={() => setHover(null)}
        >
          <PlaceGrid sea={you} ghost={ghost} dir={dir} holding={holding} onDrop={drop} onHold={hold} />
        </div>
      ) : (
        <>
          <Grid
            sea={cpu}
            showShips={phase === "won" || phase === "lost"}
            last={lastYou}
            disabled={!playing || turn !== "you"}
            onCell={shoot}
            label="Their waters"
          />
          <Grid sea={you} showShips last={lastCpu} disabled compact label="Your waters" />
        </>
      )}
    </div>
  );
}

function PlaceGrid({
  sea,
  ghost,
  holding,
  onDrop,
  onHold,
}: {
  sea: Sea;
  ghost: number[] | null;
  dir: Dir;
  holding: ShipId | null;
  onDrop: (i: number) => void;
  onHold: (id: ShipId) => void;
}) {
  return (
    <div className="ft-grid-wrap">
      <p className="ft-label">Your waters</p>
      <div className="ft-grid" role="grid" aria-label="Place your fleet" style={{ "--n": N } as React.CSSProperties}>
        <span className="ft-corner" />
        {COLS.map((c) => (
          <span key={c} className="ft-colhead">
            {c}
          </span>
        ))}
        {Array.from({ length: N }, (_, r) => (
          <span key={`r${r}`} className="ft-rowhead" style={{ gridRow: r + 2, gridColumn: 1 }}>
            {r + 1}
          </span>
        ))}
        {sea.marks.map((_, i) => {
          const { r, c } = rc(i);
          const ship = shipAt(sea.ships, i);
          const inGhost = ghost?.includes(i);
          return (
            <button
              key={i}
              type="button"
              data-cell={i}
              role="gridcell"
              aria-label={`${COLS[c]}${r + 1}`}
              onClick={() => {
                if (ship && !holding) onHold(ship.id);
                else onDrop(i);
              }}
              className={cn("ft-cell", ship && "is-ship", inGhost && "is-ghost")}
              style={{ gridRow: r + 2, gridColumn: c + 2 }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function FleetTray() {
  const you = useFleet((s) => s.you);
  const holding = useFleet((s) => s.holding);
  const dir = useFleet((s) => s.dir);
  const hold = useFleet((s) => s.hold);
  const setDir = useFleet((s) => s.setDir);
  const scatter = useFleet((s) => s.scatter);
  const ready = useFleet((s) => s.ready);
  const placed = you.ships.length === FLEET.length;
  return (
    <div className="ft-tray">
      <div className="ft-ships">
        {FLEET.map((s) => {
          const on = you.ships.find((p) => p.id === s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => hold(s.id)}
              className={cn("ft-chip", on && "is-set", holding === s.id && "is-on")}
            >
              <span className="ft-pips" aria-hidden>
                {Array.from({ length: s.len }, (_, i) => (
                  <i key={i} />
                ))}
              </span>
              {s.name}
            </button>
          );
        })}
      </div>
      <div className="ft-tray-acts">
        <button type="button" className="ft-act" onClick={() => setDir(dir === "E" ? "S" : "E")}>
          {dir === "E" ? "Rotate down" : "Rotate across"}
        </button>
        <button type="button" className="ft-act" onClick={scatter}>
          Scatter
        </button>
        <button type="button" className={cn("ft-act is-ready", !placed && "is-off")} onClick={ready} disabled={!placed}>
          Ready
        </button>
      </div>
    </div>
  );
}

export function FleetStatus() {
  const you = useFleet((s) => s.you);
  const cpu = useFleet((s) => s.cpu);
  return (
    <div className="ft-status">
      <p className="ft-status-h is-theirs">Theirs</p>
      <p className="ft-status-h is-mid" />
      <p className="ft-status-h is-yours">Yours</p>
      {FLEET.map((s) => {
        const theirs = cpu.ships.find((p) => p.id === s.id);
        const yours = you.ships.find((p) => p.id === s.id);
        return (
          <div key={s.id} className="ft-status-row">
            <Pips n={s.len} sunk={Boolean(theirs?.sunk)} side="theirs" />
            <span className={cn("ft-status-name", (theirs?.sunk || yours?.sunk) && "is-sunk")}>{s.name}</span>
            <Pips n={s.len} sunk={Boolean(yours?.sunk)} side="yours" />
          </div>
        );
      })}
    </div>
  );
}

function Pips({ n, sunk, side }: { n: number; sunk: boolean; side: "theirs" | "yours" }) {
  return (
    <span className={cn("ft-pips", `is-${side}`, sunk && "is-sunk")}>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} className={sunk ? "is-out" : undefined} />
      ))}
    </span>
  );
}
