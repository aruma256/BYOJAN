import { useState } from "react";
import { canRiichiWith, legalDiscards, tsumoYaku, type Choice, type Player } from "../game/round";
import { SEAT_NAMES } from "../labels";
import { Tile } from "./Tile";

type ChooseProps = { player: Player; onChoose: (choice: Choice) => void };

export function ChooseControls({ player, onChoose }: ChooseProps) {
  const [riichiArmed, setRiichiArmed] = useState(false);
  const legalIds = new Set(legalDiscards(player).map((t) => t.id));
  const riichiIds = new Set(player.riichi ? [] : [...player.hand, player.drawn!].filter((t) => canRiichiWith(player, t.id)).map((t) => t.id));
  const canTsumo = tsumoYaku(player) !== null;
  const canDiscard = (id: number) => legalIds.has(id) && (!riichiArmed || riichiIds.has(id));
  const discard = (id: number) => onChoose({ type: "discard", tileId: id, riichi: riichiArmed });

  return (
    <>
      <HandTiles player={player} isEnabled={canDiscard} onTileClick={player.riichi ? undefined : discard} />
      <div className="actions">
        {canTsumo && (
          <button type="button" className="call tsumo" onClick={() => onChoose({ type: "tsumo" })}>
            ツモ
          </button>
        )}
        {!player.riichi && riichiIds.size > 0 && (
          <button
            type="button"
            className={`call riichi ${riichiArmed ? "armed" : ""}`}
            onClick={() => setRiichiArmed((v) => !v)}
            aria-pressed={riichiArmed}
          >
            リーチ<small>あがり+1点・手は固定</small>
          </button>
        )}
        {!canTsumo && !player.riichi && <p className="hint">{riichiArmed ? "リーチして捨てる牌を選ぶ" : "捨てる牌をタップ"}</p>}
      </div>
    </>
  );
}

type RonProps = { player: Player; targets: number[]; onRon: (target: number | null) => void };

export function RonControls({ player, targets, onRon }: RonProps) {
  return (
    <>
      <HandTiles player={player} />
      <div className="actions">
        {targets.map((seat) => (
          <button key={seat} type="button" className="call ron" onClick={() => onRon(seat)}>
            ロン<small>{SEAT_NAMES[seat]}の牌で</small>
          </button>
        ))}
        {targets.length > 0 && (
          <button type="button" className="call pass" onClick={() => onRon(null)}>
            見送る
          </button>
        )}
      </div>
    </>
  );
}

type HandTilesProps = { player: Player; isEnabled?: (id: number) => boolean; onTileClick?: (id: number) => void };

export function HandTiles({ player, isEnabled, onTileClick }: HandTilesProps) {
  const render = (t: { id: number; kind: Player["hand"][number]["kind"] }) => (
    <Tile
      key={t.id}
      kind={t.kind}
      size="l"
      onClick={onTileClick && (() => onTileClick(t.id))}
      disabled={isEnabled ? !isEnabled(t.id) : undefined}
    />
  );
  return (
    <div className="my-tiles">
      {player.hand.map(render)}
      {player.drawn && <span className="drawn">{render(player.drawn)}</span>}
    </div>
  );
}
