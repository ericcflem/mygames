import { faceKey, type ColorCard } from "@/game/fourcolors";
import { cn } from "@/lib/utils";
import { asset } from "@/lib/asset";

export function faceSrc(card: ColorCard) {
  return asset(`uno/faces/${faceKey(card)}.svg`);
}

export function backSrc() {
  return asset("uno/backs/back.svg");
}

const FACE_KEYS = [
  ...["red", "yellow", "green", "blue"].flatMap((c) =>
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, "skip", "reverse", "draw2"].map((r) => `${c}-${r}`),
  ),
  "wild",
  "wild4",
];

const held: HTMLImageElement[] = [];
let warmed = false;

export function preloadFourArt() {
  if (warmed || typeof window === "undefined") return;
  warmed = true;
  const hold = (src: string) => {
    const img = new Image();
    img.decoding = "sync";
    img.src = src;
    void img.decode?.().catch(() => {});
    held.push(img);
  };
  for (const key of FACE_KEYS) hold(asset(`uno/faces/${key}.svg`));
  hold(backSrc());
}

export function FourFace({ card }: { card: ColorCard }) {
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

export function FourBack() {
  return (
    <img src={backSrc()} alt="" draggable={false} className="h-full w-full object-contain" />
  );
}

export function FourCard({
  card,
  face,
  label,
  onClick,
  selected,
  dim,
  disabled,
}: {
  card?: ColorCard;
  face?: boolean;
  label: string;
  onClick?: () => void;
  selected?: boolean;
  dim?: boolean;
  disabled?: boolean;
}) {
  const showFace = Boolean(face && card);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={cn("fc-card", selected && "is-on", dim && "is-dim")}
    >
      {showFace && card ? <FourFace card={card} /> : <FourBack />}
    </button>
  );
}
