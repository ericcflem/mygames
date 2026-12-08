import { useLayoutEffect, useRef, useState } from "react";
import { SHAN_LAYOUTS, isFree, layoutBounds, stacksPortraitSlot, type ShanTile } from "@/game/shanghai";
import { useShanghai } from "@/game/shanghai-store";
import { useGame } from "@/game/store";
import { cn } from "@/lib/utils";
import { TileFace } from "../game/TileFace";
import type { TileSet } from "@/game/types";

const TW = 44;
const TH = 60;
const DEPTH = 6;

function viewTile(tile: ShanTile, portrait: boolean): ShanTile {
  if (!portrait) return tile;
  const next = stacksPortraitSlot(tile);
  return { ...tile, x: next.x, y: next.y, z: next.z };
}

export function ShanghaiBoard() {
  const tiles = useShanghai((s) => s.tiles);
  const layout = useShanghai((s) => s.layout);
  const selected = useShanghai((s) => s.selected);
  const hinted = useShanghai((s) => s.hinted);
  const tap = useShanghai((s) => s.tap);
  const tileSet = useGame((s) => s.records.shanghai.tileSet);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [tall, setTall] = useState(
    () => typeof window !== "undefined" && window.innerHeight > window.innerWidth,
  );
  const portrait = layout === "stacks" && tall;
  const slots = SHAN_LAYOUTS[layout].slots;
  const bounds = layoutBounds(portrait ? slots.map(stacksPortraitSlot) : slots);
  const pad = bounds.maxZ * DEPTH + 4;
  const bw = (bounds.maxX - bounds.minX + 1) * TW + pad;
  const bh = (bounds.maxY - bounds.minY + 1) * TH + pad;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      setTall(r.height > r.width + 1);
      const s = Math.min(r.width / bw, r.height / bh, 1.35);
      setScale(Number.isFinite(s) && s > 0 ? s : 1);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [bw, bh]);

  const live = tiles.filter((t) => !t.gone);
  const sorted = live.slice().sort((a, b) => {
    const va = viewTile(a, portrait);
    const vb = viewTile(b, portrait);
    return va.z - vb.z || va.y - vb.y || va.x - vb.x;
  });

  return (
    <div ref={box} className="shan-stage">
      <div className="shan-board" style={{ width: bw, height: bh, transform: `scale(${scale})` }}>
        {sorted.map((t) => (
          <ShanTileView
            key={t.id}
            tile={viewTile(t, portrait)}
            free={isFree(t, tiles)}
            selected={selected === t.id}
            hinted={Boolean(hinted && (hinted[0] === t.id || hinted[1] === t.id))}
            minX={bounds.minX}
            minY={bounds.minY}
            pad={pad}
            kids={tileSet === "kids"}
            tileSet={tileSet}
            onTap={() => tap(t.id)}
          />
        ))}
      </div>
    </div>
  );
}

function ShanTileView({
  tile,
  free,
  selected,
  hinted,
  minX,
  minY,
  pad,
  kids,
  tileSet,
  onTap,
}: {
  tile: ShanTile;
  free: boolean;
  selected: boolean;
  hinted: boolean;
  minX: number;
  minY: number;
  pad: number;
  kids: boolean;
  tileSet: TileSet;
  onTap: () => void;
}) {
  const left = pad + (tile.x - minX) * TW - tile.z * DEPTH;
  const top = pad + (tile.y - minY) * TH - tile.z * DEPTH;
  const z = Math.round(tile.z * 80 + tile.y * 8 + tile.x);
  return (
    <button
      type="button"
      aria-label="Mahjong tile"
      onClick={onTap}
      className={cn(
        "shan-tile mahjong-tile",
        !kids && "tile-art",
        free && "is-free",
        selected && "is-picked",
        hinted && "is-hinted",
      )}
      style={{ left, top, zIndex: z, width: TW, height: TH }}
    >
      <TileFace id={tile.kind} tileSet={tileSet} />
    </button>
  );
}

export function ShanghaiPreview() {
  const tileSet = useGame((s) => s.records.shanghai.tileSet);
  const samples = tileSet === "kids" ? [0, 3, 9] : [27, 28, 18];
  return (
    <div className="shan-preview" aria-hidden>
      {samples.map((id, i) => (
        <div
          key={`${tileSet}-${id}`}
          className={`mahjong-tile shan-mini ${tileSet === "classic" ? "tile-art" : ""}`}
          style={{ transform: `translate(${i * 10}px, ${-i * 8}px)`, zIndex: i }}
        >
          <TileFace id={id} tileSet={tileSet} />
        </div>
      ))}
    </div>
  );
}
