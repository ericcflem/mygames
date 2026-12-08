import {
  CHIP_VALUES,
  MIN_BET,
  canDouble,
  canHit,
  canSplit,
  canStand,
  formatTotal,
  netOf,
  resultLabel,
  type BjCard,
  type BjHand,
} from "@/game/blackjack";
import { useBlackjack } from "@/game/blackjack-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { CardBack, CardFace, type CardBackId } from "../solitaire/PlayingCard";

function BjCardView({ card, back }: { card: BjCard; back: CardBackId }) {
  return (
    <div className="bj-card playing-card overflow-hidden rounded-[0.35rem]">
      {card.faceUp ? <CardFace card={card} /> : <CardBack back={back} />}
    </div>
  );
}

function HandView({
  cards,
  total,
  bet,
  result,
  active,
  label,
  back,
}: {
  cards: BjCard[];
  total: string;
  bet?: number;
  result?: string;
  active?: boolean;
  label: string;
  back: CardBackId;
}) {
  return (
    <div className={cn("bj-seat", active && "is-active")} aria-label={label}>
      <p className="bj-total">
        {total}
        {bet != null ? <span> · {bet}</span> : null}
      </p>
      <div className="bj-fan">
        {cards.length === 0 ? <div className="bj-card is-empty" /> : cards.map((c) => <BjCardView key={c.id} card={c} back={back} />)}
      </div>
      {result ? <p className="bj-result">{result}</p> : null}
    </div>
  );
}

function Act({
  label,
  onClick,
  disabled,
  primary,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn("bj-act", primary && "is-primary")}
    >
      {label}
    </button>
  );
}

export function BlackjackBoard() {
  const table = useBlackjack((s) => s.table);
  const addChip = useBlackjack((s) => s.addChip);
  const setBet = useBlackjack((s) => s.setBet);
  const dealHand = useBlackjack((s) => s.dealHand);
  const hit = useBlackjack((s) => s.hit);
  const stand = useBlackjack((s) => s.stand);
  const double = useBlackjack((s) => s.double);
  const split = useBlackjack((s) => s.split);
  const next = useBlackjack((s) => s.next);
  const back = useGame((s) => s.records.klondike.cardBack) as CardBackId;
  const hideHole = table.phase === "player" || (table.phase === "dealer" && !table.holeUp);
  const net = table.phase === "settle" ? netOf(table.results, table.hands) : 0;

  return (
    <div className="bj-play">
      <HandView
        cards={table.dealer}
        total={table.dealer.length ? formatTotal(table.dealer, hideHole) : "Dealer"}
        label="Dealer"
        back={back}
      />

      <div className="bj-hands">
        {table.hands.length === 0 ? (
          <HandView cards={[]} total="You" label="You" back={back} />
        ) : (
          table.hands.map((h: BjHand, i) => (
            <HandView
              key={i}
              cards={h.cards}
              total={formatTotal(h.cards)}
              bet={h.bet}
              result={table.phase === "settle" ? resultLabel(table.results[i]!) : undefined}
              active={table.phase === "player" && table.active === i}
              label={table.hands.length > 1 ? `Hand ${i + 1}` : "You"}
              back={back}
            />
          ))
        )}
      </div>

      {table.phase === "settle" ? (
        <p className={cn("bj-net", net > 0 && "is-up", net < 0 && "is-down")}>
          {net > 0 ? `+${net}` : net < 0 ? String(net) : "Push"}
        </p>
      ) : null}

      <div className="bj-dock">
        {table.phase === "bet" ? (
          <>
            <p className="bj-bet-lab">Bet {table.bet}</p>
            <div className="bj-chips">
              {CHIP_VALUES.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => addChip(n)}
                  disabled={table.bank < table.bet + n && table.bank === table.bet}
                  className="bj-chip"
                >
                  {n}
                </button>
              ))}
              <button type="button" onClick={() => setBet(MIN_BET)} className="bj-chip is-ghost">
                Clear
              </button>
            </div>
            <div className="bj-actions">
              <Act label="Deal" onClick={dealHand} disabled={table.bet < MIN_BET || table.bank < table.bet} primary />
            </div>
          </>
        ) : null}

        {table.phase === "player" ? (
          <div className="bj-actions">
            <Act label="Hit" onClick={hit} disabled={!canHit(table)} primary />
            <Act label="Stand" onClick={stand} disabled={!canStand(table)} />
            <Act label="Double" onClick={double} disabled={!canDouble(table)} />
            <Act label="Split" onClick={split} disabled={!canSplit(table)} />
          </div>
        ) : null}

        {table.phase === "dealer" ? <p className="bj-wait">Dealer</p> : null}

        {table.phase === "settle" ? (
          <div className="bj-actions">
            <Act label="Deal next" onClick={dealHand} disabled={table.bank < MIN_BET} primary />
            <Act label="Change bet" onClick={next} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function BlackjackPreview() {
  const cards: BjCard[] = [
    { id: 1, suit: "spades", rank: 1, faceUp: true },
    { id: 2, suit: "hearts", rank: 10, faceUp: true },
  ];
  return (
    <div className="bj-preview" aria-hidden>
      {cards.map((card, i) => (
        <div key={card.id} className="playing-card h-14 w-10 overflow-hidden rounded-[0.28rem]" style={{ transform: `rotate(${[-9, 8][i]}deg)` }}>
          <CardFace card={card} />
        </div>
      ))}
    </div>
  );
}
