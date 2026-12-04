// 2046: a hovering greeter robot beside every building door. It bobs, follows the explorer with its head,
// and waves when they come close. Its visor and chest light take the colour of its building.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PLACES, doorPoint, facing } from "../../data/places";
import { useMuseum } from "../../state/MuseumProvider";
import { player } from "../player/playerState";
import { neonColor } from "./parts";

const WAVE_RANGE = 6; // metres: the robot waves at a visitor this close
const LOOK_RANGE = 14; // metres: the head turns toward the visitor
const WHITE = { color: "#e8ecf2", metalness: 0.5, roughness: 0.25 };
const DARK = { color: "#1c2030", metalness: 0.7, roughness: 0.35 };

/** Spot beside the main door of a building, on the sidewalk. */
function robotSpot(place) {
  const side = place.id === "tower" ? 3.6 : 2.4; // the tower's doors take more room
  return { ...doorPoint({ place, offset: side }, 0.9), rotY: facing(place).rotY };
}

function Robot({ place, reduced }) {
  const spot = useMemo(() => robotSpot(place), [place]);
  const glow = useMemo(() => neonColor(place.color, 2.6), [place.color]);
  const root = useRef();
  const head = useRef();
  const arm = useRef();
  const antenna = useRef();
  const seed = spot.x * 7 + spot.z;

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime + seed;
    root.current.position.y = reduced ? 0.35 : 0.35 + Math.sin(t * 1.8) * 0.08; // hover
    antenna.current.visible = reduced || Math.sin(t * 4) > 0;

    // head follows the explorer (yaw relative to the robot's facing, limited)
    const dx = player.x - spot.x;
    const dz = player.z - spot.z;
    const dist = Math.hypot(dx, dz);
    let yaw = Math.sin(t * 0.5) * 0.4; // idle scan
    if (dist < LOOK_RANGE) yaw = THREE.MathUtils.euclideanModulo(Math.atan2(dx, dz) - spot.rotY + Math.PI, Math.PI * 2) - Math.PI;
    head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, THREE.MathUtils.clamp(yaw, -1.2, 1.2), Math.min(1, dt * 4));

    // wave when someone is close
    const waving = dist < WAVE_RANGE && !reduced;
    const target = waving ? 2.3 + Math.sin(t * 9) * 0.35 : 0; // arm raised outward, hand swinging
    arm.current.rotation.z = THREE.MathUtils.lerp(arm.current.rotation.z, target, Math.min(1, dt * 6));
  });

  return (
    <group position={[spot.x, 0.2, spot.z]} rotation-y={spot.rotY}>
      {/* glow on the sidewalk under the hovering robot */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.55, 24]} />
        <meshBasicMaterial color={glow} toneMapped={false} transparent opacity={0.35} />
      </mesh>
      <group ref={root}>
        {/* hover base */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.42, 0.32, 0.14, 24]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
        <mesh position={[0, -0.02, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.36, 0.035, 8, 32]} />
          <meshBasicMaterial color={glow} toneMapped={false} />
        </mesh>
        {/* body + chest light */}
        <mesh position={[0, 0.75, 0]}>
          <capsuleGeometry args={[0.36, 0.55, 8, 16]} />
          <meshStandardMaterial {...WHITE} />
        </mesh>
        <mesh position={[0, 0.82, 0.35]}>
          <boxGeometry args={[0.32, 0.2, 0.04]} />
          <meshBasicMaterial color={glow} toneMapped={false} />
        </mesh>
        {/* arms: left resting, right waves (pivot at the shoulder) */}
        <mesh position={[-0.46, 0.75, 0]} rotation-z={0.15}>
          <capsuleGeometry args={[0.08, 0.45, 4, 8]} />
          <meshStandardMaterial {...DARK} />
        </mesh>
        <group ref={arm} position={[0.42, 1.0, 0]}>
          <mesh position={[0.02, -0.28, 0]}>
            <capsuleGeometry args={[0.08, 0.45, 4, 8]} />
            <meshStandardMaterial {...DARK} />
          </mesh>
          <mesh position={[0.02, -0.6, 0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial {...WHITE} />
          </mesh>
        </group>
        {/* head with visor + antenna */}
        <group ref={head} position={[0, 1.42, 0]}>
          <mesh scale={[1.15, 0.9, 1]}>
            <sphereGeometry args={[0.3, 20, 16]} />
            <meshStandardMaterial {...WHITE} />
          </mesh>
          <mesh position={[0, 0.02, 0.24]}>
            <boxGeometry args={[0.42, 0.13, 0.1]} />
            <meshBasicMaterial color={glow} toneMapped={false} />
          </mesh>
          <mesh position={[0.12, 0.38, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.3, 6]} />
            <meshStandardMaterial {...DARK} />
          </mesh>
          <mesh ref={antenna} position={[0.12, 0.55, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color={[3, 0.4, 0.4]} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export default function Robots() {
  const { reduced } = useMuseum();
  return PLACES.map((p) => <Robot key={p.id} place={p} reduced={reduced} />);
}
