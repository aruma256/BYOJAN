import { findYaku, YAKU_POINTS, waitingKinds, type Yaku } from "./hand";
import { COPIES_PER_KIND, KINDS, createWall, sortTiles, type Kind, type Random, type Tile } from "./tiles";

export const PLAYER_COUNT = 3;
export const HAND_SIZE = 4;
export const RIICHI_BONUS = 1;
export const MAX_DISCARDS = Math.floor((KINDS.length * COPIES_PER_KIND - PLAYER_COUNT * (HAND_SIZE + 1)) / PLAYER_COUNT);

export type Player = {
  hand: Tile[];
  drawn: Tile | null;
  river: Tile[];
  riichi: boolean;
};

export type Choice = { type: "tsumo" } | { type: "discard"; tileId: number; riichi: boolean };

export type Win = {
  seat: number;
  discarder: number | null;
  tiles: Tile[];
  yaku: Yaku;
  riichi: boolean;
  points: number;
};

export type Result = { wins: Win[]; deltas: number[] };

export type Round = {
  players: Player[];
  wall: Tile[];
  revealedDiscards: Tile[] | null;
  result: Result | null;
};

export type Phase = "choose" | "ron" | "over";

export function phaseOf(round: Round): Phase {
  if (round.result) return "over";
  return round.revealedDiscards ? "ron" : "choose";
}

export function heldTiles(player: Player): Tile[] {
  return player.drawn ? [...player.hand, player.drawn] : player.hand;
}

function drawAll(round: Round): Round {
  if (round.wall.length < PLAYER_COUNT) {
    return { ...round, revealedDiscards: null, result: { wins: [], deltas: Array(PLAYER_COUNT).fill(0) } };
  }
  const drawn = round.wall.slice(0, PLAYER_COUNT);
  return {
    ...round,
    wall: round.wall.slice(PLAYER_COUNT),
    revealedDiscards: null,
    players: round.players.map((p, seat) => ({ ...p, drawn: drawn[seat] })),
  };
}

function canRiichiOrWin(kinds: Kind[]): boolean {
  return kinds.some((_, i) => waitingKinds(kinds.filter((_, j) => j !== i)).length > 0);
}

function startingSlots(seat: number): number[] {
  const handSlots = Array.from({ length: HAND_SIZE }, (_, i) => seat * HAND_SIZE + i);
  return [...handSlots, PLAYER_COUNT * HAND_SIZE + seat];
}

function wallWithoutEarlyChances(random: Random): Tile[] {
  const wall = createWall(random);
  const firstUndealt = PLAYER_COUNT * (HAND_SIZE + 1);
  for (;;) {
    const lucky = Array.from({ length: PLAYER_COUNT }, (_, seat) => seat).find((seat) =>
      canRiichiOrWin(startingSlots(seat).map((i) => wall[i].kind)),
    );
    if (lucky === undefined) return wall;
    const slots = startingSlots(lucky);
    const dealt = slots[Math.floor(random() * slots.length)];
    const undealt = firstUndealt + Math.floor(random() * (wall.length - firstUndealt));
    [wall[dealt], wall[undealt]] = [wall[undealt], wall[dealt]];
  }
}

export function startRound(random: Random): Round {
  const wall = wallWithoutEarlyChances(random);
  const players = Array.from({ length: PLAYER_COUNT }, (_, seat) => ({
    hand: sortTiles(wall.slice(seat * HAND_SIZE, (seat + 1) * HAND_SIZE)),
    drawn: null,
    river: [],
    riichi: false,
  }));
  return drawAll({ players, wall: wall.slice(PLAYER_COUNT * HAND_SIZE), revealedDiscards: null, result: null });
}

export function tsumoYaku(player: Player): Yaku | null {
  return findYaku(heldTiles(player).map((t) => t.kind));
}

export function legalDiscards(player: Player): Tile[] {
  return player.riichi && player.drawn ? [player.drawn] : heldTiles(player);
}

function handAfterDiscard(player: Player, tileId: number): Tile[] {
  return sortTiles(heldTiles(player).filter((t) => t.id !== tileId));
}

export function canRiichiWith(player: Player, tileId: number): boolean {
  if (player.riichi) return false;
  return waitingKinds(handAfterDiscard(player, tileId).map((t) => t.kind)).length > 0;
}

function makeWin(player: Player, seat: number, discarder: number | null, tiles: Tile[], yaku: Yaku): Win {
  const points = YAKU_POINTS[yaku] + (player.riichi ? RIICHI_BONUS : 0);
  return { seat, discarder, tiles: sortTiles(tiles), yaku, riichi: player.riichi, points };
}

function settle(wins: Win[]): Result {
  const deltas: number[] = Array(PLAYER_COUNT).fill(0);
  for (const win of wins) {
    const payers =
      win.discarder === null
        ? Array.from({ length: PLAYER_COUNT }, (_, s) => s).filter((s) => s !== win.seat)
        : [win.discarder];
    for (const payer of payers) {
      deltas[payer] -= win.points;
      deltas[win.seat] += win.points;
    }
  }
  return { wins, deltas };
}

export function applyChoices(round: Round, choices: Choice[]): Round {
  const tsumoWins = round.players.flatMap((player, seat) => {
    const yaku = tsumoYaku(player);
    return choices[seat].type === "tsumo" && yaku ? [makeWin(player, seat, null, heldTiles(player), yaku)] : [];
  });
  if (tsumoWins.length > 0) return { ...round, result: settle(tsumoWins) };

  const discards: Tile[] = [];
  const players = round.players.map((player, seat) => {
    const choice = choices[seat];
    const legal = legalDiscards(player);
    const tileId = choice.type === "discard" && legal.some((t) => t.id === choice.tileId) ? choice.tileId : legal[0].id;
    const tile = heldTiles(player).find((t) => t.id === tileId)!;
    discards.push(tile);
    const riichi = player.riichi || (choice.type === "discard" && choice.riichi && canRiichiWith(player, tileId));
    return { hand: handAfterDiscard(player, tileId), drawn: null, river: [...player.river, tile], riichi };
  });
  return { ...round, players, revealedDiscards: discards };
}

export function ronYaku(round: Round, seat: number, discarder: number): Yaku | null {
  const discard = round.revealedDiscards?.[discarder];
  if (!discard || seat === discarder) return null;
  return findYaku([...round.players[seat].hand, discard].map((t) => t.kind));
}

export function ronTargets(round: Round, seat: number): number[] {
  return round.players.map((_, discarder) => discarder).filter((d) => ronYaku(round, seat, d) !== null);
}

export function applyRons(round: Round, targets: (number | null)[]): Round {
  const wins = round.players.flatMap((player, seat) => {
    const discarder = targets[seat];
    if (discarder === null || discarder === undefined) return [];
    const yaku = ronYaku(round, seat, discarder);
    if (!yaku) return [];
    return [makeWin(player, seat, discarder, [...player.hand, round.revealedDiscards![discarder]], yaku)];
  });
  if (wins.length > 0) return { ...round, result: settle(wins) };
  return drawAll(round);
}
