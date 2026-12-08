import { tileDef } from "@/game/tiles";
import { useGame } from "@/game/store";
import type { TileSet } from "@/game/types";
import { KidFace } from "./KidFace";

const bundled = import.meta.glob("../../assets/mahjong/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

function tileUrl(name: string) {
  const hit = Object.entries(bundled).find(([path]) => path.endsWith(`/${name}.svg`));
  return hit?.[1] ?? "";
}

function classicSrc(id: number) {
  const def = tileDef(id);
  if (def.suit === "dots") return tileUrl(`dots-${def.value}`);
  if (def.suit === "bamboo") return tileUrl(`bamboo-${def.value}`);
  if (def.suit === "chars") return tileUrl(`chars-${def.value}`);
  if (def.suit === "dragon") return tileUrl(def.value === 0 ? "dragon-red" : def.value === 1 ? "dragon-green" : "joker");
  return "";
}

function HonorFace({ id }: { id: number }) {
  const def = tileDef(id);
  const fill =
    def.suit === "wind"
      ? "var(--color-suit-blue)"
      : def.suit === "season"
        ? "var(--color-suit-green)"
        : "var(--color-suit-red)";
  return (
    <svg viewBox="0 0 74 100" className="h-full w-full" aria-hidden>
      <text
        x="37"
        y="68"
        textAnchor="middle"
        fontSize="42"
        fontWeight="700"
        fill={fill}
        style={{ fontFamily: "var(--font-tile, serif)" }}
      >
        {def.glyph}
      </text>
    </svg>
  );
}

export function preloadClassicTiles() {
  if (typeof window === "undefined") return;
  for (let id = 0; id < 30; id++) {
    const src = classicSrc(id);
    if (!src) continue;
    const img = new Image();
    img.src = src;
  }
}

export function TileFace({ id, tileSet }: { id: number; tileSet?: TileSet }) {
  const global = useGame((s) => s.records.tileSet);
  if ((tileSet ?? global) === "kids") return <KidFace id={id} />;
  const src = classicSrc(id);
  if (!src) return <HonorFace id={id} />;
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      decoding="async"
      className="pointer-events-none h-full w-full object-contain"
    />
  );
}
