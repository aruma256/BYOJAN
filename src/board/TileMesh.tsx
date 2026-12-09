import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { AdditiveBlending, Euler, Quaternion, Vector3, type Group, type MeshBasicMaterial } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Kind } from "../game/tiles";
import { TILE, type Pose } from "./layout";
import { tileMaterials } from "./materials";

const geometry = new RoundedBoxGeometry(TILE.width, TILE.height, TILE.depth, 3, 0.08);
const glowGeometry = new RoundedBoxGeometry(TILE.width + 0.18, TILE.height + 0.18, TILE.depth + 0.1, 3, 0.12);
const MOVE_SECONDS = 0.35;
const ARC_HEIGHT = 0.9;

type Props = { kind?: Kind; pose: Pose; enterFrom?: Pose; delay: number; glow?: boolean };

type Motion = { fromPosition: Vector3; fromQuaternion: Quaternion; startsAt: number };

const quaternionOf = (pose: Pose) => new Quaternion().setFromEuler(new Euler(pose.tilt, 0, 0));
const positionOf = (pose: Pose) => new Vector3(pose.x, pose.y, pose.z);
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

export function TileMesh({ kind, pose, enterFrom, delay, glow }: Props) {
  const group = useRef<Group>(null);
  const motion = useRef<Motion | null>(null);
  const clock = useThree((state) => state.clock);

  useLayoutEffect(() => {
    const g = group.current!;
    const start = enterFrom ?? pose;
    g.position.copy(positionOf(start));
    g.quaternion.copy(quaternionOf(start));
  }, []);

  useLayoutEffect(() => {
    const g = group.current!;
    if (g.position.equals(positionOf(pose)) && g.quaternion.equals(quaternionOf(pose))) return;
    motion.current = { fromPosition: g.position.clone(), fromQuaternion: g.quaternion.clone(), startsAt: clock.elapsedTime + delay };
  }, [pose.x, pose.y, pose.z, pose.tilt]);

  useFrame(() => {
    const m = motion.current;
    if (!m) return;
    const t = Math.min(1, Math.max(0, (clock.elapsedTime - m.startsAt) / MOVE_SECONDS));
    const eased = easeOutCubic(t);
    const g = group.current!;
    g.position.lerpVectors(m.fromPosition, positionOf(pose), eased);
    g.position.y += Math.sin(Math.PI * t) * ARC_HEIGHT;
    g.quaternion.slerpQuaternions(m.fromQuaternion, quaternionOf(pose), eased);
    if (t === 1) motion.current = null;
  });

  return (
    <group ref={group}>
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
