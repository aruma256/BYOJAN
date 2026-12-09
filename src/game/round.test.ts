import { describe, expect, it } from "vitest";
import { waitingKinds } from "./hand";
import { applyChoices, applyRons, heldTiles, phaseOf, startRound, type Player, type Round } from "./round";
import type { Kind, Tile } from "./tiles";

let nextId = 1000;
const tiles = (s: string): Tile[] => ([...s] as Kind[]).map((kind) => ({ id: nextId++, kind }));

function player(hand: string, drawn: string | null, riichi = false): Player {
  return { hand: tiles(hand), drawn: drawn ? tiles(drawn)[0] : null, river: [], riichi };
}

function round(players: Player[], wall = tiles("123456")): Round {
  return { players, wall, revealedDiscards: null, result: null };
}

const discardDrawn = (r: Round, seat: number, riichi = false) => ({
  type: "discard" as const,
  tileId: r.players[seat].drawn!.id,
  riichi,
});

describe("startRound", () => {
  it("deals four tiles and draws one for everyone", () => {
    const r = startRound(Math.random);
    expect(r.players.map((p) => p.hand.length)).toEqual([4, 4, 4]);
    expect(r.players.every((p) => p.drawn)).toBe(true);
    expect(r.wall.length).toBe(48 - 15);
    expect(phaseOf(r)).toBe("choose");
  });

  it("never deals a hand that can win or riichi right away", () => {
    for (let i = 0; i < 300; i++) {
      for (const p of startRound(Math.random).players) {
        const kinds = heldTiles(p).map((t) => t.kind);
        expect(kinds.some((_, j) => waitingKinds(kinds.filter((_, k) => k !== j)).length > 0)).toBe(false);
      }
    }
  });
});

describe("tsumo", () => {
  it("is paid by both other players and allows simultaneous winners", () => {
    const r = round([player("1235", "5", true), player("白白白中", "中"), player("1478", "9")]);
    const next = applyChoices(r, [{ type: "tsumo" }, { type: "tsumo" }, discardDrawn(r, 2)]);
    expect(phaseOf(next)).toBe("over");
    expect(next.result!.wins.map((w) => [w.seat, w.points])).toEqual([
      [0, 2],
      [1, 2],
    ]);
    expect(next.result!.deltas).toEqual([2, 2, -4]);
  });

  it("is ignored when the hand is not complete", () => {
    const r = round([player("1478", "9"), player("1478", "9"), player("1478", "9")]);
    const next = applyChoices(r, [{ type: "tsumo" }, discardDrawn(r, 1), discardDrawn(r, 2)]);
    expect(phaseOf(next)).toBe("ron");
  });
});

describe("discard and ron", () => {
  it("pays the discarder", () => {
    const r = round([player("19白發", "1"), player("1478", "中"), player("2355", "4")]);
    const afterDiscard = applyChoices(r, [discardDrawn(r, 0), discardDrawn(r, 1), discardDrawn(r, 2)]);
    const next = applyRons(afterDiscard, [1, null, null]);
    expect(next.result!.wins[0]).toMatchObject({ seat: 0, discarder: 1, yaku: "kokushi", points: 4 });
    expect(next.result!.deltas).toEqual([4, -4, 0]);
  });

  it("forces discarding the drawn tile after riichi", () => {
    const r = round([player("2355", "9", true), player("1478", "9"), player("1478", "9")]);
    const next = applyChoices(r, [
      { type: "discard", tileId: r.players[0].hand[0].id, riichi: false },
      discardDrawn(r, 1),
      discardDrawn(r, 2),
    ]);
    expect(next.revealedDiscards![0].kind).toBe("9");
  });

  it("accepts riichi when the remaining hand can win", () => {
    const r = round([player("2355", "9"), player("1478", "9"), player("1478", "9")]);
    const next = applyChoices(r, [discardDrawn(r, 0, true), discardDrawn(r, 1), discardDrawn(r, 2)]);
    expect(next.players[0].riichi).toBe(true);
  });

  it("rejects riichi when the remaining hand cannot win", () => {
    const r = round([player("1478", "9"), player("1478", "9"), player("1478", "9")]);
    const next = applyChoices(r, [discardDrawn(r, 0, true), discardDrawn(r, 1), discardDrawn(r, 2)]);
    expect(next.players[0].riichi).toBe(false);
  });

  it("ends in a draw when the wall runs out", () => {
    const r = round([player("1478", "9"), player("1478", "9"), player("1478", "9")], []);
    const afterDiscard = applyChoices(r, [discardDrawn(r, 0), discardDrawn(r, 1), discardDrawn(r, 2)]);
    const next = applyRons(afterDiscard, [null, null, null]);
    expect(next.result).toEqual({ wins: [], deltas: [0, 0, 0] });
  });
});
