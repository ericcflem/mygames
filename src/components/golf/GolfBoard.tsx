import { useEffect, useRef, useState } from "react";
import { rankLabel, type Card } from "@/game/klondike";
import { useGolf } from "@/game/golf-store";
import { useGame } from "@/game/store";
import { CardBack, EmptySlot, PlayingCard, WarmFaces, type CardBackId } from "../solitaire/PlayingCard";

const RATIO = 98 / 70;

function cardName(card: Card) {
  return `${rankLabel(card.rank)} of ${card.suit}`;
}

export function GolfBoard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const state = useGolf((s) => s.state);
  const hinted = useGolf((s) => s.hinted);
  const tapCol = useGolf((s) => s.tapCol);
  const tapStock = useGolf((s) => s.tapStock);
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

  const pad = 10;
  const gap = Math.max(5, Math.min(12, Math.min(box.w, box.h) * 0.01));
  const availW = Math.max(0, box.w - pad * 2);
  const availH = Math.max(0, box.h - pad * 2);
  const square = Math.max(0, Math.min(availW, availH));
  const fromW = (square - gap * 6) / 7;
  const fromH = (availH - gap * 2) / (RATIO * 2 + 4 * 0.28 * RATIO);
  const cardW = Math.max(36, Math.min(fromW, fromH, 140));
  const cardH = cardW * RATIO;
  const peek = Math.min(28, Math.max(14, cardH * 0.28));
  const boardW = cardW * 7 + gap * 6;
  const tabH = cardH + 4 * peek;
  const colStyle = { width: cardW, height: cardH, flex: "0 0 auto" } as const;

  return (
    <div ref={wrapRef} className="relative h-full min-h-0 w-full overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center px-1 py-1">
        <div style={{ width: boardW }} className="flex flex-col gap-3">
          <div className="relative flex" style={{ gap, height: tabH }}>
            {state.tableau.map((pile, col) => (
              <div key={col} className="relative" style={{ width: cardW, height: tabH, flex: "0 0 auto" }}>
                {pile.length === 0 ? (
                  <div style={{ height: cardH }}>
                    <EmptySlot label={`Column ${col + 1}`} />
                  </div>
                ) : (
                  pile.map((card, i) => {
                    const isTop = i === pile.length - 1;
                    return (
                      <div
                        key={card.id}
                        className="absolute left-0"
                        style={{ top: i * peek, width: cardW, height: cardH, zIndex: i + 1 }}
                      >
                        <PlayingCard
                          card={card}
                          label={cardName(card)}
                          hinted={isTop && hinted === col}
                          onClick={isTop ? () => tapCol(col) : undefined}
                          back={back}
                        />
                      </div>
                    );
                  })
                )}
              </div>
            ))}
          </div>
          <div className="flex items-start justify-center" style={{ gap: gap * 2 }}>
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
            <div style={colStyle}>
              {state.waste.length ? (
                <PlayingCard
                  card={state.waste[state.waste.length - 1]!}
                  label={cardName(state.waste[state.waste.length - 1]!)}
                  hinted={false}
                  back={back}
                />
              ) : (
                <EmptySlot label="Hole" />
              )}
            </div>
          </div>
        </div>
      </div>
      <WarmFaces cards={state.stock} />
    </div>
  );
}
