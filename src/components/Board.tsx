import { heldTiles, type Round } from "../game/round";
import { SEAT_NAMES } from "../labels";
import { Tile } from "./Tile";

const SEAT_ANGLES = [0, 120, 240];

type Props = { round: Round; ronnable: number[]; revealHands: boolean };

export function Board({ round, ronnable, revealHands }: Props) {
  return (
    <div className="board">
      {SEAT_ANGLES.map((angle) => (
        <div key={angle} className="divider" style={{ transform: `rotate(${angle}deg) translate(var(--divider-x), var(--divider-y))` }} />
      ))}
      {round.players.map((player, seat) => (
        <div key={seat} className="seat" style={{ transform: `rotate(${SEAT_ANGLES[seat]}deg) translate(-50%, var(--river-gap))` }}>
          <div className="river">
            {player.river.map((t, i) => {
              const isLatest = i === player.river.length - 1 && round.revealedDiscards !== null;
              return <Tile key={t.id} kind={t.kind} size="s" fresh={isLatest} glow={isLatest && ronnable.includes(seat)} />;
            })}
          </div>
          {seat !== 0 && (
            <div className="opponent">
              <div className="tiles">
                {heldTiles(player).map((t) => (
                  <Tile key={t.id} kind={revealHands ? t.kind : undefined} size="s" />
                ))}
              </div>
              <div className="name">
                {SEAT_NAMES[seat]}
                {player.riichi && <span className="riichi-badge">リーチ</span>}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
