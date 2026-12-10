import { MAX_DISCARDS } from "../game/round";

export const TILE = { width: 1, height: 1.36, depth: 0.76 };
export const TILE_GAP = 0.06;
export const RIVER_COLUMNS = 6;
export const RIVER_ROWS = Math.ceil(MAX_DISCARDS / RIVER_COLUMNS);
const RIVER_LEFT = -1.5 * (TILE.width + TILE_GAP);
export const DIVIDER_INRADIUS = 1;
export const RIVER_START = 1.2;
export const HAND_DISTANCE = RIVER_START + RIVER_ROWS * (TILE.height + TILE_GAP) + 0.6;

export const SEAT_ROTATIONS = [0, 120, 240].map((clockwiseDegrees) => (-clockwiseDegrees * Math.PI) / 180);

export function riverSlot(index: number): { x: number; z: number } {
  const column = index % RIVER_COLUMNS;
  const row = Math.floor(index / RIVER_COLUMNS);
  return {
    x: RIVER_LEFT + TILE.width / 2 + column * (TILE.width + TILE_GAP),
    z: RIVER_START + TILE.height / 2 + row * (TILE.height + TILE_GAP),
  };
}

export const HAND_SLOTS = 4;
const DRAWN_TILE_EXTRA_GAP = 0.35;

export function handSlotX(index: number): number {
  const centered = (index - HAND_SLOTS / 2) * (TILE.width + TILE_GAP) - DRAWN_TILE_EXTRA_GAP / 2;
  return index === HAND_SLOTS ? centered + DRAWN_TILE_EXTRA_GAP : centered;
}

export type Pose = { x: number; y: number; z: number; tilt: number };

export function faceUpPose(x: number, z: number): Pose {
  return { x, y: TILE.depth / 2, z, tilt: -Math.PI / 2 };
}

export function standingPose(x: number, z: number): Pose {
  return { x, y: TILE.height / 2, z, tilt: 0 };
}
