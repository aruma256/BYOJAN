import { useEffect, useState, type CSSProperties } from "react";
import { canRiichiWith, heldTiles, legalDiscards, tsumoYaku, type Choice, type Player } from "../game/round";
import { sortTiles, type Tile as TileModel } from "../game/tiles";
import { SEAT_NAMES } from "../labels";
import { Tile } from "./Tile";

const DRAW_ARRIVAL_MS = 350;

export type MyTurn =
  | { phase: "choose"; onChoose: (choice: Choice) => void }
  | { phase: "ron"; targets: number[]; onRon: (target: number | null) => void }
  | { phase: "idle" };

export function MyArea({ player, turn }: { player: Player; turn: MyTurn }) {
  const [riichiArmedFor, setRiichiArmedFor] = useState<number | null>(null);
  const drawnId = player.drawn?.id ?? null;
  const riichiArmed = turn.phase === "choose" && drawnId !== null && riichiArmedFor === drawnId;

  if (turn.phase === "choose") {
    const legalIds = new Set(legalDiscards(player).map((t) => t.id));
    const riichiIds = new Set(player.riichi ? [] : heldTiles(player).filter((t) => canRiichiWith(player, t.id)).map((t) => t.id));
    const canTsumo = tsumoYaku(player) !== null;
    return (
      <>
        <div className="actions">
          {canTsumo && (
            <button type="button" className="call tsumo" onClick={() => turn.onChoose({ type: "tsumo" })}>
              ツモ
            </button>
          )}
          {!player.riichi && riichiIds.size > 0 && (
            <button
              type="button"
              className={`call riichi ${riichiArmed ? "armed" : ""}`}
              onClick={() => setRiichiArmedFor(riichiArmed ? null : drawnId)}
              aria-pressed={riichiArmed}
            >
              リーチ<small>あがり+1点・手は固定</small>
            </button>
          )}
          {!canTsumo && !player.riichi && <p className="hint">{riichiArmed ? "リーチして捨てる牌を選ぶ" : "捨てる牌をタップ"}</p>}
        </div>
        <HandTiles
          player={player}
          isEnabled={(id) => legalIds.has(id) && (!riichiArmed || riichiIds.has(id))}
          onTileClick={player.riichi ? undefined : (id) => turn.onChoose({ type: "discard", tileId: id, riichi: riichiArmed })}
        />
      </>
    );
  }

  return (
    <>
      <div className="actions">
        {turn.phase === "ron" && turn.targets.length > 0 && (
          <>
            {turn.targets.map((seat) => (
              <button key={seat} type="button" className="call ron" onClick={() => turn.onRon(seat)}>
                ロン<small>{SEAT_NAMES[seat]}の牌で</small>
              </button>
            ))}
            <button type="button" className="call pass" onClick={() => turn.onRon(null)}>
              見送る
            </button>
          </>
        )}
      </div>
      <HandTiles player={player} />
    </>
  );
}

function useArrivedDrawnId(drawnId: number | null): number | null {
  const [arrivedId, setArrivedId] = useState<number | null>(null);
  useEffect(() => {
    if (drawnId === null) return;
    const timer = setTimeout(() => setArrivedId(drawnId), DRAW_ARRIVAL_MS);
    return () => clearTimeout(timer);
  }, [drawnId]);
  return arrivedId;
}

function displayOrder(player: Player, drawnArrived: boolean): TileModel[] {
  return player.drawn && !drawnArrived ? [...player.hand, player.drawn] : sortTiles(heldTiles(player));
}

type HandTilesProps = { player: Player; isEnabled?: (id: number) => boolean; onTileClick?: (id: number) => void };

function HandTiles({ player, isEnabled, onTileClick }: HandTilesProps) {
  const drawnId = player.drawn?.id ?? null;
  const arrivedId = useArrivedDrawnId(drawnId);
  const slotOf = new Map(displayOrder(player, drawnId === arrivedId).map((t, slot) => [t.id, slot]));
  const stableDomOrder = [...heldTiles(player)].sort((a, b) => a.id - b.id);
  return (
    <div className="my-tiles">
      {stableDomOrder.map((t) => (
        <span key={t.id} className="hand-slot" style={{ "--slot": slotOf.get(t.id) } as CSSProperties}>
          <Tile
            kind={t.kind}
            size="l"
            onClick={onTileClick && (() => onTileClick(t.id))}
            disabled={isEnabled ? !isEnabled(t.id) : undefined}
          />
        </span>
      ))}
    </div>
  );
}
