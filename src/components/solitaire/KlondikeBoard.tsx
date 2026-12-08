import { useEffect, useRef, useState } from "react";
import { peekAutoFinish, rankLabel, type Card, type Loc } from "@/game/klondike";
import { useKlondike } from "@/game/klondike-store";
import { useGame } from "@/game/store";
import { CardBack, CardFace, EmptySlot, PlayingCard, WarmFaces, type CardBackId } from "./PlayingCard";

const RATIO = 98 / 70;

function cardName(card: Card) {
  return `${rankLabel(card.rank)} of ${card.suit}`;
}

function locEq(a: Loc | null, b: Loc): boolean {
  if (!a || a.where !== b.where) return false;
  if (a.where === "tableau" && b.where === "tableau") return a.col === b.col && a.index === b.index;
  if (a.where === "foundation" && b.where === "foundation") return a.i === b.i;
  return true;
}

function hintedAt(hinted: { from: Loc; to: Loc } | null, loc: Loc) {
  if (!hinted) return false;
  return locEq(hinted.from, loc) || locEq(hinted.to, loc);
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function cascadeExtras(pile: Card[]) {
  const down = pile.filter((c) => !c.faceUp).length;
  const up = pile.length - down;
  return {
    down: up > 0 ? down : Math.max(0, down - 1),
    up: Math.max(0, up - 1),
  };
}

function fitTableau(piles: Card[][], tabH: number, maxCardW: number) {
  const minW = 36;
  const minPd = 6;
  const maxPd = 12;
  const minPu = 13;
  const maxPu = 28;
  const pad = 4;

  const tryW = (cw: number) => {
    const ch = cw * RATIO;
    const pd = Math.max(minPd, Math.min(maxPd, cw * 0.1));
    let pu = maxPu;
    for (const pile of piles) {
      if (!pile.length) continue;
      const extra = cascadeExtras(pile);
      const slack = tabH - ch - extra.down * pd - pad;
      if (slack < 0) return null;
      if (extra.up > 0) pu = Math.min(pu, slack / extra.up);
    }
    if (pu < minPu) return null;
    return { cardW: cw, cardH: ch, peekDown: pd, peekUp: Math.min(maxPu, pu) };
  };

  const hi = Math.max(minW, maxCardW);
  let best = tryW(minW);
  if (!best) {
    const ch = minW * RATIO;
    let pd = minPd;
    let pu = 8;
    for (const pile of piles) {
      const extra = cascadeExtras(pile);
      const slack = Math.max(8, tabH - ch - pad);
      const steps = extra.down + extra.up;
      if (steps > 0) {
        const peek = slack / steps;
        pd = Math.min(pd, peek);
        pu = Math.min(pu, peek);
      }
    }
    best = { cardW: minW, cardH: ch, peekDown: Math.max(4, pd), peekUp: Math.max(8, pu) };
  }
  let lo = minW;
  let high = hi;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + high) / 2;
    const next = tryW(mid);
    if (next) {
      best = next;
      lo = mid;
    } else high = mid;
  }
  return best;
}

