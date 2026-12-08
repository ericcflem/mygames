import data from "./trivia-bank.json";

export type TriviaItem = {
  id: string;
  q: string;
  a: string;
  w: [string, string, string];
  cat: string;
  diff: "easy" | "medium" | "hard";
};

export const TRIVIA_BANK = data as TriviaItem[];
