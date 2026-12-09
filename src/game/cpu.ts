import { findYaku, YAKU_POINTS } from "./hand";
import { canRiichiWith, heldTiles, legalDiscards, ronTargets, ronYaku, tsumoYaku, type Choice, type Round } from "./round";
import { COPIES_PER_KIND, KINDS, type Kind, type Random } from "./tiles";

export type CpuLevel = "weak" | "strong";

const WEAK_RANDOM_DISCARD_RATE = 0.4;
const ONE_MORE_DRAW_DISCOUNT = 0.5;

type UnseenCounts = Map<Kind, number>;

function unseenCounts(round: Round, seat: number): UnseenCounts {
  const seen = [...heldTiles(round.players[seat]), ...round.players.flatMap((p) => p.river)];
  return new Map(KINDS.map((k) => [k, COPIES_PER_KIND - seen.filter((t) => t.kind === k).length]));
}

function expectedWinPoints(kinds: Kind[], unseen: UnseenCounts): number {
  const total = [...unseen.values()].reduce((a, b) => a + b, 0) || 1;
  return KINDS.reduce((sum, k) => {
    const yaku = findYaku([...kinds, k]);
    return yaku ? sum + (unseen.get(k)! / total) * YAKU_POINTS[yaku] : sum;
  }, 0);
}

function handValue(kinds: Kind[], unseen: UnseenCounts): number {
  const ready = expectedWinPoints(kinds, unseen);
  if (ready > 0) return ready;
  const total = [...unseen.values()].reduce((a, b) => a + b, 0) || 1;
  return KINDS.reduce((sum, k) => {
    const count = unseen.get(k)!;
    if (count === 0) return sum;
    const five = [...kinds, k];
    const best = Math.max(...five.map((_, i) => expectedWinPoints(five.filter((_, j) => j !== i), unseen)));
    return sum + (count / total) * best * ONE_MORE_DRAW_DISCOUNT;
  }, 0);
}

function pickBest<T>(items: T[], score: (item: T) => number, random: Random): T {
  const scored = items.map((item) => ({ item, score: score(item) }));
  const top = Math.max(...scored.map((s) => s.score));
  const candidates = scored.filter((s) => s.score === top);
  return candidates[Math.floor(random() * candidates.length)].item;
}

export function cpuChoice(round: Round, seat: number, level: CpuLevel, random: Random): Choice {
  const player = round.players[seat];
  if (tsumoYaku(player)) return { type: "tsumo" };
  const legal = legalDiscards(player);

  if (level === "weak" && random() < WEAK_RANDOM_DISCARD_RATE) {
    return { type: "discard", tileId: legal[Math.floor(random() * legal.length)].id, riichi: false };
  }

  const unseen = unseenCounts(round, seat);
  const valueAfterDiscard = (tileId: number) =>
    level === "weak"
      ? expectedWinPoints(heldTiles(player).filter((t) => t.id !== tileId).map((t) => t.kind), unseen)
      : handValue(heldTiles(player).filter((t) => t.id !== tileId).map((t) => t.kind), unseen);
  const discard = pickBest(legal, (t) => valueAfterDiscard(t.id), random);
  const riichi = level === "strong" && canRiichiWith(player, discard.id);
  return { type: "discard", tileId: discard.id, riichi };
}

export function cpuRon(round: Round, seat: number): number | null {
  const targets = ronTargets(round, seat);
  if (targets.length === 0) return null;
  return targets.reduce((best, d) => (YAKU_POINTS[ronYaku(round, seat, d)!] > YAKU_POINTS[ronYaku(round, seat, best)!] ? d : best));
}