export function KlondikeBoard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [flight, setFlight] = useState<{
    card: Card;
    x: number;
    y: number;
    w: number;
    h: number;
    toX: number;
    toY: number;
  } | null>(null);
  const [flyingId, setFlyingId] = useState<number | null>(null);
  const state = useKlondike((s) => s.state);
  const selected = useKlondike((s) => s.selected);
  const hinted = useKlondike((s) => s.hinted);
  const tap = useKlondike((s) => s.tap);
  const finishing = useKlondike((s) => s.finishing);
  const finishStep = useKlondike((s) => s.finishStep);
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

  useEffect(() => {
    if (!finishing) return;
    let stop = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = async () => {
      while (!stop) {
        const st = useKlondike.getState();
        if (!st.finishing || !st.state || st.state.won) break;
        const peek = peekAutoFinish(st.state);
        if (!peek) {
          const more = st.finishStep();
          if (!more) break;
          await wait(90);
          continue;
        }
        if (!reduce && wrapRef.current) {
          const fromEl = wrapRef.current.querySelector(`[data-card-id="${peek.card.id}"]`);
          const toEl = wrapRef.current.querySelector(`[data-foundation="${peek.to.i}"]`);
          if (fromEl && toEl) {
            const a = fromEl.getBoundingClientRect();
            const b = toEl.getBoundingClientRect();
            setFlyingId(peek.card.id);
            setFlight({ card: peek.card, x: a.left, y: a.top, w: a.width, h: a.height, toX: a.left, toY: a.top });
            await wait(16);
            if (stop) break;
            setFlight({
              card: peek.card,
              x: b.left,
              y: b.top,
              w: a.width,
              h: a.height,
              toX: b.left,
              toY: b.top,
            });
            await wait(260);
          }
        }
        if (stop) break;
        useKlondike.getState().finishStep();
        setFlight(null);
        setFlyingId(null);
      }
    };
    void run();
    return () => {
      stop = true;
    };
  }, [finishing]);

  if (!state) return <div ref={wrapRef} className="h-full" />;

  const pad = 10;
  const gap = Math.max(5, Math.min(12, Math.min(box.w, box.h) * 0.01));
  const availW = Math.max(0, box.w - pad * 2);
  const availH = Math.max(0, box.h - pad * 2);
  const square = Math.max(0, Math.min(availW, availH));
  const maxTw = (square - gap * 6) / 7;
  const topH = Math.min(availH * 0.34, maxTw * RATIO + 8);
  const tabH = Math.max(80, availH - topH - gap);
  const maxCardW = Math.max(36, Math.min(maxTw, (topH - 4) / RATIO));
  const fit = fitTableau(state.tableau, tabH, maxCardW);
  const cardW = fit.cardW;
  const cardH = fit.cardH;
  const peekDown = fit.peekDown;
  const peekUp = fit.peekUp;
  const boardW = cardW * 7 + gap * 6;
  const wasteFan = state.draw === 3 ? Math.min(2, Math.max(0, state.waste.length - 1)) : 0;
  const wasteOffset = Math.min(cardW * 0.36, gap + cardW * 0.28);

  const colStyle = { width: cardW, height: cardH, flex: "0 0 auto" } as const;

  return (
    <div ref={wrapRef} className="relative h-full min-h-0 w-full overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center px-1 py-1">
        <div style={{ width: boardW }} className="flex flex-col" >
          <div className="relative flex" style={{ gap, height: cardH }}>
            <div style={colStyle}>
              {state.stock.length ? (
                <button
                  type="button"
                  aria-label="Draw from stock"
                  onClick={() => tap({ where: "stock" })}
                  className="playing-card block h-full w-full overflow-hidden rounded-[0.35rem] p-0"
                >
                  <CardBack back={back} />
                </button>
              ) : (
                <EmptySlot
                  label={state.recycle === "once" ? "Stock empty" : "Redeal waste"}
                  onClick={() => tap({ where: "stock" })}
                />
              )}
            </div>
            <div className="relative z-10" style={{ width: cardW, height: cardH, flex: "0 0 auto" }}>
              {state.waste.length === 0 ? (
                <EmptySlot label="Waste" />
              ) : (
                state.waste.slice(-1 - wasteFan).map((card, i, vis) => {
                  const isTop = i === vis.length - 1;
                  return (
                    <div
                      key={card.id}
                      className="absolute top-0"
                      style={{
                        left: i * wasteOffset,
                        width: cardW,
                        height: cardH,
                        zIndex: 4 + i,
                        opacity: flyingId === card.id ? 0 : 1,
                      }}
                    >
                      {isTop ? (
                        <PlayingCard
                          card={card}
                          label={cardName(card)}
                          selected={selected?.where === "waste"}
                          hinted={hintedAt(hinted, { where: "waste" })}
                          onClick={() => tap({ where: "waste" })}
                          back={back}
                        />
                      ) : (
                        <div className="playing-card pointer-events-none h-full w-full overflow-hidden rounded-[0.35rem]">
                          <CardFace card={card} />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            <div style={{ width: cardW, height: cardH, flex: "0 0 auto" }} />
            {state.foundations.map((pile, i) => {
              const loc: Loc = { where: "foundation", i };
              const card = pile[pile.length - 1];
              return (
                <div key={i} style={colStyle} data-foundation={i}>
                  {card ? (
                    <PlayingCard
                      card={card}
                      label={cardName(card)}
                      selected={locEq(selected, loc)}
                      hinted={hintedAt(hinted, loc)}
                      onClick={() => tap(loc)}
                      back={back}
                    />
                  ) : (
                    <EmptySlot
                      label={`Foundation ${i + 1}`}
                      hinted={hintedAt(hinted, loc)}
                      onClick={() => tap(loc)}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex" style={{ gap, marginTop: gap, height: tabH }}>
            {state.tableau.map((pile, col) => (
              <div key={col} className="relative min-w-0" style={{ width: cardW, height: tabH, flex: "0 0 auto" }}>
                {pile.length === 0 ? (
                  <div style={colStyle}>
                    <EmptySlot
                      label={`Column ${col + 1}`}
                      hinted={hinted?.to.where === "tableau" && hinted.to.col === col}
                      onClick={() => tap({ where: "tableau", col, index: 0 })}
                    />
                  </div>
                ) : (
                  pile.map((card, index) => {
                    const downN = pile.slice(0, index).filter((c) => !c.faceUp).length;
                    const upN = pile.slice(0, index).filter((c) => c.faceUp).length;
                    const top = downN * peekDown + upN * peekUp;
                    const loc: Loc = { where: "tableau", col, index };
                    const runOn =
                      selected?.where === "tableau" && selected.col === col && index >= selected.index;
                    return (
                      <div
                        key={card.id}
                        className="klondike-card-slot absolute left-0"
                        style={{
                          top,
                          width: cardW,
                          height: cardH,
                          zIndex: index,
                          opacity: flyingId === card.id ? 0 : 1,
                        }}
                      >
                        <PlayingCard
                          card={card}
                          label={cardName(card)}
                          selected={runOn}
                          hinted={
                            hintedAt(hinted, loc) ||
                            (hinted?.from.where === "tableau" &&
                              hinted.from.col === col &&
                              index >= hinted.from.index)
                          }
                          onClick={() => tap(loc)}
                          back={back}
                        />
                      </div>
                    );
                  })
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      {flight ? (
        <div
          className="card-flight"
          style={{ left: flight.x, top: flight.y, width: flight.w, height: flight.h }}
        >
          <CardFace card={flight.card} />
        </div>
      ) : null}
      <WarmFaces cards={state.stock} />
    </div>
  );
}

