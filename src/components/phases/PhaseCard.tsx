import { type PhaseCard as Card } from "@/game/phases";
import { cn } from "@/lib/utils";
import { asset } from "@/lib/asset";

export function faceSrc(card: Card) {
  if (card.rank === "wild") return card.color ? asset(`phases/faces/${card.color}-wild.png`) : asset("phases/faces/wild.png");
  if (card.rank === "skip") return asset(`phases/faces/${card.color}-skip.png`);
  return asset(`phases/faces/${card.color}-${card.rank}.png`);
}

export function backSrc() {
  return asset("phases/backs/back.png");
}

const FACE_KEYS = [
  ...["red", "yellow", "green", "blue"].flatMap((c) =>
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, "skip", "wild"].map((r) => `${c}-${r}`),
  ),
];

const held: HTMLImageElement[] = [];
let warmed = false;

export function preloadPhaseArt() {
  if (warmed || typeof window === "undefined") return;
  warmed = true;
  const hold = (src: string) => {
    const img = new Image();
    img.decoding = "sync";
    img.src = src;
    void img.decode?.().catch(() => {});
    held.push(img);
  };
  for (const key of FACE_KEYS) {
    hold(asset(`phases/faces/${key}.png`));
  }
  hold(backSrc());
}

export function PhaseFace({ card }: { card: Card }) {
  return (
    <img
      src={faceSrc(card)}
      alt=""
      draggable={false}
      decoding="sync"
      className="h-full w-full object-contain"
    />
  );
}

export function PhaseBack() {
  return <img src={backSrc()} alt="" draggable={false} className="h-full w-full object-contain" />;
}

export function PhaseCard({
  card,
  face,
  label,
  onClick,
  selected,
  disabled,
}: {
  card?: Card;
  face?: boolean;
  label: string;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
}) {
  const showFace = Boolean(face && card);
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected || undefined}
      onPointerDown={(e) => {
        if (disabled) return;
        e.preventDefault();
        onClick?.();
      }}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      disabled={disabled}
      className={cn("fc-card", selected && "is-on")}
    >
      {showFace && card ? <PhaseFace card={card} /> : <PhaseBack />}
    </button>
  );
}
