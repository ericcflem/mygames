declare const pack: {
  puzzles: {
    id: string;
    size: number;
    theme: string;
    difficulty: string;
    grid: (string | null)[][];
    across: { number: number; row: number; col: number; answer: string; length: number; clue: string }[];
    down: { number: number; row: number; col: number; answer: string; length: number; clue: string }[];
  }[];
};
export default pack;
