import { useEffect, useRef, useState } from "react";
import { rankLabel, type Card } from "@/game/klondike";
import { leftover, SLOT_ROW, SLOT_X } from "@/game/tripeaks";
import { useTripeaks } from "@/game/tripeaks-store";
import { useGame } from "@/game/store";
import { CardBack, CardFace, EmptySlot, PlayingCard, WarmFaces, type CardBackId } from "../solitaire/PlayingCard";

const RATIO = 98 / 70;
/** Vertical stagger as a fraction of card height. Rows nest; same-row cards do not overlap. */
const KY = 0.34;

function cardName(card: Card) {
  return `${rankLabel(card.rank)} of ${card.suit}`;
}

export function TripeaksBoard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const state = useTripeaks((s) => s.state);
  const hinted = useTripeaks((s) => s.hinted);
  const tapSlot = useTripeaks((s) => s.tapSlot);
  const tapStock = useTripeaks((s) => s.tapStock);
  const back = useGame((s) => s.records.klondike.cardBack) as CardBackId;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!state) return <div ref={wrapRef} className="h-full" />;

  const pad = 8;
  const hGap = 3;
  const vGap = Math.max(8, Math.min(16, Math.min(box.w, box.h) * 0.02));
  const availW = Math.max(0, box.w - pad * 2);
  const availH = Math.max(0, box.h - pad * 2);
  const fromW = (availW * 0.8 - 9 * hGap) / 10;
  // Height left for cards once the stock counter under the deck (text + margin)
  // and a little room for card shadows are set aside, so the top row is never
  // trimmed on short (landscape phone) screens.
  const counterH = 20;
  const shadowRoom = 6;
  const fromH = (availH - vGap - counterH - shadowRoom) / (RATIO * (3 * KY + 2));
  const cardW = Math.max(26, Math.min(fromW, fromH, 140));
  const cardH = cardW * RATIO;
  const stepX = cardW + hGap;
  const stepY = cardH * KY;
  const boardW = 9 * stepX + cardW;
  const peaksH = 3 * stepY + cardH;
  const reverse = state.layout === "reverse";

  const stock = (
    <div style={{ width: cardW, flex: "0 0 auto" }}>
      <div style={{ width: cardW, height: cardH }}>
        {state.stock.length ? (
          <button
            type="button"
            aria-label={`Draw from stock, ${state.stock.length} left`}
            onClick={tapStock}
            className="playing-card block h-full w-full overflow-hidden rounded-[0.35rem] p-0"
          >
            <CardBack back={back} />
          </button>
        ) : (
          <EmptySlot label="Stock empty" hinted={hinted === "stock"} />
        )}
      </div>
      <p className="mt-1 text-center text-xs font-medium tabular-nums text-ivory/80">{state.stock.length}</p>
    </div>
  );

  const waste = (
    <div style={{ width: cardW, height: cardH, flex: "0 0 auto" }}>
      {state.waste.length ? (
        <PlayingCard
          card={state.waste[state.waste.length - 1]!}
          label={cardName(state.waste[state.waste.length - 1]!)}
          hinted={false}
          back={back}
        />
      ) : (
        <EmptySlot label="Waste" />
      )}
    </div>
  );

  const peaks = (
    <div className="relative" style={{ width: boardW, height: peaksH }}>
      {state.tableau.map((card, i) => {
        if (!card) return null;
        const row = SLOT_ROW[i]!;
        const z = reverse ? (3 - row) * 20 + i : row * 20 + i;
        return (
          <div
            key={card.id}
            className="absolute"
            style={{
              left: SLOT_X[i]! * stepX,
              top: row * stepY,
              width: cardW,
              height: cardH,
              zIndex: z,
            }}
          >
            <PlayingCard
              card={card}
              label={card.faceUp ? cardName(card) : "Face down"}
              hinted={hinted === i}
              onClick={card.faceUp ? () => tapSlot(i) : undefined}
              back={back}
            />
          </div>
        );
      })}
    </div>
  );

  return (
    <div ref={wrapRef} className="relative h-full min-h-0 w-full overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center px-1 py-1">
        <div className="flex flex-col items-center" style={{ width: boardW, gap: vGap }}>
          {peaks}
          <div className="flex items-start justify-center" style={{ gap: vGap * 1.4 }}>
            {stock}
            {waste}
          </div>
        </div>
      </div>
      <WarmFaces cards={state.stock} />
      <span className="sr-only">{leftover(state)} cards left</span>
    </div>
  );
}

export function PeaksPreview() {
  const sample: Card[] = [
    { id: 1, suit: "spades", rank: 1, faceUp: true },
    { id: 2, suit: "hearts", rank: 12, faceUp: true },
    { id: 3, suit: "clubs", rank: 13, faceUp: true },
  ];
  return (
    <div className="flex gap-1.5" aria-hidden>
      {sample.map((card, i) => (
        <div
          key={card.id}
          className="playing-card h-14 w-10 overflow-hidden rounded-[0.28rem]"
          style={{ transform: `rotate(${[-9, 1, 8][i]}deg)` }}
        >
          <CardFace card={card} />
        </div>
      ))}
    </div>
  );
}
