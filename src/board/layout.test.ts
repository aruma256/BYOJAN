import { expect, it } from "vitest";
import { MAX_DISCARDS } from "../game/round";
import { HAND_DISTANCE, HAND_SLOTS, RIVER_COLUMNS, TILE, handSlotX, riverSlot } from "./layout";

it("places the drawn tile after the hand with a wider gap", () => {
  const xs = Array.from({ length: HAND_SLOTS + 1 }, (_, i) => handSlotX(i));
  expect(xs).toEqual([...xs].sort((a, b) => a - b));
  expect(xs[HAND_SLOTS] - xs[HAND_SLOTS - 1]).toBeGreaterThan(xs[1] - xs[0]);
});

it("fills the river row by row, moving away from the center", () => {
  const slots = Array.from({ length: RIVER_COLUMNS + 1 }, (_, i) => riverSlot(i));
  expect(new Set(slots.slice(0, RIVER_COLUMNS).map((s) => s.z)).size).toBe(1);
  expect(slots[RIVER_COLUMNS].x).toBe(slots[0].x);
  expect(slots[RIVER_COLUMNS].z).toBeGreaterThan(slots[0].z + TILE.height);
});

it("keeps every discard in front of the hand", () => {
  const last = riverSlot(MAX_DISCARDS - 1);
  expect(last.z + TILE.height / 2).toBeLessThan(HAND_DISTANCE - TILE.depth / 2);
});
