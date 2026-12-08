export type MinesLevel = "easy" | "medium" | "hard";

export const MINES_LEVELS: Record<MinesLevel, { rows: number; cols: number; mines: number; label: string }> = {
  easy: { rows: 9, cols: 9, mines: 10, label: "Easy" },
  medium: { rows: 16, cols: 16, mines: 40, label: "Medium" },
  hard: { rows: 16, cols: 16, mines: 60, label: "Hard" },
};

export const MINES_ORDER: MinesLevel[] = ["easy", "medium", "hard"];

export type MinesCell = {
  mine: boolean;
  open: boolean;
  flag: boolean;
  adj: number;
};

export type MinesBoard = MinesCell[][];

export function emptyBoard(rows: number, cols: number): MinesBoard {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ mine: false, open: false, flag: false, adj: 0 })),
  );
}

export function neighbors(rows: number, cols: number, r: number, c: number): [number, number][] {
  const out: [number, number][] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) out.push([rr, cc]);
    }
  }
  return out;
}

export function cloneBoard(board: MinesBoard): MinesBoard {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

export function placeMines(
  board: MinesBoard,
  mines: number,
  safeR: number,
  safeC: number,
  rand = Math.random,
): MinesBoard {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const next = emptyBoard(rows, cols);
  const forbidden = safeR * cols + safeC;
  const spots: number[] = [];
  for (let i = 0; i < rows * cols; i++) {
    if (i !== forbidden) spots.push(i);
  }
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const a = spots[i]!;
    spots[i] = spots[j]!;
    spots[j] = a;
  }
  const n = Math.min(mines, spots.length);
  for (let k = 0; k < n; k++) {
    const i = spots[k]!;
    const r = Math.floor(i / cols);
    const c = i % cols;
    next[r]![c]!.mine = true;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      next[r]![c]!.adj = neighbors(rows, cols, r, c).filter(([rr, cc]) => next[rr]![cc]!.mine).length;
    }
  }
  return next;
}

export function openAt(board: MinesBoard, r: number, c: number): { board: MinesBoard; hit: boolean } {
  const cell = board[r]?.[c];
  if (!cell || cell.open || cell.flag) return { board, hit: false };
  const next = cloneBoard(board);
  if (next[r]![c]!.mine) {
    next[r]![c]!.open = true;
    return { board: next, hit: true };
  }
  const rows = next.length;
  const cols = next[0]!.length;
  const stack: [number, number][] = [[r, c]];
  while (stack.length) {
    const [rr, cc] = stack.pop()!;
    const here = next[rr]![cc]!;
    if (here.open || here.flag || here.mine) continue;
    here.open = true;
    if (here.adj === 0) {
      for (const n of neighbors(rows, cols, rr, cc)) stack.push(n);
    }
  }
  return { board: next, hit: false };
}

export function chordAt(board: MinesBoard, r: number, c: number): { board: MinesBoard; hit: boolean } {
  const cell = board[r]?.[c];
  if (!cell?.open || cell.adj === 0) return { board, hit: false };
  const rows = board.length;
  const cols = board[0]!.length;
  const nbs = neighbors(rows, cols, r, c);
  const flags = nbs.filter(([rr, cc]) => board[rr]![cc]!.flag).length;
  if (flags !== cell.adj) return { board, hit: false };
  let cur = board;
  let hit = false;
  for (const [rr, cc] of nbs) {
    const n = cur[rr]![cc]!;
    if (n.flag || n.open) continue;
    const res = openAt(cur, rr, cc);
    cur = res.board;
    if (res.hit) hit = true;
  }
  return { board: cur, hit };
}

export function toggleFlag(board: MinesBoard, r: number, c: number): MinesBoard {
  const cell = board[r]?.[c];
  if (!cell || cell.open) return board;
  const next = cloneBoard(board);
  next[r]![c]!.flag = !cell.flag;
  return next;
}

export function isCleared(board: MinesBoard) {
  return board.every((row) => row.every((cell) => cell.mine || cell.open));
}

export function flagCount(board: MinesBoard) {
  return board.reduce((n, row) => n + row.filter((cell) => cell.flag).length, 0);
}

export function revealMines(board: MinesBoard): MinesBoard {
  return board.map((row) => row.map((cell) => (cell.mine ? { ...cell, open: true } : { ...cell })));
}

export function autoFlagMines(board: MinesBoard): MinesBoard {
  return board.map((row) => row.map((cell) => (cell.mine ? { ...cell, flag: true } : { ...cell })));
}

export function formatMinesTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
