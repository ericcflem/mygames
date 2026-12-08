export const COLS = 5;
export const ROWS = 7;
export const GOAL = 2048;

export type Board = number[][];

export function emptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => 0));
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.slice());
}

export function maxTile(board: Board) {
  let m = 0;
  for (const row of board) for (const v of row) if (v > m) m = v;
  return m;
}

export function gravity(board: Board): Board {
  const next = emptyBoard();
  for (let c = 0; c < COLS; c++) {
    let w = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r--) {
      const v = board[r]![c]!;
      if (!v) continue;
      next[w]![c] = v;
      w -= 1;
    }
  }
  return next;
}

export function canDrop(board: Board, col: number) {
  if (col < 0 || col >= COLS) return false;
  return board[0]![col] === 0;
}

export function openCols(board: Board) {
  return Array.from({ length: COLS }, (_, c) => c).filter((c) => canDrop(board, c));
}

export function isOver(board: Board) {
  return openCols(board).length === 0;
}

export function spawnCap(maxOnBoard: number) {
  if (maxOnBoard < 32) return 4;
  const rung = 2 ** Math.floor(Math.log2(Math.max(2, maxOnBoard)));
  return Math.min(512, Math.max(8, rung / 4));
}

export function spawnValue(maxOnBoard: number, rand = Math.random) {
  const cap = spawnCap(maxOnBoard);
  const bag: number[] = [];
  for (let v = 2; v <= cap; v *= 2) {
    const copies = cap / v;
    for (let i = 0; i < copies; i++) bag.push(v);
  }
  return bag[Math.floor(rand() * bag.length)] ?? 2;
}

export function dropTile(board: Board, col: number, value: number) {
  if (!canDrop(board, col)) return null;
  const next = cloneBoard(board);
  let row = 0;
  while (row + 1 < ROWS && next[row + 1]![col] === 0) row += 1;
  next[row]![col] = value;
  return { board: next, row };
}

const DIRS: [number, number][] = [
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, 0],
];

function settlePos(board: Board, r: number, c: number) {
  let dest = r;
  while (dest + 1 < ROWS && board[dest + 1]![c] === 0) dest += 1;
  return dest;
}

function groupAt(board: Board, r: number, c: number) {
  const v = board[r]![c]!;
  const seen = new Set<string>();
  const cells: { r: number; c: number }[] = [];
  const stack = [{ r, c }];
  while (stack.length) {
    const p = stack.pop()!;
    const k = `${p.r},${p.c}`;
    if (seen.has(k)) continue;
    if (p.r < 0 || p.r >= ROWS || p.c < 0 || p.c >= COLS) continue;
    if (board[p.r]![p.c] !== v) continue;
    seen.add(k);
    cells.push(p);
    for (const [dr, dc] of DIRS) stack.push({ r: p.r + dr, c: p.c + dc });
  }
  return cells;
}

export function absorbStep(board: Board, r: number, c: number) {
  const v = board[r]?.[c];
  if (!v) return null;
  const cells = groupAt(board, r, c);
  if (cells.length < 2) return null;
  const nv = v * 2 ** (cells.length - 1);
  const b = cloneBoard(board);
  for (const p of cells) b[p.r]![p.c] = 0;
  b[r]![c] = nv;
  const destR = settlePos(b, r, c);
  return {
    board: gravity(b),
    score: nv,
    merged: [{ r: destR, c, v: nv }],
    r: destR,
    c,
  };
}

export function cascadeFrom(board: Board, r: number, c: number) {
  const steps: { board: Board; score: number; merged: { r: number; c: number; v: number }[] }[] = [];
  let cur = gravity(board);
  let pr = settlePos(cur, r, c);
  let pc = c;
  for (let i = 0; i < 64; i++) {
    const step = absorbStep(cur, pr, pc);
    if (!step) break;
    steps.push(step);
    cur = step.board;
    pr = step.r;
    pc = step.c;
  }
  return {
    board: cur,
    steps,
    score: steps.reduce((s, step) => s + step.score, 0),
  };
}

export function cascade(board: Board, r = 0, c = 0) {
  return cascadeFrom(board, r, c);
}

export function resolve(board: Board, r = 0, c = 0) {
  const out = cascadeFrom(board, r, c);
  return {
    board: out.board,
    score: out.score,
    merged: out.steps.flatMap((s) => s.merged),
  };
}

export function playDrop(board: Board, col: number, value: number) {
  const landed = dropTile(board, col, value);
  if (!landed) return null;
  const out = cascadeFrom(landed.board, landed.row, col);
  return {
    board: out.board,
    score: out.score,
    merged: out.steps.flatMap((s) => s.merged),
    landedRow: landed.row,
  };
}
