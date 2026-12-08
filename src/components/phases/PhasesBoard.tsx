import type { CSSProperties } from "react";
import {
  PHASES,
  PHASE_COUNT,
  YOU,
  canDrawPile,
  canTakeDiscard,
  cardLabel,
  hasLaid,
  hitTargets,
  phaseInfo,
  seatName,
  sortHand,
  splitPhase,
  topOf,
  type Meld,
  type PhaseCard as TenCard,
  type PlayerCount,
  type Seat,
} from "@/game/phases";
import { usePhases } from "@/game/phases-store";
import { cn } from "@/lib/utils";
import { PhaseBack, PhaseCard, PhaseFace } from "./PhaseCard";

function oppSeats(players: PlayerCount): Seat[] {
  return Array.from({ length: players - 1 }, (_, i) => (i + 1) as Seat);
}

function meldCaption(m: Meld): string {
  if (m.kind === "set") return `Set of ${m.rank}s`;
  if (m.kind === "run") return `${m.hue ? m.hue[0]!.toUpperCase() + m.hue.slice(1) : ""} ${m.low}–${m.high}`;
  return `${m.hue ? m.hue[0]!.toUpperCase() + m.hue.slice(1) : ""} color`;
}

function MeldRow({
  meld,
  live,
  onHit,
}: {
  meld: Meld;
  live?: boolean;
  onHit?: () => void;
}) {
  const shown = meld.cards.slice(0, 8);
  const inner = (
    <>
      <span className="ph-meld-label">{meldCaption(meld)}</span>
      <span className="ph-meld-fan">
        {shown.map((c) => (
          <span key={c.id} className="ph-meld-card">
            <PhaseFace card={c} />
          </span>
        ))}
      </span>
    </>
  );
  if (live && onHit) {
    return (
      <button type="button" className="ph-meld is-live" onClick={onHit} aria-label={`Hit ${meldCaption(meld)}`}>
        {inner}
      </button>
    );
  }
  return <div className="ph-meld">{inner}</div>;
}

export function PhasesPreview({ compact }: { compact?: boolean }) {
  const sample: TenCard[] = [
    { id: 1, color: "red", rank: 10 },
    { id: 2, color: "yellow", rank: "wild" },
    { id: 3, color: "blue", rank: "skip" },
  ];
  return (
    <div className={cn("fc-preview", compact && "is-compact")} aria-hidden>
      {sample.map((c) => (
        <div key={c.id} className="fc-preview-card">
          <PhaseFace card={c} />
        </div>
      ))}
    </div>
  );
}

function statusLine(args: {
  skipped: boolean;
  yourTurn: boolean;
  draw: boolean;
  take: boolean;
  laid: boolean;
  canLay: boolean;
  selected: number;
  note: string;
  actor: string;
}): string {
  if (args.skipped && args.yourTurn) return "You were skipped";
  if (args.draw && args.yourTurn && args.take) return "Draw, or take the discard";
  if (args.draw && args.yourTurn) return "Draw a card";
  if (args.yourTurn && args.laid) return "Tap a group to hit, or discard";
  if (args.yourTurn && args.canLay) return "Tap Lay phase — that set is ready";
  if (args.yourTurn && args.selected) return `Tap the rest of the phase (${args.selected} selected)`;
  if (args.yourTurn) return "Tap each card in your phase — they stay up";
  return args.note || `${args.actor} is playing`;
}

