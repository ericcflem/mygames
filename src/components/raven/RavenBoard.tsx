import type { CSSProperties } from "react";
import { LEFT, PARTNER, RIGHT, SUITS, YOU, canClaimRest, legalPlays, sortHand, type Seat } from "@/game/raven";
import { useRaven } from "@/game/raven-store";
import { cn } from "@/lib/utils";
import { RavenBack, RavenFace } from "./RavenCard";

function CallBubble({ seat }: { seat: Seat }) {
  const phase = useRaven((s) => s.phase);
  const toBid = useRaven((s) => s.toBid);
  const call = useRaven((s) => s.calls[seat]);
  if (phase !== "bidding") return null;
  if (call == null) return null;
  const live = phase === "bidding" && toBid === seat;
  const text = call === "pass" ? "Pass" : String(call);
  return (
    <div className={cn("raven-call", live && "is-live", call === "pass" && "is-pass")} aria-live="polite">
      {text}
    </div>
  );
}

function BidMark({ seat }: { seat: Seat }) {
  const phase = useRaven((s) => s.phase);
  const bid = useRaven((s) => s.bid);
  const bidder = useRaven((s) => s.bidder);
  if (!bid || bidder !== seat) return null;
  if (phase === "bidding" || phase === "menu") return null;
  return (
    <div className="raven-call raven-bid-mark" aria-label={`Bid ${bid}`}>
      Bid {bid}
    </div>
  );
}

function FanBacks({
  n,
  label,
  active,
  seat,
  side,
}: {
  n: number;
  label: string;
  active?: boolean;
  seat: Seat;
  side?: boolean;
}) {
  return (
    <div className={cn("raven-opp", side && "is-side", active && "is-active")}>
      <div className="raven-fan">
        {Array.from({ length: Math.min(n, 9) }, (_, i) => (
          <div key={i} className="raven-card raven-card-back" style={{ "--i": i } as CSSProperties}>
            <RavenBack />
          </div>
        ))}
      </div>
      <p className="raven-seat">{label}</p>
      <CallBubble seat={seat} />
      <BidMark seat={seat} />
    </div>
  );
}

