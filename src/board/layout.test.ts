import { expect, it } from "vitest";
import { HAND_SLOTS, TILE, handSlotX, riverSlot } from "./layout";

it("places the drawn tile after the hand with a wider gap", () => {
  const xs = Array.from({ length: HAND_SLOTS + 1 }, (_, i) => handSlotX(i));
  expect(xs).toEqual([...xs].sort((a, b) => a - b));
  expect(xs[HAND_SLOTS] - xs[HAND_SLOTS - 1]).toBeGreaterThan(xs[1] - xs[0]);
});

it("fills the river three tiles per row, moving away from the center", () => {
  const slots = Array.from({ length: 4 }, (_, i) => riverSlot(i));
  expect(slots.slice(0, 3).map((s) => s.z)).toEqual([slots[0].z, slots[0].z, slots[0].z]);
  expect(slots[3].x).toBe(slots[0].x);
  expect(slots[3].z).toBeGreaterThan(slots[0].z + TILE.height);
});
