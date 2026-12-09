import { describe, expect, it } from "vitest";
import { findYaku, waitingKinds } from "./hand";
import type { Kind } from "./tiles";

const k = (s: string) => [...s] as Kind[];

describe("findYaku", () => {
  it.each([
    ["12355", "straight"],
    ["78999", "straight"],
    ["78899", null],
    ["55567", "straight"],
    ["11122", "fullHouse"],
    ["白白白中中", "fullHouse"],
    ["33345", "straight"],
    ["19白發中", "kokushi"],
    ["123白發", null],
    ["白發中白發", null],
    ["1235", null],
  ])("%s → %s", (hand, expected) => {
    expect(findYaku(k(hand))).toBe(expected);
  });

  it("prefers full house when both readings exist", () => {
    expect(findYaku(k("22233"))).toBe("fullHouse");
  });
});

describe("waitingKinds", () => {
  it("lists every completing kind", () => {
    expect(waitingKinds(k("2355"))).toEqual(["1", "4"]);
    expect(waitingKinds(k("19白發"))).toEqual(["中"]);
    expect(waitingKinds(k("1478"))).toEqual([]);
  });
});
