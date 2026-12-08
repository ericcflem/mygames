import type { Placed } from "./dominoes";

export const MAX_ROW_CELLS = 18;
export type Dir = "E" | "S" | "W" | "N";

export type Pose = {
  id: number;
  a: number;
  b: number;
  left: number;
  right: number;
  x: number;
  y: number;
  w: number;
  h: number;
  dir: Dir;
  double: boolean;
};

const VEC: Record<Dir, { x: number; y: number }> = {
  E: { x: 1, y: 0 },
  S: { x: 0, y: 1 },
  W: { x: -1, y: 0 },
  N: { x: 0, y: -1 },
};

const LEFT: Record<Dir, Dir> = { E: "N", N: "W", W: "S", S: "E" };
const RIGHT: Record<Dir, Dir> = { E: "S", S: "W", W: "N", N: "E" };
const OPP: Record<Dir, Dir> = { E: "W", W: "E", N: "S", S: "N" };

const GUTTER = 1;
const MIN_TURN = 2;

type Cell = { x: number; y: number };

function key(c: Cell) {
  return `${c.x},${c.y}`;
}

function step(c: Cell, dir: Dir, n = 1): Cell {
  const v = VEC[dir];
  return { x: c.x + v.x * n, y: c.y + v.y * n };
}

function clampX(x: number, cols: number) {
  return Math.min(cols - GUTTER, Math.max(GUTTER, x));
}

function body(start: Cell, dir: Dir, double: boolean, cols: number, fold?: Dir): Cell[] {
  if (!double) return [start, step(start, dir)];
  const cross: Dir[] = [];
  if (dir === "E" || dir === "W") {
    if (fold) {
      cross.push(OPP[fold], fold);
    }
    cross.push(LEFT[dir], RIGHT[dir]);
  } else {
    cross.push(LEFT[dir], RIGHT[dir]);
  }
  const seen = new Set<Dir>();
  for (const side of cross) {
    if (seen.has(side)) continue;
    seen.add(side);
    const second = step(start, side);
    if (second.x >= GUTTER && second.x <= cols - GUTTER) return [start, second];
  }
  return [start, step(start, dir)];
}

function inBounds(cells: Cell[], cols: number) {
  return cells.every((c) => c.x >= GUTTER && c.x <= cols - GUTTER);
}

function fits(head: Cell, dir: Dir, double: boolean, used: Set<string>, cols: number, fold?: Dir) {
  const cells = body(head, dir, double, cols, fold);
  return inBounds(cells, cols) && cells.every((c) => !used.has(key(c))) ? cells : null;
}

function wouldTouchEdge(cells: Cell[], cols: number, dir: Dir) {
  if (dir === "W") return cells.some((c) => c.x <= GUTTER);
  if (dir === "E") return cells.some((c) => c.x >= cols - GUTTER);
  return false;
}

function tunnelOpen(head: Cell, dir: Dir, used: Set<string>, cols: number, tiles: number) {
  let p = { x: clampX(head.x, cols), y: head.y };
  for (let i = 0; i < tiles; i++) {
    const cells = fits(p, dir, false, used, cols);
    if (!cells) return false;
    p = step(p, dir, 2);
  }
  return true;
}

function placeIn(head: Cell, dir: Dir, double: boolean, used: Set<string>, cols: number, fold?: Dir) {
  const tries: Cell[] = [
    head,
    { x: clampX(head.x, cols), y: head.y },
    step({ x: clampX(head.x, cols), y: head.y }, dir, 1),
  ];
  const seen = new Set<string>();
  for (const h of tries) {
    const k = key(h);
    if (seen.has(k)) continue;
    seen.add(k);
    const cells = fits(h, dir, double, used, cols, fold);
    if (cells) return { dir, head: h, cells };
  }
  return null;
}

function bbox(cells: Cell[]) {
  const xs = cells.map((c) => c.x);
  const ys = cells.map((c) => c.y);
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    w: Math.max(...xs) - Math.min(...xs) + 1,
    h: Math.max(...ys) - Math.min(...ys) + 1,
  };
}

function commit(
  tile: Placed,
  cells: Cell[],
  chosen: Dir,
  flip: boolean,
  used: Set<string>,
  poses: Pose[],
) {
  for (const c of cells) used.add(key(c));
  const box = bbox(cells);
  poses.push({
    id: tile.id,
    a: tile.a,
    b: tile.b,
    left: tile.left,
    right: tile.right,
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    dir: flip ? OPP[chosen] : chosen,
    double: tile.a === tile.b,
  });
}

