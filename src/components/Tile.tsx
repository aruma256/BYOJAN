import type { Kind } from "../game/tiles";
import { tileLabel } from "../labels";

const KIND_CLASS: Partial<Record<Kind, string>> = { 白: "haku", 發: "hatsu", 中: "chun" };

type Props = {
  kind?: Kind;
  size?: "s" | "m" | "l";
  onClick?: () => void;
  disabled?: boolean;
  fresh?: boolean;
  glow?: boolean;
};

export function Tile({ kind, size = "m", onClick, disabled, fresh, glow }: Props) {
  const classes = ["tile", `tile-${size}`, kind ? KIND_CLASS[kind] ?? "" : "back"];
  if (fresh) classes.push("fresh");
  if (glow) classes.push("glow");
  if (onClick) {
    return (
      <button type="button" className={classes.join(" ")} onClick={onClick} disabled={disabled}>
        {kind && tileLabel(kind)}
      </button>
    );
  }
  return <span className={classes.join(" ")}>{kind && tileLabel(kind)}</span>;
}
