export const CATS = [
  "ones",
  "twos",
  "threes",
  "fours",
  "fives",
  "sixes",
  "threeKind",
  "fourKind",
  "fullHouse",
  "smallStraight",
  "largeStraight",
  "dicezee",
  "chance",
] as const;

export type Cat = (typeof CATS)[number];
export type Dice = [number, number, number, number, number];

export const UPPER: Cat[] = ["ones", "twos", "threes", "fours", "fives", "sixes"];
export const LOWER: Cat[] = [
  "threeKind",
  "fourKind",
  "fullHouse",
  "smallStraight",
  "largeStraight",
  "dicezee",
  "chance",
];

export const CAT_LABEL: Record<Cat, string> = {
  ones: "Aces",
  twos: "Twos",
  threes: "Threes",
  fours: "Fours",
  fives: "Fives",
  sixes: "Sixes",
  threeKind: "3 alike",
  fourKind: "4 alike",
  fullHouse: "Full house",
  smallStraight: "Small run",
  largeStraight: "Large run",
  dicezee: "Dicezee",
  chance: "Chance",
};

export const UPPER_BONUS = 35;
export const UPPER_BONUS_AT = 63;
export const DICEZEE_SCORE = 50;
export const DICEZEE_BONUS = 100;

export type Card = {
  scores: Record<Cat, number | null>;
  bonuses: number;
};

export function emptyCard(): Card {
  return {
    scores: Object.fromEntries(CATS.map((c) => [c, null])) as Record<Cat, number | null>,
    bonuses: 0,
  };
}

export function rollDie(rand = Math.random) {
  return 1 + Math.floor(rand() * 6);
}

export function rollDice(held: boolean[], current: Dice, rand = Math.random): Dice {
  return current.map((v, i) => (held[i] ? v : rollDie(rand))) as Dice;
}

export function counts(dice: number[]) {
  const c = [0, 0, 0, 0, 0, 0, 0];
  for (const d of dice) c[d] += 1;
  return c;
}

export function sum(dice: number[]) {
  return dice.reduce((a, b) => a + b, 0);
}

function hasRun(vals: number[], len: number) {
  const set = new Set(vals);
  for (let start = 1; start <= 7 - len; start++) {
    let ok = true;
    for (let n = 0; n < len; n++) if (!set.has(start + n)) ok = false;
    if (ok) return true;
  }
  return false;
}

function faceOf(cat: Cat) {
  const i = UPPER.indexOf(cat);
  return i >= 0 ? i + 1 : 0;
}

export function isDicezee(dice: number[]) {
  return counts(dice).some((n, i) => i > 0 && n === 5);
}

export function scoreCat(dice: number[], cat: Cat, joker: boolean): number {
  const c = counts(dice);
  const total = sum(dice);
  const face = faceOf(cat);
  if (face) return face * c[face]!;
  if (cat === "threeKind") return c.some((n, i) => i > 0 && n >= 3) || joker ? total : 0;
  if (cat === "fourKind") return c.some((n, i) => i > 0 && n >= 4) || joker ? total : 0;
  if (cat === "fullHouse") {
    const has3 = c.some((n, i) => i > 0 && n === 3);
    const has2 = c.some((n, i) => i > 0 && n === 2);
    return has3 && has2 || joker ? 25 : 0;
  }
  if (cat === "smallStraight") return hasRun(dice, 4) || joker ? 30 : 0;
  if (cat === "largeStraight") return hasRun(dice, 5) || joker ? 40 : 0;
  if (cat === "dicezee") return isDicezee(dice) ? DICEZEE_SCORE : 0;
  return total;
}

export function upperSubtotal(card: Card) {
  return UPPER.reduce((a, c) => a + (card.scores[c] ?? 0), 0);
}

export function upperBonus(card: Card) {
  return upperSubtotal(card) >= UPPER_BONUS_AT ? UPPER_BONUS : 0;
}

export function lowerTotal(card: Card) {
  return LOWER.reduce((a, c) => a + (card.scores[c] ?? 0), 0) + card.bonuses;
}