export function PhasesBoard() {
  const table = usePhases((s) => s.table);
  const selected = usePhases((s) => s.selected);
  const toggle = usePhases((s) => s.toggle);
  const draw = usePhases((s) => s.draw);
  const takeDiscard = usePhases((s) => s.takeDiscard);
  const lay = usePhases((s) => s.lay);
  const hit = usePhases((s) => s.hit);
  const discard = usePhases((s) => s.discard);
  const sortMode = usePhases((s) => s.sortMode);
  const setSortMode = usePhases((s) => s.setSortMode);
  const listOpen = usePhases((s) => s.listOpen);
  const setListOpen = usePhases((s) => s.setListOpen);
  if (!table) return null;

  const you = sortHand(table.hands[YOU] ?? [], sortMode);
  const top = topOf(table);
  const yourTurn = table.toAct === YOU && table.winner == null;
  const drawing = yourTurn && table.stage === "draw";
  const playing = yourTurn && table.stage === "play";
  const laidYou = hasLaid(table, YOU);
  const spec = phaseInfo(table.phase[YOU]!);
  const selectedCards = you.filter((c) => selected.includes(c.id));
  const canLayNow = playing && !laidYou && splitPhase(selectedCards, spec.parts) != null;
  const one = selected.length === 1 ? you.find((c) => c.id === selected[0]) : undefined;
  const hits = playing && laidYou && one ? hitTargets(table, one) : [];
  const hitSet = new Set(hits.map((h) => `${h.owner}-${h.meldIndex}`));
  const drawOk = drawing && canDrawPile(table);
  const takeOk = drawing && canTakeDiscard(table);
  const discardOk = playing && selected.length === 1;

  return (
    <div className="ph-table" data-players={table.players}>
      {listOpen ? (
        <div className="ph-list-pop">
          <p className="ph-list-title">The ten phases</p>
          <ol>
            {PHASES.map((p, i) => {
              const n = i + 1;
              const youN = table.phase[YOU]!;
              return (
                <li key={p.label} className={cn(n === youN && "is-now", n < youN && "is-done")}>
                  <span className="tabular-nums">{n}.</span> {p.label}
                </li>
              );
            })}
          </ol>
          <button type="button" className="ph-list-close" onClick={() => setListOpen(false)}>
            Close
          </button>
        </div>
      ) : null}

      <div className="ph-ops">
        {oppSeats(table.players).map((seat) => (
          <div key={seat} className={cn("ph-opp", table.toAct === seat && "is-active")}>
            <p className="ph-opp-name">
              {seatName(table.players, seat)}
              <span className="tabular-nums">
                {" "}
                · P{Math.min(table.phase[seat]!, PHASE_COUNT)}
                {table.phase[seat]! > PHASE_COUNT ? " done" : ""} · {table.hands[seat]!.length}
              </span>
            </p>
            <div className="ph-fan" aria-hidden>
              {Array.from({ length: Math.min(table.hands[seat]!.length, 8) }, (_, i) => (
                <div key={i} className="ph-mini">
                  <PhaseBack />
                </div>
              ))}
            </div>
            {table.laid[seat]!.length ? (
              <div className="ph-melds is-opp">
                {table.laid[seat]!.map((m, i) => (
                  <MeldRow
                    key={`${seat}-${i}`}
                    meld={m}
                    live={hitSet.has(`${seat}-${i}`)}
                    onHit={() => hit(seat, i)}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="ph-center">
        <div className="fc-piles">
          <button
            type="button"
            className={cn("fc-pile", drawOk && "is-live")}
            onClick={draw}
            disabled={!drawOk}
            aria-label={drawOk ? "Draw a card" : `Draw pile, ${table.draw.length} left`}
          >
            {table.draw.length ? <PhaseBack /> : <span className="fc-empty">Empty</span>}
          </button>
          <button
            type="button"
            className={cn("fc-pile is-discard", (takeOk || discardOk) && "is-live")}
            onClick={takeDiscard}
            disabled={!takeOk && !discardOk}
            aria-label={
              discardOk ? "Discard selected card" : takeOk ? "Take the discard" : top ? `Discard ${cardLabel(top)}` : "Discard pile empty"
            }
          >
            {top ? <PhaseFace card={top} /> : <span className="fc-empty">Empty</span>}
          </button>
        </div>
        <p className="fc-status">
          {statusLine({
            skipped: table.skipped[YOU],
            yourTurn,
            draw: drawing,
            take: takeOk,
            laid: laidYou,
            canLay: canLayNow,
            selected: selected.length,
            note: table.note,
            actor: seatName(table.players, table.toAct),
          })}
        </p>
      </div>

      <div className="ph-yours">
        <p className="ph-goal">
          Phase {Math.min(table.phase[YOU]!, PHASE_COUNT)} of {PHASE_COUNT}
          {table.phase[YOU]! > PHASE_COUNT ? " · done" : ` · ${spec.label}`}
        </p>
        {laidYou ? (
          <div className="ph-melds">
            {table.laid[YOU]!.map((m, i) => (
              <MeldRow key={`you-${i}`} meld={m} live={hitSet.has(`${YOU}-${i}`)} onHit={() => hit(YOU, i)} />
            ))}
          </div>
        ) : null}
        <div className="fc-acts fc-hand-acts">
          <button
            type="button"
            className="fc-act"
            onClick={() => setSortMode(sortMode === "color" ? "rank" : "color")}
          >
            {sortMode === "color" ? "Sort by number" : "Sort by color"}
          </button>
          {playing && !laidYou ? (
            <button type="button" className={cn("fc-act", canLayNow && "is-primary")} onClick={lay} disabled={!canLayNow}>
              Lay phase
            </button>
          ) : null}
          {playing ? (
            <button type="button" className={cn("fc-act", discardOk && "is-primary")} onClick={discard} disabled={!discardOk}>
              Discard
            </button>
          ) : null}
        </div>
      </div>

      <div className="ph-south">
        <div className="fc-hand" style={{ "--n": you.length } as CSSProperties}>
          {you.map((c, i) => (
            <div key={c.id} className={cn("fc-hand-slot", selected.includes(c.id) && "is-picked")} style={{ "--i": i } as CSSProperties}>
              <PhaseCard
                card={c}
                face
                label={cardLabel(c)}
                selected={selected.includes(c.id)}
                disabled={!playing}
                onClick={() => toggle(c.id)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
