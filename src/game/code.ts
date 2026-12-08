export const CODE_LEN = 4;
export const CODE_COLORS = 6;
export const CODE_TRIES = 10;

export const CODE_NAMES = ["Orange", "Steel", "Cream", "Mauve", "Lilac", "Plum"] as const;

export type CodePeg = number;
export type Code = CodePeg[];

export type CodeMarks = { exact: number; near: number };

export function randomCode(rand = Math.random): Code {
  return Array.from({ length: CODE_LEN }, () => Math.floor(rand() * CODE_COLORS));
}

export function scoreGuess(guess: Code, secret: Code): CodeMarks {
  const exact = guess.reduce((n, g, i) => n + (g === secret[i] ? 1 : 0), 0);
  const secretLeft: number[] = [];
  const guessLeft: number[] = [];
  for (let i = 0; i < CODE_LEN; i++) {
    if (guess[i] === secret[i]) continue;
    secretLeft.push(secret[i]!);
    guessLeft.push(guess[i]!);
  }
  let near = 0;
  for (const g of guessLeft) {
    const j = secretLeft.indexOf(g);
    if (j < 0) continue;
    near += 1;
    secretLeft.splice(j, 1);
  }
  return { exact, near };
}

export function isWin(marks: CodeMarks) {
  return marks.exact === CODE_LEN;
}
