import type { CSSProperties } from "react";
import {
  HUES,
  HUE_LABEL,
  YOU,
  canCallUno,
  canChallenge,
  canDraw,
  canKeep,
  cardLabel,
  catchableSeats,
  legalCards,
  seatName,
  sortHand,
  topOf,
  type ColorCard,
  type PlayerCount,
  type Seat,
} from "@/game/fourcolors";
import { useColors } from "@/game/fourcolors-store";
import { cn } from "@/lib/utils";
import { FourBack, FourCard, FourFace } from "./FourCard";

function oppSeats(players: PlayerCount): { west?: Seat; north?: Seat; east?: Seat } {
  if (players === 2) return { north: 1 };
  if (players === 3) return { west: 1, east: 2 };
  return { west: 1, north: 2, east: 3 };
}

function FanBacks({
  n,
  label,
  active,
  side,
  uno,
}: {
  n: number;
  label: string;
  active?: boolean;
  side?: boolean;
  uno?: boolean;
}) {
  const shown = Math.min(n, 8);
  return (
    <div className={cn("fc-opp", side && "is-side", active && "is-active")}>
      <div className="fc-fan" aria-hidden>
        {Array.from({ length: shown }, (_, i) => (
          <div key={i} className="fc-mini" style={{ "--i": i } as CSSProperties}>
            <FourBack />
          </div>
        ))}
      </div>
      <p className="fc-seat">
        {side ? (
          <>
            <span className="sr-only">{label}, </span>
            <span className="tabular-nums">{n}</span>
          </>
        ) : (
          <>
            {label}
            <span className="tabular-nums"> · {n}</span>
          </>
        )}
        {uno ? <span className="fc-uno-tag">One</span> : null}
      </p>
    </div>
  );
}

export function ColorsPreview({ compact }: { compact?: boolean }) {
  const sample: ColorCard[] = [
    { id: 1, color: "red", rank: 7 },
    { id: 2, color: null, rank: "wild" },
    { id: 3, color: "blue", rank: "skip" },
  ];
  return (
    <div className={cn("fc-preview", compact && "is-compact")} aria-hidden>
      {sample.map((c) => (
        <div key={c.id} className="fc-preview-card">
          <FourFace card={c} />
        </div>
      ))}
    </div>
  );
}

function statusLine(args: {
  winner: boolean;
  choosing: boolean;
  keepOk: boolean;
  yourTurn: boolean;
  drawOk: boolean;
  hasPlay: boolean;
  challengeYou: boolean;
  challengeOther: boolean;
  sayUno: boolean;
  note: string;
  actor: string;
}): string {
  if (args.winner) return args.note || "Round over";
  if (args.challengeYou) return "Challenge or draw four";
  if (args.challengeOther) return args.note || `${args.actor} is deciding`;
  if (args.choosing) return "Pick a color";
  if (args.keepOk) return "Play it or keep it";
  if (args.sayUno && args.yourTurn) return "Say One!";
  if (args.yourTurn && args.drawOk && args.hasPlay) return "Play or draw";
  if (args.yourTurn && args.drawOk && !args.hasPlay) return "No match — draw one";
  if (args.yourTurn) return "Your turn";
  return args.note || `${args.actor} is playing`;
}

