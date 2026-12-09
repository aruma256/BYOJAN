import { Canvas, useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { Vector3, type PerspectiveCamera } from "three";
import { heldTiles, type Player, type Round } from "../game/round";
import { SEAT_NAMES } from "../labels";
import { DIVIDER_INRADIUS, HAND_DISTANCE, SEAT_ROTATIONS, handSlotX, riverSlot } from "./layout";
import { TileMesh } from "./TileMesh";

const DIVIDER_LENGTH = 40;
const CAMERA_DIRECTION = new Vector3(0, 10, 8).normalize();
const LOOK_AT = new Vector3(0, 0, -0.5);
const FRAME_HALF_WIDTH = 5.8;
const FRAME_HALF_HEIGHT = 4.6;

type Props = { round: Round; ronnable: number[]; revealHands: boolean };

export function Board3D({ round, ronnable, revealHands }: Props) {
  return (
    <div className="board">
      {round.players.map((player, seat) =>
        seat === 0 ? null : (
          <div key={seat} className={`name opponent-name seat-${seat}`}>
            {SEAT_NAMES[seat]}
            {player.riichi && <span className="riichi-badge">リーチ</span>}
          </div>
        ),
      )}
      <Canvas shadows dpr={[1, 2]} camera={{ fov: 32 }}>
        <CameraRig />
        <ambientLight intensity={1.1} />
        <directionalLight
          position={[3, 12, 7]}
          intensity={2.2}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <shadowMaterial opacity={0.3} />
        </mesh>
        {SEAT_ROTATIONS.map((rotation) => (
          <group key={rotation} rotation={[0, rotation, 0]}>
            <Divider />
          </group>
        ))}
        {round.players.map((player, seat) => (
          <group key={seat} rotation={[0, SEAT_ROTATIONS[seat], 0]}>
            <River player={player} latestRevealed={round.revealedDiscards !== null} glow={ronnable.includes(seat)} />
            {seat !== 0 && (
              <OpponentHand player={player} reveal={revealHands} />
            )}
          </group>
        ))}
      </Canvas>
    </div>
  );
}

function CameraRig() {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const size = useThree((state) => state.size);
  useLayoutEffect(() => {
    const verticalHalf = (camera.fov * Math.PI) / 360;
    const horizontalHalf = Math.atan(Math.tan(verticalHalf) * (size.width / size.height));
    const distance = Math.max(FRAME_HALF_WIDTH / Math.tan(horizontalHalf), FRAME_HALF_HEIGHT / Math.tan(verticalHalf));
    camera.position.copy(LOOK_AT).addScaledVector(CAMERA_DIRECTION, distance);
    camera.lookAt(LOOK_AT);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function Divider() {
  const startX = -Math.sqrt(3) * DIVIDER_INRADIUS;
  return (
    <mesh position={[startX + DIVIDER_LENGTH / 2, 0.005, DIVIDER_INRADIUS]}>
      <boxGeometry args={[DIVIDER_LENGTH, 0.01, 0.05]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
    </mesh>
  );
}

function River({ player, latestRevealed, glow }: { player: Player; latestRevealed: boolean; glow: boolean }) {
  return player.river.map((tile, i) => {
    const { x, z } = riverSlot(i);
    const isLatest = latestRevealed && i === player.river.length - 1;
    return <TileMesh key={tile.id} kind={tile.kind} pose="faceUp" x={x} z={z} glow={isLatest && glow} />;
  });
}

function OpponentHand({ player, reveal }: { player: Player; reveal: boolean }) {
  const tiles = heldTiles(player);
  return tiles.map((tile, i) => (
    <TileMesh
      key={tile.id}
      kind={reveal ? tile.kind : undefined}
      pose={reveal ? "faceUp" : "standing"}
      x={handSlotX(i, tiles.length)}
      z={HAND_DISTANCE}
    />
  ));
}
