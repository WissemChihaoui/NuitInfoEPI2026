// Building parts shared by enterable buildings and fillers. Each part adapts to the era theme it receives.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { facadeTexture, labelTexture, portalTexture, windowsTexture } from "./textures";

export const neonColor = (hex, k = 2.4) => new THREE.Color(hex).multiplyScalar(k);

/** Stepped tiers for a building of height h. */
export function tiersFor(h) {
  if (h > 14) return [{ y: 0, h: h * 0.62, s: 1 }, { y: h * 0.62, h: h * 0.25, s: 0.82 }, { y: h * 0.87, h: h * 0.13, s: 0.6 }];
  if (h > 9) return [{ y: 0, h: h * 0.74, s: 1 }, { y: h * 0.74, h: h * 0.26, s: 0.84 }];
  return [{ y: 0, h, s: 1 }];
}

/** One facade block: albedo panels + lit windows tinted by the era. */
export function Tier({ w, h, d, y, tint, glow, color = "#ffffff", matRef }) {
  const [map, emissiveMap] = useMemo(() => [facadeTexture(w, h), windowsTexture(w, h)], [w, h]);
  return (
    <mesh position={[0, y + h / 2, 0]}>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial ref={matRef} map={map} color={color} roughness={0.75} metalness={0.35} emissive={tint} emissiveMap={emissiveMap} emissiveIntensity={glow} />
    </mesh>
  );
}

const pseudo = (seed, n) => Math.abs((Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453) % 1);

function Dish({ position, rotation, size = 0.7 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <sphereGeometry args={[size, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.6]} />
        <meshStandardMaterial color="#d9dde3" side={THREE.DoubleSide} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />
        <meshStandardMaterial color="#555" />
      </mesh>
    </group>
  );
}

/** Rooftop by era: "dishes" (2006: satellite dishes everywhere), "solar" (2026), "tech" (2046: antenna + beacon). */
export function Rooftop({ w, d, y, kind, seed = 0 }) {
  const beacon = useRef();
  useFrame(({ clock }) => beacon.current && (beacon.current.visible = Math.sin(clock.elapsedTime * 3 + seed) > -0.2));
  return (
    <group position={[0, y, 0]}>
      {/* water tank: on every Tunisian roof, in every era */}
      <mesh position={[0.28 * w, 0.9, -0.25 * d]}>
        <cylinderGeometry args={[0.6, 0.6, 1.8, 14]} />
        <meshStandardMaterial color={kind === "dishes" ? "#b9b2a4" : "#8a8f99"} metalness={0.4} roughness={0.5} />
      </mesh>
      {kind === "dishes" &&
        [0, 1, 2, 3].map((i) => (
          <Dish key={i} position={[(-0.35 + pseudo(seed, i) * 0.5) * w, 0.6, (-0.3 + pseudo(seed, i + 9) * 0.6) * d]} rotation={[-0.8, pseudo(seed, i + 3) * 6, 0]} size={0.5 + pseudo(seed, i) * 0.3} />
        ))}
      {kind === "solar" &&
        [-1, 0, 1].map((i) => (
          <mesh key={i} position={[i * 0.28 * w - 0.05 * w, 0.45, 0.15 * d]} rotation-x={-0.5}>
            <boxGeometry args={[0.24 * w, 0.06, 0.35 * d]} />
            <meshStandardMaterial color="#14254d" metalness={0.8} roughness={0.25} emissive="#0a1b3d" emissiveIntensity={0.4} />
          </mesh>
        ))}
      {kind !== "dishes" && (
        <>
          <mesh position={[-0.25 * w, 0.45, -0.2 * d]}>
            <boxGeometry args={[1.2, 0.9, 0.9]} />
            <meshStandardMaterial color="#5b616e" metalness={0.6} roughness={0.5} />
          </mesh>
          <Dish position={[-0.3 * w, 0.8, 0.28 * d]} rotation={[-0.7, 0.6, 0]} />
        </>
      )}
      {kind === "tech" && (
        <>
          <mesh position={[0.1 * w, 1.6, 0.2 * d]}>
            <cylinderGeometry args={[0.06, 0.1, 3.2, 6]} />
            <meshStandardMaterial color="#2a2d36" />
          </mesh>
          <mesh ref={beacon} position={[0.1 * w, 3.3, 0.2 * d]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshBasicMaterial color={[4, 0.3, 0.3]} toneMapped={false} />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Ordinary door: warm wood (2006), lit glass (2026), neon (2046). */
export function RoomDoor({ x, z, color, style, active }) {
  const lit = style === "painted" ? new THREE.Color("#ffcf8a").multiplyScalar(1.2) : neonColor(color, style === "led" ? 1.4 : 2.4);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.35, 0]}>
        <planeGeometry args={[1.9, 2.7]} />
        {style === "painted" ? (
          <meshStandardMaterial color="#6b4a2c" emissive="#ffcf8a" emissiveIntensity={active ? 0.5 : 0.2} roughness={0.8} />
        ) : (
          <meshBasicMaterial color={lit} toneMapped={false} transparent opacity={active ? 0.95 : 0.55} />
        )}
      </mesh>
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 1.05, 1.4, 0.02]}>
          <boxGeometry args={[0.14, 2.9, 0.1]} />
          <meshStandardMaterial color="#20242e" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/** Time-portal door of the tower: swirling disc in an arch frame, with its destination year above. */
export function PortalDoor({ x, z, width, label, forward, active, reduced }) {
  const disc = useRef();
  const [map, text] = useMemo(
    () => [portalTexture(forward ? "#00f0ff" : "#ffb347", forward ? "#5b1bd6" : "#b3121c"), labelTexture([label], { bg: "#05060f", fg: forward ? "#7ff6ff" : "#ffcf8a", height: 64 })],
    [forward, label],
  );
  useFrame((_, dt) => !reduced && disc.current && (disc.current.rotation.z += dt * (forward ? -1.4 : 1.4)));
  const h = width * 1.35;
  return (
    <group position={[x, 0, z]}>
      <mesh ref={disc} position={[0, h / 2 + 0.1, 0.02]}>
        <circleGeometry args={[width / 2, 40]} />
        <meshBasicMaterial map={map} toneMapped={false} transparent opacity={active ? 1 : 0.85} />
      </mesh>
      <mesh position={[0, h / 2 + 0.1, 0.03]}>
        <ringGeometry args={[width / 2, width / 2 + 0.14, 40]} />
        <meshBasicMaterial color={forward ? [0.3, 2.6, 3] : [3, 1.6, 0.4]} toneMapped={false} />
      </mesh>
      <mesh position={[0, h + 0.55, 0.04]}>
        <planeGeometry args={[width * 0.95, width * 0.24]} />
        <meshBasicMaterial map={text} toneMapped={false} />
      </mesh>
    </group>
  );
}
