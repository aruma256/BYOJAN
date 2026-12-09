export const NUMBER_KINDS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
export const DRAGON_KINDS = ["白", "發", "中"] as const;
export const KINDS = [...NUMBER_KINDS, ...DRAGON_KINDS] as const;
export const COPIES_PER_KIND = 4;

export type NumberKind = (typeof NUMBER_KINDS)[number];
export type DragonKind = (typeof DRAGON_KINDS)[number];
export type Kind = NumberKind | DragonKind;
export type Tile = { id: number; kind: Kind };
export type Random = () => number;

export function isNumberKind(kind: Kind): kind is NumberKind {
  return (NUMBER_KINDS as readonly Kind[]).includes(kind);
}

export function kindOrder(kind: Kind): number {
  return KINDS.indexOf(kind);
}

export function sortTiles(tiles: readonly Tile[]): Tile[] {
  return [...tiles].sort((a, b) => kindOrder(a.kind) - kindOrder(b.kind) || a.id - b.id);
}

export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createWall(random: Random): Tile[] {
  const tiles = KINDS.flatMap((kind, kindIndex) =>
    Array.from({ length: COPIES_PER_KIND }, (_, copy) => ({ id: kindIndex * COPIES_PER_KIND + copy, kind })),
  );
  return shuffle(tiles, random);
}