export function RavenBoard() {
  const phase = useRaven((s) => s.phase);
  const hands = useRaven((s) => s.hands);
  const nest = useRaven((s) => s.nest);
  const trick = useRaven((s) => s.trick);
  const trump = useRaven((s) => s.trump);
  const toAct = useRaven((s) => s.toAct);
  const toBid = useRaven((s) => s.toBid);
  const bid = useRaven((s) => s.bid);
  const offer = useRaven((s) => s.offer);
  const selected = useRaven((s) => s.selected);
  const bidder = useRaven((s) => s.bidder);
  const bumpOffer = useRaven((s) => s.bumpOffer);
  const bidNow = useRaven((s) => s.bidNow);
  const pass = useRaven((s) => s.pass);
  const takeNest = useRaven((s) => s.takeNest);
  const chooseTrump = useRaven((s) => s.chooseTrump);
  const toggleDiscard = useRaven((s) => s.toggleDiscard);
  const confirmDiscard = useRaven((s) => s.confirmDiscard);
  const playCard = useRaven((s) => s.playCard);
  const claimRest = useRaven((s) => s.claimRest);
  const passedYou = useRaven((s) => s.passed[YOU]);

  const you = sortHand(hands[YOU] ?? [], trump);
  const legal =
    phase === "playing" && toAct === YOU ? new Set(legalPlays(hands[YOU]!, trick[0]?.card ?? null, trump).map((c) => c.id)) : null;
  const claim =
    phase === "playing" &&
    toAct === YOU &&
    canClaimRest({ hands, trick, trump, toAct, bidder });

  return (
    <div className="raven-table">
      <div className="raven-north">
        <FanBacks n={hands[PARTNER]?.length ?? 0} label="Partner" seat={PARTNER} active={toAct === PARTNER || toBid === PARTNER} />
      </div>
      <div className="raven-west">
        <FanBacks n={hands[LEFT]?.length ?? 0} label="Left" seat={LEFT} side active={toAct === LEFT || toBid === LEFT} />
      </div>
      <div className="raven-east">
        <FanBacks n={hands[RIGHT]?.length ?? 0} label="Right" seat={RIGHT} side active={toAct === RIGHT || toBid === RIGHT} />
      </div>

      <div className="raven-center">
        {phase === "bidding" && toBid === YOU && !passedYou ? (
          <div className="raven-panel">
            <p className="raven-panel-title">Make a bid</p>
            <div className="raven-bid-row">
              <button type="button" className="raven-step" onClick={() => bumpOffer(-5)} disabled={offer <= (bid ? bid + 5 : 70)}>
                −
              </button>
              <span className="raven-offer">{offer}</span>
              <button type="button" className="raven-step" onClick={() => bumpOffer(5)} disabled={offer >= 120}>
                +
              </button>
            </div>
            <div className="raven-bid-row">
              <button type="button" className="raven-btn" onClick={pass}>
                Pass
              </button>
              <button type="button" className="raven-btn is-main" onClick={bidNow}>
                Bid
              </button>
            </div>
          </div>
        ) : null}

        {phase === "nest" && bidder === YOU ? (
          <div className="raven-panel">
            <p className="raven-panel-title">Nest</p>
            <div className="raven-spread">
              {nest.map((c) => (
                <div key={c.id} className="raven-card">
                  <RavenFace card={c} />
                </div>
              ))}
            </div>
            <button type="button" className="raven-btn is-main mt-2" onClick={takeNest}>
              Take nest
            </button>
          </div>
        ) : null}

        {phase === "trump" && bidder === YOU ? (
          <div className="raven-panel">
            <p className="raven-panel-title">Choose trump</p>
            <div className="raven-trump-grid">
              {SUITS.map((s) => (
                <button key={s} type="button" className={cn("raven-btn", `is-${s}`)} onClick={() => chooseTrump(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {phase === "discard" && bidder === YOU ? (
          <div className="raven-panel">
            <p className="raven-panel-title">Discard 5 cards · {selected.length}/5</p>
            <button type="button" className="raven-btn is-main" disabled={selected.length !== 5} onClick={confirmDiscard}>
              Discard
            </button>
          </div>
        ) : null}

        {phase === "playing" || (phase === "round" && trick.length) ? (
          <div className="raven-trick">
            {trick.map((t) => (
              <div key={t.card.id} className={cn("raven-card raven-trick-card", `from-${t.seat}`)}>
                <RavenFace card={t.card} />
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="raven-south">
        <div className="raven-you-tag">
          <CallBubble seat={YOU} />
          <BidMark seat={YOU} />
          <p className="raven-seat">You</p>
          {claim ? (
            <button type="button" className="raven-btn is-main raven-claim" onClick={claimRest}>
              Take the rest
            </button>
          ) : null}
        </div>
        <div className={cn("raven-hands", you.length > 9 && "is-two")}>
          {(you.length > 9 ? [you.slice(0, Math.ceil(you.length / 2)), you.slice(Math.ceil(you.length / 2))] : [you]).map((row, i) => (
            <div key={i} className="raven-hand">
              {row.map((c) => {
                const on = selected.includes(c.id);
                const canPlay = legal ? legal.has(c.id) : phase === "discard";
                const dim =
                  (phase === "playing" && legal && !legal.has(c.id)) || (phase === "discard" && !on && selected.length >= 5);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={phase === "playing" ? !canPlay : phase !== "discard"}
                    onClick={() => (phase === "discard" ? toggleDiscard(c.id) : playCard(c.id))}
                    className={cn("raven-card raven-hand-card", on && "is-on", dim && "is-dim")}
                  >
                    <RavenFace card={c} />
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