function grow(
  tiles: Placed[],
  startHead: Cell,
  walkDir: Dir,
  fold: Dir,
  used: Set<string>,
  cols: number,
  poses: Pose[],
  flip: boolean,
) {
  let head = startHead;
  let horiz: Dir = walkDir === "N" || walkDir === "S" ? "E" : walkDir;
  let turning = false;
  let turnLeft = 0;
  let foldDir: Dir = fold;

  for (const tile of tiles) {
    const double = tile.a === tile.b;
    let hit: { dir: Dir; head: Cell; cells: Cell[] } | null = null;

    if (turning) {
      hit = placeIn(head, foldDir, double, used, cols, foldDir);
      if (!hit) hit = placeIn(head, foldDir, double, used, cols);
      if (!hit) {
        turning = false;
        horiz = OPP[horiz];
      }
    }

    if (!hit && !turning) {
      const straight = placeIn(head, horiz, double, used, cols, foldDir);
      const edge = straight ? wouldTouchEdge(straight.cells, cols, horiz) : true;
      const canFold = tunnelOpen(head, foldDir, used, cols, MIN_TURN);
      if (straight && !edge) {
        hit = straight;
      } else if (canFold || !straight) {
        turning = true;
        turnLeft = MIN_TURN;
        hit = placeIn(head, foldDir, double, used, cols, foldDir) ?? placeIn(head, foldDir, double, used, cols);
        if (!hit) {
          turning = false;
          hit = straight;
        }
      } else {
        hit = straight;
      }
    }

    if (!hit) {
      hit =
        placeIn(head, foldDir, double, used, cols, foldDir) ??
        placeIn(head, OPP[foldDir], double, used, cols, foldDir) ??
        placeIn(head, horiz, double, used, cols, foldDir) ??
        placeIn(head, OPP[horiz], double, used, cols, foldDir);
    }
    if (!hit) {
      const snap = { x: clampX(head.x, cols), y: head.y };
      hit = { dir: horiz, head: snap, cells: body(snap, horiz, double, cols, foldDir) };
    }

    commit(tile, hit.cells, hit.dir, flip, used, poses);
    head = step(hit.head, hit.dir, double ? 1 : 2);

    if (turning) {
      if (hit.dir === foldDir || hit.dir === OPP[foldDir]) {
        if (hit.dir === OPP[foldDir]) foldDir = hit.dir;
        turnLeft -= 1;
        if (turnLeft <= 0) {
          turning = false;
          horiz = OPP[horiz];
        }
      }
    } else if (hit.dir === "E" || hit.dir === "W") {
      horiz = hit.dir;
    }
  }
}

export function layoutDominoes(chain: Placed[], cols: number, anchorId?: number) {
  const widthLimit = Math.max(6, Math.floor(cols));
  const poses: Pose[] = [];
  if (!chain.length) return { poses, width: widthLimit, height: 0, minX: 0, minY: 0, maxX: 0, maxY: 0 };

  let ai = anchorId != null ? chain.findIndex((t) => t.id === anchorId) : 0;
  if (ai < 0) ai = 0;

  const used = new Set<string>();
  const origin: Cell = { x: Math.floor(widthLimit / 2), y: 16 };
  const anchor = chain[ai]!;
  const double = anchor.a === anchor.b;
  const cells = body(origin, "E", double, widthLimit);
  for (const c of cells) used.add(key(c));
  const box = bbox(cells);
  poses.push({
    id: anchor.id,
    a: anchor.a,
    b: anchor.b,
    left: anchor.left,
    right: anchor.right,
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    dir: "E",
    double,
  });

  const rightHead = step(origin, "E", double ? 1 : 2);
  const leftHead = step(origin, "W", 1);
  grow(chain.slice(ai + 1), rightHead, "E", "S", used, widthLimit, poses, false);
  grow(chain.slice(0, ai).reverse(), leftHead, "W", "N", used, widthLimit, poses, true);

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of poses) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x + p.w > maxX) maxX = p.x + p.w;
    if (p.y + p.h > maxY) maxY = p.y + p.h;
  }
  return {
    poses,
    width: widthLimit,
    height: Math.max(0, maxY - minY),
    minX,
    minY,
    maxX,
    maxY,
  };
}

export function faceBox(p: Pose, side: "in" | "out") {
  const thick = 0.58;
  if (p.dir === "E") {
    return side === "in"
      ? { x: p.x - 0.1, y: p.y + (p.h - 1) / 2, w: thick, h: 1 }
      : { x: p.x + p.w - thick + 0.1, y: p.y + (p.h - 1) / 2, w: thick, h: 1 };
  }
  if (p.dir === "W") {
    return side === "in"
      ? { x: p.x + p.w - thick + 0.1, y: p.y + (p.h - 1) / 2, w: thick, h: 1 }
      : { x: p.x - 0.1, y: p.y + (p.h - 1) / 2, w: thick, h: 1 };
  }
  if (p.dir === "S") {
    return side === "in"
      ? { x: p.x + (p.w - 1) / 2, y: p.y - 0.1, w: 1, h: thick }
      : { x: p.x + (p.w - 1) / 2, y: p.y + p.h - thick + 0.1, w: 1, h: thick };
  }
  return side === "in"
    ? { x: p.x + (p.w - 1) / 2, y: p.y + p.h - thick + 0.1, w: 1, h: thick }
    : { x: p.x + (p.w - 1) / 2, y: p.y - 0.1, w: 1, h: thick };
}

export function boneTurn(dir: Dir, a: number, b: number, left: number, wide?: boolean) {
  const lo = Math.min(a, b);
  const double = a === b;
  const flat = wide ?? ((dir === "E" || dir === "W") !== double);
  if (double) return { flat, img: flat ? "is-cw" : "" };
  if (flat) {
    if (dir === "W") return { flat: true, img: left === lo ? "is-cw" : "is-ccw" };
    return { flat: true, img: left === lo ? "is-ccw" : "is-cw" };
  }
  if (dir === "N") return { flat: false, img: left === lo ? "is-180" : "" };
  return { flat: false, img: left === lo ? "" : "is-180" };
}
