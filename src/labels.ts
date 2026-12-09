import type { CpuLevel } from "./game/cpu";
import type { Yaku } from "./game/hand";
import { isNumberKind, type Kind, type NumberKind } from "./game/tiles";

export const SEAT_NAMES = ["あなた", "CPU 1", "CPU 2"];

export const YAKU_NAMES: Record<Yaku, string> = {
  straight: "3連番＋1ペア",
  fullHouse: "フルハウス",
  kokushi: "国士無双",
};

export const LEVEL_NAMES: Record<CpuLevel, string> = { weak: "弱", strong: "強" };

const KANJI_NUMBERS: Record<NumberKind, string> = {
  1: "一",
  2: "二",
  3: "三",
  4: "四",
  5: "五",
  6: "六",
  7: "七",
  8: "八",
  9: "九",
};

export function tileLabel(kind: Kind): string {
  return isNumberKind(kind) ? KANJI_NUMBERS[kind] : kind;
}
