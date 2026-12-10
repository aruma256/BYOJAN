import { Canvas, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import { Vector3, type PerspectiveCamera } from "three";
import { PLAYER_COUNT, type Player, type Round } from "../game/round";
import { shuffle } from "../game/tiles";
import { SEAT_NAMES } from "../labels";
import { DIVIDER_INRADIUS, HAND_DISTANCE, HAND_SLOTS, SEAT_ROTATIONS, faceUpPose, handSlotX, riverSlot, standingPose, type Pose } from "./layout";
import { TileMesh } from "./TileMesh";

const HUMAN = 0;
const DIVIDER_LENGTH = 40;
const DISCARD_STAGGER_SECONDS = 0.1;
const DRAW_DROP_HEIGHT = 2.5;
const MY_DISCARD_ORIGIN: Pose = { x: 0, y: 2, z: 9, tilt: -Math.PI / 2 };
const CAMERA_DIRECTION = new Vector3(0, 10, 8).normalize();
const LOOK_AT = new Vector3(0, 0, -0.5);
const FRAME_HALF_WIDTH = 6.1;
const FRAME_HALF_HEIGHT = 4.6;

type Props = { round: Round; ronnable: number[]; winners: number[] };

export function Board3D({ round, ronnable, winners }: Props) {
  const discardDelays = useMemo(() => {
    const seats = Array.from({ length: PLAYER_COUNT }, (_, seat) => seat);
    const order = shuffle(seats, Math.random);
    return seats.map((seat) => order.indexOf(seat) * DISCARD_STAGGER_SECONDS);
  }, [round.revealedDiscards]);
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
        <ambientLight intensity={0.85} />
        <directionalLight
          position={[3, 12, 7]}
          intensity={1.8}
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
          <Seat
            key={seat}
            player={player}
            seat={seat}
            revealHand={winners.includes(seat)}
            latestRevealed={round.revealedDiscards !== null}
            glow={ronnable.includes(seat)}
            delay={round.revealedDiscards ? discardDelays[seat] : 0}
          />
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

type SeatProps = { player: Player; seat: number; revealHand: boolean; latestRevealed: boolean; glow: boolean; delay: number };

function Seat({ player, seat, revealHand, latestRevealed, glow, delay }: SeatProps) {
  const handSlots = seat === HUMAN ? [] : [...player.hand.map((tile, slot) => ({ tile, slot })), ...(player.drawn ? [{ tile: player.drawn, slot: HAND_SLOTS }] : [])];
  const hand = handSlots.map(({ tile, slot }) => {
    const x = handSlotX(slot);
    const pose = revealHand ? faceUpPose(x, HAND_DISTANCE) : standingPose(x, HAND_DISTANCE);
    return { tile, kind: revealHand ? tile.kind : undefined, pose, enterFrom: { ...pose, y: pose.y + DRAW_DROP_HEIGHT }, glow: false };
  });
  const river = player.river.map((tile, i) => {
    const { x, z } = riverSlot(i);
    const isLatest = latestRevealed && i === player.river.length - 1;
    return { tile, kind: tile.kind, pose: faceUpPose(x, z), enterFrom: seat === HUMAN ? MY_DISCARD_ORIGIN : undefined, glow: isLatest && glow };
  });
  return (
    <group rotation={[0, SEAT_ROTATIONS[seat], 0]}>
      {[...hand, ...river].map(({ tile, kind, pose, enterFrom, glow }) => (
        <TileMesh key={tile.id} kind={kind} pose={pose} enterFrom={enterFrom} delay={delay} glow={glow} />
      ))}
    </group>
  );
}
