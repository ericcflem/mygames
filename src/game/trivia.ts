import { TRIVIA_BANK, type TriviaItem } from "./trivia-bank";

export const TRIVIA_CATS = [
  "general_knowledge",
  "science",
  "history",
  "geography",
  "film_and_tv",
  "music",
  "food_and_drink",
  "arts_and_literature",
  "sport_and_leisure",
  "society_and_culture",
] as const;

export type TriviaCat = (typeof TRIVIA_CATS)[number];

export const TRIVIA_ROUND = 10;

export type TriviaMode = "ten" | "run" | "open";

export function asTriviaMode(value: unknown, fallback: TriviaMode): TriviaMode {
  return value === "ten" || value === "run" || value === "open" ? value : fallback;
}

export type TriviaQ = {
  id: string;
  q: string;
  cat: string;
  choices: [string, string, string, string];
  answer: number;
};

const CAT_LABEL: Record<string, string> = {
  arts_and_literature: "Arts",
  film_and_tv: "Film & TV",
  food_and_drink: "Food & drink",
  general_knowledge: "General",
  geography: "Geography",
  history: "History",
  music: "Music",
  science: "Science",
  society_and_culture: "Society",
  sport_and_leisure: "Sport",
};

export function catLabel(cat: string) {
  return CAT_LABEL[cat] ?? cat.replaceAll("_", " ");
}

export type CatStat = { asked: number; correct: number };

export function tallyAnswer(cats: Record<string, CatStat>, cat: string, ok: boolean): Record<string, CatStat> {
  const prev = cats[cat] ?? { asked: 0, correct: 0 };
  return {
    ...cats,
    [cat]: { asked: prev.asked + 1, correct: prev.correct + (ok ? 1 : 0) },
  };
}

export function catPct(stat: CatStat | undefined) {
  if (!stat || stat.asked <= 0) return null;
  return Math.round((100 * stat.correct) / stat.asked);
}

export function shuffle<T>(items: T[], rand = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function poolFor(cat?: string | null): TriviaItem[] {
  if (!cat) return TRIVIA_BANK;
  return TRIVIA_BANK.filter((item) => item.cat === cat);
}

function pickEven(source: TriviaItem[], n: number, rand: () => number): TriviaItem[] {
  const buckets = new Map<string, TriviaItem[]>();
  for (const item of source) {
    const list = buckets.get(item.cat);
    if (list) list.push(item);
    else buckets.set(item.cat, [item]);
  }
  const queues = shuffle([...buckets.values()], rand).map((list) => shuffle(list, rand));
  const picked: TriviaItem[] = [];
  let i = 0;
  while (picked.length < n && queues.length) {
    const queue = queues[i]!;
    const item = queue.pop();
    if (!item) {
      queues.splice(i, 1);
      if (i >= queues.length) i = 0;
      continue;
    }
    picked.push(item);
    i = queues.length ? (i + 1) % queues.length : 0;
  }
  return picked;
}

export function dealRound(n = TRIVIA_ROUND, rand = Math.random, cat?: string | null): TriviaQ[] {
  const source = poolFor(cat);
  const take = Math.min(n, source.length);
  const pool = cat ? shuffle(source, rand).slice(0, take) : pickEven(source, take, rand);
  return pool.map((item) => toQuestion(item, rand));
}

export function dealRun(rand = Math.random, cat?: string | null): TriviaQ[] {
  return dealRound(poolFor(cat).length, rand, cat);
}

export function toQuestion(item: TriviaItem, rand = Math.random): TriviaQ {
  const mixed = shuffle([item.a, ...item.w], rand);
  return {
    id: item.id,
    q: item.q,
    cat: item.cat,
    choices: mixed as [string, string, string, string],
    answer: mixed.indexOf(item.a),
  };
}
