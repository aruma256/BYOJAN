import type { Result } from "../game/round";
import { RIICHI_BONUS } from "../game/round";
import { SEAT_NAMES, YAKU_NAMES } from "../labels";
import { Tile } from "./Tile";

type Props = { result: Result; onRetry: () => void; onChangeLevel: () => void };

function formatDelta(delta: number): string {
  return delta > 0 ? `+${delta}` : `${delta}`;
}

export function ResultModal({ result, onRetry, onChangeLevel }: Props) {
  const ranking = result.deltas.map((delta, seat) => ({ seat, delta })).sort((a, b) => b.delta - a.delta);
  const myRank = ranking.findIndex((r) => r.delta === result.deltas[0]) + 1;
  const headline = result.wins.length === 0 ? "引き分け" : myRank === 1 && result.deltas[0] > 0 ? "勝ち！" : `${myRank}位`;

  return (
    <div className="overlay">
      <div className="modal result">
        <h2>{headline}</h2>
        {result.wins.length === 0 && <p>だれも あがれませんでした</p>}
        <ul className="wins">
          {result.wins.map((win) => (
            <li key={win.seat}>
              <div className="win-head">
                <span>
                  {SEAT_NAMES[win.seat]}　{win.discarder === null ? "ツモ" : `ロン（${SEAT_NAMES[win.discarder]}から）`}
                </span>
                <strong>{win.points}点</strong>
              </div>
              <div className="tiles">
                {win.tiles.map((t) => (
                  <Tile key={t.id} kind={t.kind} size="m" />
                ))}
              </div>
              <div className="win-yaku">
                {YAKU_NAMES[win.yaku]}
                {win.riichi && `　リーチ +${RIICHI_BONUS}`}
              </div>
            </li>
          ))}
        </ul>
        <table className="deltas">
          <tbody>
            {ranking.map(({ seat, delta }) => (
              <tr key={seat} className={seat === 0 ? "mine" : undefined}>
                <th>{SEAT_NAMES[seat]}</th>
                <td>{formatDelta(delta)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="start-buttons">
          <button type="button" className="primary" onClick={onRetry}>
            もう一度
          </button>
          <button type="button" onClick={onChangeLevel}>
            CPU を変える
          </button>
        </div>
      </div>
    </div>
  );
}
