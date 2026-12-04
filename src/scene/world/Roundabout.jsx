// The roundabout in front of the tower: fountain + palm trees (2006), LED fountain (2026), hologram (2046).
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ROUNDABOUT } from "../../data/places";
import { useMuseum } from "../../state/MuseumProvider";

function Palm({ x, z, h = 6, lean = 0.12 }) {
  return (
    <group position={[x, 0, z]} rotation-z={lean}>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[0.16, 0.26, h, 8]} />
        <meshStandardMaterial color="#6e5236" roughness={0.9} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[0, h, 0]} rotation={[0.9, (i / 7) * Math.PI * 2, 0]}>
          <boxGeometry args={[0.35, 0.04, 2.6]} />
          <meshStandardMaterial color="#2f6b36" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Fountain({ led, reduced }) {
  const water = useRef();
  useFrame(({ clock }) => !reduced && water.current && (water.current.scale.y = 1 + Math.sin(clock.elapsedTime * 3) * 0.08));
  return (
    <group>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[2.2, 2.4, 0.7, 32]} />
        <meshStandardMaterial color="#d8d2c4" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.66, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[2, 32]} />
        <meshStandardMaterial color="#2a6fa8" emissive="#174a7a" emissiveIntensity={led ? 0.8 : 0.4} metalness={0.6} roughness={0.15} />
      </mesh>
      <mesh ref={water} position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.05, 0.35, 2, 12, 1, true]} />
        <meshBasicMaterial color={led ? [0.8, 1.8, 2.6] : [1.2, 1.4, 1.6]} toneMapped={false} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      {led && (
        <mesh position={[0, 0.72, 0]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[2.05, 2.2, 48]} />
          <meshBasicMaterial color={[0.6, 2, 3]} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

function Hologram({ reduced }) {
  const outer = useRef();
  const inner = useRef();
  useFrame((_, dt) => {
    if (reduced) return;
    outer.current.rotation.y += dt * 0.35;
    inner.current.rotation.x += dt * 0.6;
    inner.current.rotation.y -= dt * 0.4;
  });
  return (
    <group position={[0, 5.5, 0]}>
      <mesh ref={outer}>
        <icosahedronGeometry args={[2.2, 1]} />
        <meshBasicMaterial color={[0, 2.2, 2.6]} wireframe toneMapped={false} transparent opacity={0.8} />
      </mesh>
      <mesh ref={inner}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={[2.6, 0.3, 2.2]} wireframe toneMapped={false} />
      </mesh>
      <mesh position={[0, -2.8, 0]}>
        <cylinderGeometry args={[0.6, 2.6, 5.4, 32, 1, true]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

export default function Roundabout() {
  const { theme, reduced } = useMuseum();
  const kind = theme.roundabout;
  const ring = kind === "hologram" ? [0, 2, 2.4] : kind === "smart-fountain" ? [1.4, 1.6, 1.8] : null;
  return (
    <group position={[ROUNDABOUT.x, 0, ROUNDABOUT.z]}>
      {/* island: curb + grass (sand-coloured stone in 2046) */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[ROUNDABOUT.r, ROUNDABOUT.r + 0.1, 0.24, 48]} />
        <meshStandardMaterial color={kind === "fountain" ? "#c9c2b2" : "#3a3f4a"} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.25, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[ROUNDABOUT.r - 0.25, 48]} />
        <meshStandardMaterial color={kind === "hologram" ? "#1a1d27" : "#2f5a2c"} roughness={1} />
      </mesh>
      {ring && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
          <ringGeometry args={[ROUNDABOUT.r + 1.6, ROUNDABOUT.r + 1.85, 64]} />
          <meshBasicMaterial color={ring} toneMapped={false} />
        </mesh>
      )}
      {kind === "hologram" ? <Hologram reduced={reduced} /> : <Fountain led={kind === "smart-fountain"} reduced={reduced} />}
      {kind !== "hologram" && (
        <>
          <Palm x={-2.4} z={1.2} lean={0.14} />
          <Palm x={2.3} z={-1.3} h={6.6} lean={-0.12} />
        </>
      )}
    </group>
  );
}
