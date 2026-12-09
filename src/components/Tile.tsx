import type { Kind } from "../game/tiles";
import { tileLabel } from "../labels";

const KIND_CLASS: Partial<Record<Kind, string>> = { 白: "haku", 發: "hatsu", 中: "chun" };

type Props = {
  kind: Kind;
  size?: "m" | "l";
  onClick?: () => void;
  disabled?: boolean;
};

export function Tile({ kind, size = "m", onClick, disabled }: Props) {
  const classes = ["tile", `tile-${size}`, KIND_CLASS[kind] ?? ""];
  if (onClick) {
    return (
      <button type="button" className={classes.join(" ")} onClick={onClick} disabled={disabled}>
        {tileLabel(kind)}
      </button>
    );
  }
  return <span className={classes.join(" ")}>{tileLabel(kind)}</span>;
}
