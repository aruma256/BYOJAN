export const TILE = { width: 1, height: 1.36, depth: 0.76 };
export const TILE_GAP = 0.06;
export const RIVER_COLUMNS = 3;
export const RIVER_ROWS_RESERVED = 2;
export const DIVIDER_INRADIUS = 1;
export const RIVER_START = 1.2;
export const HAND_DISTANCE = RIVER_START + RIVER_ROWS_RESERVED * (TILE.height + TILE_GAP) + 0.6;

export const SEAT_ROTATIONS = [0, 120, 240].map((clockwiseDegrees) => (-clockwiseDegrees * Math.PI) / 180);

export function riverSlot(index: number): { x: number; z: number } {
  const column = index % RIVER_COLUMNS;
  const row = Math.floor(index / RIVER_COLUMNS);
  return {
    x: (column - (RIVER_COLUMNS - 1) / 2) * (TILE.width + TILE_GAP),
    z: RIVER_START + TILE.height / 2 + row * (TILE.height + TILE_GAP),
  };
}

export function handSlotX(index: number, count: number): number {
  return (index - (count - 1) / 2) * (TILE.width + TILE_GAP);
}
