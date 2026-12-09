import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace } from "three";
import type { Kind } from "../game/tiles";
import { tileLabel } from "../labels";
import { TILE } from "./layout";

const INK: Partial<Record<Kind, string>> = { 白: "#2f6fd6", 發: "#17864a", 中: "#c8202c" };
const DEFAULT_INK = "#1d1d1f";
const FACE_COLOR = "#fbf8ef";
const SIDE_COLOR = "#efe8d2";
const BACK_COLOR = "#e08a2e";
const TEXTURE_WIDTH = 256;
const GLYPH_THICKENING = 0.035;
const SERIF = '"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", serif';

function faceTexture(kind: Kind): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TEXTURE_WIDTH;
  canvas.height = Math.round((TEXTURE_WIDTH * TILE.height) / TILE.width);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = FACE_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = INK[kind] ?? DEFAULT_INK;
  ctx.font = `800 ${TEXTURE_WIDTH * 0.9}px ${SERIF}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const [x, y] = [canvas.width / 2, canvas.height / 2 + TEXTURE_WIDTH * 0.04];
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = TEXTURE_WIDTH * GLYPH_THICKENING;
  ctx.lineJoin = "round";
  ctx.strokeText(tileLabel(kind), x, y);
  ctx.fillText(tileLabel(kind), x, y);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const side = new MeshStandardMaterial({ color: SIDE_COLOR, roughness: 0.45 });
const back = new MeshStandardMaterial({ color: BACK_COLOR, roughness: 0.4 });
const faces = new Map<Kind, MeshStandardMaterial>();

function face(kind: Kind): MeshStandardMaterial {
  if (!faces.has(kind)) faces.set(kind, new MeshStandardMaterial({ map: faceTexture(kind), roughness: 0.35 }));
  return faces.get(kind)!;
}

export function tileMaterials(kind: Kind | undefined): MeshStandardMaterial[] {
  return [side, side, side, side, kind ? face(kind) : side, back];
}
