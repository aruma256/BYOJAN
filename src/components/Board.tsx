import { heldTiles, type Round } from "../game/round";
import { SEAT_NAMES } from "../labels";
import { Tile } from "./Tile";

const RIVER_ANGLES = [0, 120, 240];

type Props = { round: Round; ronnable: number[]; revealHands: boolean };

export function Board({ round, ronnable, revealHands }: Props) {
  return (
    <div className="board">
      {round.players.map((player, seat) =>
        seat === 0 ? null : (
          <div key={seat} className={`opponent seat-${seat}`}>
            <div className="name">
              {SEAT_NAMES[seat]}
              {player.riichi && <span className="riichi-badge">リーチ</span>}
            </div>
            <div className="tiles">
              {heldTiles(player).map((t) => (
                <Tile key={t.id} kind={revealHands ? t.kind : undefined} size="s" />
              ))}
            </div>
          </div>
        ),
      )}
      <div className="wall-count">
        残り<strong>{round.wall.length / round.players.length}</strong>巡
      </div>
      {round.players.map((player, seat) => (
        <div key={seat} className="river" style={{ transform: `rotate(${RIVER_ANGLES[seat]}deg) translate(-50%, var(--river-gap))` }}>
          {player.river.map((t, i) => {
            const isLatest = i === player.river.length - 1 && round.revealedDiscards !== null;
            return <Tile key={t.id} kind={t.kind} size="s" fresh={isLatest} glow={isLatest && ronnable.includes(seat)} />;
          })}
        </div>
      ))}
    </div>
  );
}