export function ColorsBoard() {
  const table = useColors((s) => s.table);
  const play = useColors((s) => s.play);
  const pickColor = useColors((s) => s.pickColor);
  const draw = useColors((s) => s.draw);
  const keep = useColors((s) => s.keep);
  const shoutUno = useColors((s) => s.shoutUno);
  const catchPlayer = useColors((s) => s.catchPlayer);
  const challenge = useColors((s) => s.challenge);
  const takeFour = useColors((s) => s.takeFour);
  if (!table) return null;

  const you = sortHand(table.hands[YOU] ?? []);
  const legal = table.toAct === YOU ? new Set(legalCards(you, table).map((c) => c.id)) : null;
  const top = topOf(table);
  const seats = oppSeats(table.players);
  const yourTurn = table.toAct === YOU && table.winner == null;
  const choosing = table.choosing && yourTurn;
  const drawOk = canDraw(table);
  const keepOk = canKeep(table);
  const unoOk = canCallUno(table, YOU);
  const challengeYou = canChallenge(table, YOU);
  const catchable = catchableSeats(table, YOU);
  const locked = Boolean(table.challenge) || choosing;

  return (
    <div className="fc-table" data-players={table.players}>
      <div className="fc-north">
        {seats.north != null ? (
          <FanBacks
            n={table.hands[seats.north]?.length ?? 0}
            label={seatName(table.players, seats.north)}
            active={table.toAct === seats.north}
            uno={table.hands[seats.north]!.length === 1 && table.calledUno[seats.north]}
          />
        ) : (
          <span className="sr-only">Four Colors</span>
        )}
      </div>
      <div className="fc-west">
        {seats.west != null ? (
          <FanBacks
            n={table.hands[seats.west]?.length ?? 0}
            label={seatName(table.players, seats.west)}
            active={table.toAct === seats.west}
            uno={table.hands[seats.west]!.length === 1 && table.calledUno[seats.west]}
            side
          />
        ) : null}
      </div>
      <div className="fc-east">
        {seats.east != null ? (
          <FanBacks
            n={table.hands[seats.east]?.length ?? 0}
            label={seatName(table.players, seats.east)}
            active={table.toAct === seats.east}
            uno={table.hands[seats.east]!.length === 1 && table.calledUno[seats.east]}
            side
          />
        ) : null}
      </div>

      <div className="fc-center">
        <div className="fc-piles">
          <button
            type="button"
            className={cn("fc-pile", drawOk && "is-live")}
            onClick={draw}
            disabled={!drawOk}
            aria-label={drawOk ? "Draw a card" : `Draw pile, ${table.draw.length} left`}
          >
            {table.draw.length ? <FourBack /> : <span className="fc-empty">Empty</span>}
          </button>
          <div className={cn("fc-pile is-discard")} data-hue={table.color} aria-label={`Discard ${cardLabel(top)}`}>
            <FourFace card={top} />
          </div>
        </div>
        {!choosing && table.winner == null ? (
          <p className="fc-color" data-hue={table.color}>
            {HUE_LABEL[table.color]}
          </p>
        ) : null}
        <p className="fc-status">
          {statusLine({
            winner: table.winner != null,
            choosing,
            keepOk,
            yourTurn,
            drawOk,
            hasPlay: Boolean(legal && legal.size),
            challengeYou,
            challengeOther: Boolean(table.challenge && !challengeYou),
            sayUno: unoOk && you.length === 1,
            note: table.note,
            actor: seatName(table.players, table.toAct),
          })}
        </p>
        {choosing ? (
          <div className="fc-hues" role="group" aria-label="Choose color">
            {HUES.map((hue) => (
              <button
                key={hue}
                type="button"
                className="fc-hue"
                data-hue={hue}
                onClick={() => pickColor(hue)}
                aria-label={HUE_LABEL[hue]}
              />
            ))}
          </div>
        ) : null}
        {keepOk ? (
          <div className="fc-acts">
            <button type="button" className="fc-act is-primary" onClick={() => play(table.drawnId!)}>
              Play it
            </button>
            <button type="button" className="fc-act" onClick={keep}>
              Keep
            </button>
          </div>
        ) : null}
        {challengeYou ? (
          <div className="fc-acts">
            <button type="button" className="fc-act is-primary" onClick={takeFour}>
              Draw four
            </button>
            <button type="button" className="fc-act" onClick={challenge}>
              Challenge
            </button>
          </div>
        ) : null}
      </div>

      <div className="fc-south">
        <div className="fc-acts fc-hand-acts">
          {unoOk ? (
            <button
              type="button"
              className={cn("fc-uno", you.length === 1 && "is-hot")}
              onClick={shoutUno}
              aria-label="Call One"
            >
              One
            </button>
          ) : null}
          {catchable.map((seat) => (
            <button
              key={seat}
              type="button"
              className="fc-act"
              onClick={() => catchPlayer(seat)}
              aria-label={`Catch ${seatName(table.players, seat)}`}
            >
              Catch {seatName(table.players, seat)}
            </button>
          ))}
        </div>
        <div className="fc-hand" style={{ "--n": you.length } as CSSProperties}>
          {you.map((c, i) => {
            const ok = legal?.has(c.id) ?? false;
            return (
              <div key={c.id} className="fc-hand-slot" style={{ "--i": i } as CSSProperties}>
                <FourCard
                  card={c}
                  face
                  label={cardLabel(c)}
                  selected={table.drawnId === c.id || (ok && you.length === 1)}
                  disabled={!yourTurn || locked || !ok}
                  onClick={() => play(c.id)}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
