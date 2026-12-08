import { rankLabel, type Card, type Suit } from "@/game/klondike";
import { cn } from "@/lib/utils";
import { asset } from "@/lib/asset";

export type CardBackId = "red" | "green" | "blue" | "purple";

export const CARD_BACKS: { id: CardBackId; label: string }[] = [
  { id: "red", label: "Red" },
  { id: "green", label: "Green" },
  { id: "blue", label: "Blue" },
  { id: "purple", label: "Purple" },
];

export function faceSrc(suit: Suit, rank: number) {
  return asset(`cards/faces/${suit}-${rank}.svg`);
}

export function backSrc(id: CardBackId) {
  return asset(`cards/backs/${id}.svg`);
}

const SUITS: Suit[] = ["spades", "hearts", "diamonds", "clubs"];
const heldArt: HTMLImageElement[] = [];
let artWarmed = false;

export function preloadCardArt() {
  if (artWarmed || typeof window === "undefined") return;
  artWarmed = true;
  const hold = (src: string) => {
    const img = new Image();
    img.decoding = "sync";
    img.src = src;
    void img.decode?.().catch(() => {});
    heldArt.push(img);
  };
  for (const suit of SUITS) {
    for (let rank = 1; rank <= 13; rank++) hold(faceSrc(suit, rank));
  }
  for (const back of CARD_BACKS) hold(backSrc(back.id));
}

export function CardFace({ card }: { card: Card }) {
  return (
    <img
      src={faceSrc(card.suit, card.rank)}
      alt=""
      draggable={false}
      decoding="sync"
      className="h-full w-full object-contain"
    />
  );
}

export function WarmFaces({ cards }: { cards: Card[] }) {
  return (
    <div aria-hidden className="pointer-events-none fixed top-0 -left-[9999px] flex h-px w-px overflow-hidden">
      {cards.map((c) => (
        <img key={c.id} src={faceSrc(c.suit, c.rank)} alt="" width={2} height={2} decoding="sync" />
      ))}
    </div>
  );
}

export function CardBack({ back }: { back: CardBackId }) {
  return (
    <img
      src={backSrc(back)}
      alt=""
      draggable={false}
      className="h-full w-full object-cover"
    />
  );
}

export function PlayingCard({
  card,
  selected,
  hinted,
  onClick,
  label,
  back = "red",
}: {
  card: Card;
  selected?: boolean;
  hinted?: boolean;
  onClick?: () => void;
  label: string;
  back?: CardBackId;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      data-card-id={card.id}
      className={cn(
        "playing-card block h-full w-full overflow-hidden rounded-[0.35rem] p-0",
        selected && "playing-card-on",
        hinted && "playing-card-hint",
      )}
    >
      {card.faceUp ? <CardFace card={card} /> : <CardBack back={back} />}
    </button>
  );
}

export function EmptySlot({
  label,
  onClick,
  hinted,
  mark,
}: {
  label: string;
  onClick?: () => void;
  hinted?: boolean;
  mark?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "flex h-full w-full items-center justify-center rounded-[0.35rem] ring-1 ring-ivory/20",
        hinted && "playing-card-hint",
      )}
    >
      {mark ? <span className="font-display text-2xl text-ivory/25">{mark}</span> : null}
    </button>
  );
}
