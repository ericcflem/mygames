import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { YOU, attach, canDraw, canPass, ends, legalMoves, seatName } from "@/game/dominoes";
import { MAX_ROW_CELLS, layoutDominoes } from "@/game/domino-layout";
import { useDominoes } from "@/game/dominoes-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { DominoBack, DominoFace } from "./DominoTile";

function useBox(ref: RefObject<HTMLElement | null>) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r) setBox({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return box;
}

export function DominoesBoard() {
  const table = useDominoes((s) => s.table);
  const phase = useDominoes((s) => s.phase);
  const selected = useDominoes((s) => s.selected);
  const tap = useDominoes((s) => s.tap);
  const playEnd = useDominoes((s) => s.playEnd);
  const draw = useDominoes((s) => s.draw);
  const pass = useDominoes((s) => s.pass);
  const rec = useGame((s) => s.records.dominoes);
  const fieldRef = useRef<HTMLDivElement>(null);
  const box = useBox(fieldRef);

  const layout = useMemo(() => {
    if (!table?.chain.length) return { poses: [], unit: 36, camX: 0, camY: 0, minX: 0, minY: 0, maxX: 0, maxY: 0, cols: 8 };
    const availW = Math.max(160, box.w || 360);
    const availH = Math.max(120, (box.h || 240) - 32);
    const unitGuess = Math.min(38, Math.max(26, availW / 11));
    const cols = Math.max(6, Math.min(MAX_ROW_CELLS, Math.floor((availW - 28) / unitGuess)));
    const laid = layoutDominoes(table.chain, cols, table.anchorId);
    const spanW = Math.max(laid.maxX - laid.minX, 2);
    const spanH = Math.max(laid.maxY - laid.minY, 2.2);
    let unit = Math.min(42, availW / Math.max(cols, 1));
    unit = Math.min(unit, (availW - 16) / spanW, (availH - 16) / spanH);
    unit = Math.max(16, unit);
    const anchor = laid.poses.find((p) => p.id === table.anchorId) ?? laid.poses[0]!;
    const ax = (anchor.x + anchor.w / 2) * unit;
    const ay = (anchor.y + anchor.h / 2) * unit;
    let camX = availW / 2 - ax;
    let camY = availH / 2 - ay;
    const pad = 8;
    const minX = laid.minX * unit;
    const maxX = laid.maxX * unit;
    const minY = laid.minY * unit;
    const maxY = laid.maxY * unit;
    if (maxX - minX <= availW - pad * 2) {
      if (minX + camX < pad) camX = pad - minX;
      if (maxX + camX > availW - pad) camX = availW - pad - maxX;
    } else {
      camX = pad - minX;
    }
    if (maxY - minY <= availH - pad * 2) {
      if (minY + camY < pad) camY = pad - minY;
      if (maxY + camY > availH - pad) camY = availH - pad - maxY;
    } else {
      camY = pad - minY;
    }
    return { ...laid, unit, camX, camY, cols };
  }, [table?.chain, table?.anchorId, box.w, box.h]);

  if (!table) return null;
  const { face, pips } = rec;
  const you = table.hands[YOU] ?? [];
  const moves = phase === "playing" && table.toAct === YOU ? legalMoves(table, YOU) : [];
  const playable = new Set(moves.map((m) => m.id));
  const e = ends(table.chain);
  const selMoves = selected != null ? moves.filter((m) => m.id === selected) : [];
  const yourTurn = phase === "playing" && table.toAct === YOU && !table.roundOver;
  const n = table.players;
  const u = layout.unit;
  const pick = selected != null ? you.find((b) => b.id === selected) : undefined;
  const ghosts =
    pick && selMoves.length
      ? selMoves.flatMap((m) => {
          const next = attach(table.chain, pick, m.end);
          const pose = layoutDominoes(next, layout.cols, table.anchorId).poses.find((p) => p.id === pick.id);
          return pose ? [{ end: m.end, pose }] : [];
        })
      : [];

  const oppSeats = Array.from({ length: n - 1 }, (_, i) => (i + 1) as 1 | 2 | 3);

  return (
    <div className={cn("dm-table", `is-${n}p`)}>
      <div className="dm-ops">
        {oppSeats.map((seat) => (
          <div key={seat} className={cn("dm-opp", table.toAct === seat && "is-turn")} data-seat={seat}>
            <p className="dm-opp-name">
              {seatName(n, seat)}
              <span>{table.matchScores[seat]}</span>
            </p>
            <div className="dm-opp-row">
              {table.hands[seat]!.slice(0, 8).map((b) => (
                <DominoBack key={b.id} face={face} className="is-mini" />
              ))}
              {table.hands[seat]!.length > 8 ? <span className="dm-more">+{table.hands[seat]!.length - 8}</span> : null}
            </div>
          </div>
        ))}
      </div>

      <div className="dm-mid">
        <div className="dm-boneyard" aria-label="Boneyard">
          {table.boneyard.length ? <DominoBack face={face} className="is-mini" /> : <span className="dm-empty">—</span>}
          <span>{table.boneyard.length}</span>
        </div>
        <div className="dm-field-wrap" ref={fieldRef}>
          <div className="dm-field" style={{ left: layout.camX, top: layout.camY }}>
            {layout.poses.map((p) => (
              <div
                key={p.id}
                className="dm-placed"
                style={{
                  left: p.x * u,
                  top: p.y * u,
                  width: p.w * u,
                  height: p.h * u,
                }}
              >
                <DominoFace a={p.a} b={p.b} face={face} pips={pips} dir={p.dir} left={p.left} wide={p.w > p.h} />
              </div>
            ))}
            {ghosts.map((g) => (
              <button
                key={g.end}
                type="button"
                className="dm-ghost"
                style={{
                  left: g.pose.x * u,
                  top: g.pose.y * u,
                  width: g.pose.w * u,
                  height: g.pose.h * u,
                  borderRadius: `${Math.max(6, u * 0.2)}px`,
                }}
                onClick={() => playEnd(g.end)}
                aria-label={`Play on ${g.end === "L" ? e?.left : e?.right}`}
              />
            ))}
          </div>
          {e ? (
            <p
              className="dm-ends"
              style={{
                left: ((layout.minX + layout.maxX) / 2) * u + layout.camX,
                top: layout.maxY * u + layout.camY + 8,
              }}
            >
              {e.left}
              <span> · </span>
              {e.right}
            </p>
          ) : null}
        </div>
      </div>

      <div className={cn("dm-you", table.toAct === YOU && "is-turn")}>
        <p className="dm-you-meta">
          You <span>{table.matchScores[YOU]}</span>
          {table.note ? <em>{table.note}</em> : null}
        </p>
        <div className="dm-hand" role="list">
          {you.map((b, i) => {
            const nYou = you.length;
            const spread = Math.min(22, 160 / Math.max(nYou, 1));
            const rot = (i - (nYou - 1) / 2) * Math.min(7, spread / 3);
            return (
              <button
                key={b.id}
                type="button"
                role="listitem"
                disabled={!yourTurn}
                onClick={() => tap(b.id)}
                className={cn("dm-hand-slot", playable.has(b.id) && "is-playable", selected === b.id && "is-on")}
                style={{ "--rot": `${rot}deg`, "--i": String(i) } as CSSProperties}
                aria-label={`${b.a}–${b.b}`}
              >
                <DominoFace a={b.a} b={b.b} face={face} pips={pips} />
              </button>
            );
          })}
        </div>
        <div className="dm-acts">
          {yourTurn && canDraw(table, YOU) ? (
            <button type="button" onClick={draw} className="dm-act">
              Draw
            </button>
          ) : null}
          {yourTurn && canPass(table, YOU) ? (
            <button type="button" onClick={pass} className="dm-act">
              Pass
            </button>
          ) : null}
          {yourTurn && selMoves.length > 1 ? (
            <>
              <button type="button" onClick={() => playEnd("L")} className="dm-act">
                Left {e?.left}
              </button>
              <button type="button" onClick={() => playEnd("R")} className="dm-act">
                Right {e?.right}
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function DominoesPreview({ compact }: { compact?: boolean }) {
  const rec = useGame((s) => s.records.dominoes);
  const face = rec.face;
  const pips = rec.pips;
  return (
    <div className={cn("dm-preview", compact && "is-compact")} aria-hidden>
      <DominoFace a={6} b={6} face={face} pips={pips} />
      <DominoFace a={3} b={5} face={face} pips={pips} className="is-tilt" />
      <DominoFace a={0} b={1} face={face} pips={pips} />
    </div>
  );
}