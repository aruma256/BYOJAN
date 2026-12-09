import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { AdditiveBlending, type MeshBasicMaterial } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Kind } from "../game/tiles";
import { TILE } from "./layout";
import { tileMaterials } from "./materials";

const geometry = new RoundedBoxGeometry(TILE.width, TILE.height, TILE.depth, 3, 0.08);
const glowGeometry = new RoundedBoxGeometry(TILE.width + 0.18, TILE.height + 0.18, TILE.depth + 0.1, 3, 0.12);

export type TilePose = "faceUp" | "standing";

type Props = { kind?: Kind; pose: TilePose; x: number; z: number; glow?: boolean };

export function TileMesh({ kind, pose, x, z, glow }: Props) {
  const lying = pose === "faceUp";
  return (
    <group position={[x, lying ? TILE.depth / 2 : TILE.height / 2, z]} rotation={[lying ? -Math.PI / 2 : 0, 0, 0]}>
      <mesh geometry={geometry} material={tileMaterials(kind)} castShadow receiveShadow />
      {glow && <Glow />}
    </group>
  );
}

function Glow() {
  const material = useRef<MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    material.current!.opacity = 0.35 + 0.3 * Math.sin(clock.elapsedTime * 7);
  });
  return (
    <mesh geometry={glowGeometry}>
      <meshBasicMaterial ref={material} color="#ffd54a" transparent blending={AdditiveBlending} depthWrite={false} />
    </mesh>
  );
}
