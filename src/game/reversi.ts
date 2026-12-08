export const N = 8;
export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;

export type Cell = 0 | 1 | 2;
export type Side = 1 | 2;
export type RevDiff = "easy" | "medium" | "hard";

export const DIFFS: RevDiff[] = ["easy", "medium", "hard"];
export const DIFF_LABEL: Record<RevDiff, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const DIRS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
] as const;

export const POS = [
  120, -20, 20, 5, 5, 20, -20, 120, -20, -40, -5, -5, -5, -5, -40, -20, 20, -5, 15, 3, 3, 15, -5, 20, 5, -5, 3, 3, 3, 3, -5, 5, 5, -5, 3, 3, 3, 3, -5, 5, 20, -5, 15, 3, 3, 15, -5, 20, -20, -40, -5, -5, -5, -5, -40, -20, 120, -20, 20, 5, 5, 20, -20, 120,
];

export function startBoard(): Cell[] {
  const b = Array<Cell>(64).fill(EMPTY);
  b[27] = WHITE;
  b[28] = BLACK;
  b[35] = BLACK;
  b[36] = WHITE;
  return b;
}

export function other(side: Side): Side {
  return side === BLACK ? WHITE : BLACK;
}

export function count(board: Cell[], side: Side) {
  let n = 0;
  for (const c of board) if (c === side) n++;
  return n;
}

export function flipsAt(board: Cell[], idx: number, side: Side): number[] {
  if (board[idx] !== EMPTY) return [];
  const r = idx >> 3;
  const c = idx & 7;
  const opp = other(side);
  const out: number[] = [];
  for (const [dr, dc] of DIRS) {
    const line: number[] = [];
    let rr = r + dr;
    let cc = c + dc;
    while (rr >= 0 && rr < N && cc >= 0 && cc < N) {
      const v = board[rr * N + cc];
      if (v === opp) {
        line.push(rr * N + cc);
        rr += dr;
        cc += dc;
        continue;
      }
      if (v === side && line.length) out.push(...line);
      break;
    }
  }
  return out;
}

export function legalMoves(board: Cell[], side: Side): number[] {
  const m: number[] = [];
  for (let i = 0; i < 64; i++) if (flipsAt(board, i, side).length) m.push(i);
  return m;
}

export function play(board: Cell[], idx: number, side: Side): { board: Cell[]; flipped: number[] } | null {
  const flipped = flipsAt(board, idx, side);
  if (!flipped.length) return null;
  const next = board.slice();
  next[idx] = side;
  for (const i of flipped) next[i] = side;
  return { board: next, flipped };
}

function empties(board: Cell[]) {
  let n = 0;
  for (const c of board) if (c === EMPTY) n++;
  return n;
}

function evalBoard(board: Cell[], me: Side) {
  const opp = other(me);
  let pos = 0;
  let discs = 0;
  for (let i = 0; i < 64; i++) {
    if (board[i] === EMPTY) continue;
    const s = board[i] === me ? 1 : -1;
    pos += POS[i]! * s;
    discs += s;
  }
  const myMoves = legalMoves(board, me).length;
  const oppMoves = legalMoves(board, opp).length;
  const mobility = 12 * (myMoves - oppMoves);
  const phase = (64 - empties(board)) / 64;
  return pos + mobility + discs * (6 + 48 * phase);
}

function terminalScore(board: Cell[], me: Side) {
  const my = count(board, me);
  const opp = count(board, other(me));
  if (my > opp) return 10_000 + my;
  if (my < opp) return -10_000 - opp;
  return 0;
}

function minimax(board: Cell[], toMove: Side, me: Side, depth: number, alpha: number, beta: number): number {
  const moves = legalMoves(board, toMove);
  if (!moves.length) {
    if (!legalMoves(board, other(toMove)).length) return terminalScore(board, me);
    if (depth <= 0) return evalBoard(board, me);
    return minimax(board, other(toMove), me, depth - 1, alpha, beta);
  }
  if (depth <= 0) return evalBoard(board, me);
  moves.sort((a, b) => POS[b]! - POS[a]!);
  if (toMove === me) {
    let best = -Infinity;
    for (const m of moves) {
      const next = play(board, m, toMove)!;
      const v = minimax(next.board, other(toMove), me, depth - 1, alpha, beta);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const m of moves) {
    const next = play(board, m, toMove)!;
    const v = minimax(next.board, other(toMove), me, depth - 1, alpha, beta);
    if (v < best) best = v;
    if (v < beta) beta = v;
    if (beta <= alpha) break;
  }
  return best;
}

export function cpuMove(board: Cell[], side: Side, diff: RevDiff, rand = Math.random): number | null {
  const moves = legalMoves(board, side);
  if (!moves.length) return null;
  if (diff === "easy") {
    let best = moves[0]!;
    let bestV = -Infinity;
    for (const m of moves) {
      const v = flipsAt(board, m, side).length + POS[m]! * 0.05 + rand() * 3;
      if (v > bestV) {
        bestV = v;
        best = m;
      }
    }
    if (rand() < 0.28) return moves[Math.floor(rand() * moves.length)]!;
    return best;
  }
  const depth = diff === "hard" ? 4 : 3;
  let best = moves[0]!;
  let bestV = -Infinity;
  const ordered = moves.slice().sort((a, b) => POS[b]! - POS[a]!);
  for (const m of ordered) {
    const next = play(board, m, side)!;
    const v = minimax(next.board, other(side), side, depth - 1, -Infinity, Infinity) + rand() * 0.2;
    if (v > bestV) {
      bestV = v;
      best = m;
    }
  }
  return best;
}
