import { DRAGON_KINDS, KINDS, isNumberKind, kindOrder, type Kind } from "./tiles";

export type Yaku = "straight" | "fullHouse" | "kokushi";

export const YAKU_POINTS: Record<Yaku, number> = { straight: 1, fullHouse: 2, kokushi: 4 };

export const KOKUSHI_KINDS: readonly Kind[] = ["1", "9", ...DRAGON_KINDS];

function isKokushi(kinds: readonly Kind[]): boolean {
  return kinds.length === KOKUSHI_KINDS.length && KOKUSHI_KINDS.every((k) => kinds.includes(k));
}

function isTriplet(kinds: readonly Kind[]): boolean {
  return kinds.every((k) => k === kinds[0]);
}

function isRun(kinds: readonly Kind[]): boolean {
  if (!kinds.every(isNumberKind)) return false;
  const values = kinds.map(Number).sort((a, b) => a - b);
  return values[1] === values[0] + 1 && values[2] === values[1] + 1;
}

function withoutPair(kinds: readonly Kind[], pair: Kind): Kind[] {
  const rest = [...kinds];
  rest.splice(rest.indexOf(pair), 1);
  rest.splice(rest.indexOf(pair), 1);
  return rest;
}

export function findYaku(kinds: readonly Kind[]): Yaku | null {
  if (kinds.length !== 5) return null;
  if (isKokushi(kinds)) return "kokushi";
  let best: Yaku | null = null;
  for (const pair of new Set(kinds)) {
    if (kinds.filter((k) => k === pair).length < 2) continue;
    const rest = withoutPair(kinds, pair);
    if (isTriplet(rest)) return "fullHouse";
    if (isRun(rest)) best = "straight";
  }
  return best;
}

export function waitingKinds(kinds: readonly Kind[]): Kind[] {
  return KINDS.filter((k) => findYaku([...kinds, k]) !== null);
}

export function sortKinds(kinds: readonly Kind[]): Kind[] {
  return [...kinds].sort((a, b) => kindOrder(a) - kindOrder(b));
}
