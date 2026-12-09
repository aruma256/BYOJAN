import type { CpuLevel } from "../game/cpu";
import type { Kind } from "../game/tiles";
import { YAKU_NAMES } from "../labels";
import { Tile } from "./Tile";

const EXAMPLES: { name: string; points: number; tiles: Kind[] }[] = [
  { name: YAKU_NAMES.straight, points: 1, tiles: ["3", "4", "5", "9", "9"] },
  { name: `${YAKU_NAMES.fullHouse}（同じ3枚＋1ペア）`, points: 2, tiles: ["7", "7", "7", "中", "中"] },
  { name: YAKU_NAMES.kokushi, points: 4, tiles: ["1", "9", "白", "發", "中"] },
];

type Props = { onStart: (level: CpuLevel) => void; onClose?: () => void };

export function RulesModal({ onStart, onClose }: Props) {
  return (
    <div className="overlay">
      <div className="modal rules">
        {onClose && (
          <button type="button" className="close" onClick={onClose} aria-label="閉じる">
            ×
          </button>
        )}
        <h1>
          秒雀<small>BYOJAN</small>
        </h1>
        <p className="lead">5枚そろえて あがり！</p>
        <ul className="examples">
          {EXAMPLES.map((e) => (
            <li key={e.name}>
              <div className="example-head">
                <span>{e.name}</span>
                <strong>{e.points}点</strong>
              </div>
              <div className="tiles">
                {e.tiles.map((kind, i) => (
                  <Tile key={i} kind={kind} size="m" />
                ))}
              </div>
            </li>
          ))}
        </ul>
        <div className="start-buttons">
          <button type="button" className="primary" onClick={() => onStart("weak")}>
            CPU 弱 で遊ぶ
          </button>
          <button type="button" className="primary strong" onClick={() => onStart("strong")}>
            CPU 強 で遊ぶ
          </button>
        </div>
      </div>
    </div>
  );
}