export function grandTotal(card: Card) {
  return upperSubtotal(card) + upperBonus(card) + lowerTotal(card);
}

export function openCats(card: Card): Cat[] {
  return CATS.filter((c) => card.scores[c] == null);
}

export function jokerActive(dice: number[], card: Card) {
  return isDicezee(dice) && card.scores.dicezee === DICEZEE_SCORE;
}

export function forcedCat(dice: number[], card: Card): Cat | null {
  if (!jokerActive(dice, card)) return null;
  const face = dice[0]!;
  const upper = UPPER[face - 1]!;
  if (card.scores[upper] == null) return upper;
  return null;
}

export function scoreOptions(dice: number[], card: Card): { cat: Cat; score: number }[] {
  const open = openCats(card);
  const joker = jokerActive(dice, card);
  const forced = forcedCat(dice, card);
  const list = forced ? [forced] : open;
  return list.map((cat) => ({
    cat,
    score: scoreCat(dice, cat, Boolean(joker && cat !== "dicezee")),
  }));
}

export function applyScore(card: Card, dice: number[], cat: Cat): Card {
  const joker = jokerActive(dice, card);
  const scores = { ...card.scores, [cat]: scoreCat(dice, cat, Boolean(joker && cat !== "dicezee")) };
  const bonuses = card.bonuses + (joker ? DICEZEE_BONUS : 0);
  return { scores, bonuses };
}

export function holdsFor(dice: Dice, _rollsLeft: number, card: Card): boolean[] {
  const c = counts(dice);
  const holdFace = (n: number) => dice.map((d) => d === n);
  if (isDicezee(dice)) return [true, true, true, true, true];
  const four = c.findIndex((n, i) => i > 0 && n >= 4);
  if (four > 0) return holdFace(four);
  const three = c.findIndex((n, i) => i > 0 && n === 3);
  const two = c.findIndex((n, i) => i > 0 && n === 2);
  if (three > 0 && two > 0) return [true, true, true, true, true];
  if (hasRun(dice, 5)) return [true, true, true, true, true];
  if (hasRun(dice, 4)) {
    const set = new Set(dice);
    let run: number[] = [];
    for (let start = 1; start <= 3; start++) {
      const r = [start, start + 1, start + 2, start + 3];
      if (r.every((n) => set.has(n))) run = r;
    }
    const used = new Set<number>();
    return dice.map((d) => {
      if (run.includes(d) && !used.has(d)) {
        used.add(d);
        return true;
      }
      return false;
    });
  }
  if (three > 0) return holdFace(three);
  const pairs = [1, 2, 3, 4, 5, 6].filter((f) => c[f] === 2);
  if (pairs.length >= 2) return dice.map((d) => pairs.includes(d));
  if (pairs.length === 1) return holdFace(pairs[0]!);
  const openUpper = UPPER.filter((cat) => card.scores[cat] == null).map(faceOf);
  const best = [6, 5, 4, 3, 2, 1].find((f) => c[f]! >= 1 && (openUpper.includes(f) || c[f]! >= 2));
  if (best) return holdFace(best);
  return dice.map(() => false);
}

export function pickCat(dice: Dice, card: Card): Cat {
  const opts = scoreOptions(dice, card);
  const upperNow = upperSubtotal(card);
  const ranked = [...opts].sort((a, b) => {
    const aUpper = UPPER.includes(a.cat) && upperNow < UPPER_BONUS_AT ? a.score * 1.15 : a.score;
    const bUpper = UPPER.includes(b.cat) && upperNow < UPPER_BONUS_AT ? b.score * 1.15 : b.score;
    if (bUpper !== aUpper) return bUpper - aUpper;
    if (a.cat === "dicezee") return -1;
    if (b.cat === "dicezee") return 1;
    return 0;
  });
  return ranked[0]?.cat ?? "chance";
}

export function gameOver(a: Card, b: Card) {
  return openCats(a).length === 0 && openCats(b).length === 0;
}
