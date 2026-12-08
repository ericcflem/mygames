import { keyOf, type Bone, type DomFace, type DomPips, type Placed } from "@/game/dominoes";
import { boneTurn, type Dir } from "@/game/domino-layout";
import { cn } from "@/lib/utils";
import { asset } from "@/lib/asset";

export function lookFolder(face: DomFace, pips: DomPips) {
  if (face === "ebony") return pips === "color" ? "bc" : "bw";
  return pips === "color" ? "wc" : "wb";
}

export function faceSrc(a: number, b: number, face: DomFace, pips: DomPips) {
  return asset(`dominoes/faces/${lookFolder(face, pips)}/${keyOf(a, b)}.png`);
}

export function backSrc(face: DomFace) {
  return face === "ebony" ? asset("dominoes/backs/ebony.png") : asset("dominoes/backs/ivory.png");
}

const PRELOAD: [number, number][] = [
  [0, 0],
  [1, 1],
  [2, 3],
  [4, 5],
  [6, 6],
  [3, 6],
];

export function preloadDominoArt() {
  const faces: DomFace[] = ["ivory", "ebony"];
  const pips: DomPips[] = ["mono", "color"];
  for (const f of faces) {
    const img = new Image();
    img.src = backSrc(f);
    for (const p of pips) {
      for (const [a, b] of PRELOAD) {
        const i = new Image();
        i.src = faceSrc(a, b, f, p);
      }
    }
  }
}

export function DominoFace({
  a,
  b,
  face,
  pips,
  flat,
  left,
  dir,
  wide,
  className,
}: {
  a: number;
  b: number;
  face: DomFace;
  pips: DomPips;
  flat?: boolean;
  left?: number;
  dir?: Dir;
  wide?: boolean;
  className?: string;
}) {
  let img = "";
  let isFlat = !!flat && a !== b;
  if (dir) {
    const t = boneTurn(dir, a, b, left ?? Math.min(a, b), wide);
    img = t.img;
    isFlat = t.flat;
  } else if (isFlat) {
    const lo = Math.min(a, b);
    img = left === lo ? "is-ccw" : "is-cw";
  }
  return (
    <span className={cn("dm-bone", isFlat && "is-flat", className)}>
      <img src={faceSrc(a, b, face, pips)} alt={`${a}–${b}`} draggable={false} className={img} />
    </span>
  );
}

export function DominoBack({ face, className }: { face: DomFace; className?: string }) {
  return (
    <span className={cn("dm-bone", className)}>
      <img src={backSrc(face)} alt="" draggable={false} />
    </span>
  );
}

export function asBone(p: Placed | Bone) {
  return { id: p.id, a: p.a, b: p.b };
}
