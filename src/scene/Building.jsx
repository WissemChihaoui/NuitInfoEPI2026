import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { facadeTexture, windowsTexture } from "./textures";
import { useMuseum } from "../state";
import { facing } from "../data/places";

/** Stepped tiers for a building of height h. */
export function tiersFor(h) {
  if (h > 14) return [{ y: 0, h: h * 0.62, s: 1 }, { y: h * 0.62, h: h * 0.25, s: 0.82 }, { y: h * 0.87, h: h * 0.13, s: 0.6 }];
  if (h > 9) return [{ y: 0, h: h * 0.74, s: 1 }, { y: h * 0.74, h: h * 0.26, s: 0.84 }];
  return [{ y: 0, h, s: 1 }];
}

/** One facade block with albedo + lit windows. */
export function Tier({ w, h, d, y, color = "#ffffff", glow = 0.85, matRef }) {
  const [map, emissiveMap] = useMemo(() => [facadeTexture(w, h), windowsTexture(w, h)], [w, h]);
  return (
    <mesh position={[0, y + h / 2, 0]}>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial ref={matRef} map={map} color={color} roughness={0.75} metalness={0.35} emissive="#ffffff" emissiveMap={emissiveMap} emissiveIntensity={glow} />
    </mesh>
  );
}

/** Rooftop clutter: AC units, water tank, satellite dish, antenna with blinking beacon. */
export function Rooftop({ w, d, y, beaconRef, seed = 0 }) {
  const s = (n) => Math.abs((Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453) % 1);
  return (
    <group position={[0, y, 0]}>
      {[0, 1].map((i) => (
        <mesh key={i} position={[(-0.25 + i * 0.35) * w, 0.45, (-0.2 + s(i) * 0.3) * d]}>
          <boxGeometry args={[1.2, 0.9, 0.9]} />
          <meshStandardMaterial color="#5b616e" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0.28 * w, 0.9, -0.25 * d]}>
        <cylinderGeometry args={[0.6, 0.6, 1.8, 14]} />
        <meshStandardMaterial color="#8a8f99" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[-0.3 * w, 0.8, 0.25 * d]} rotation={[-0.7, 0.6, 0]}>
        <sphereGeometry args={[0.7, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.6]} />
        <meshStandardMaterial color="#c9ced6" side={THREE.DoubleSide} metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0.1 * w, 1.6, 0.2 * d]}>
        <cylinderGeometry args={[0.06, 0.1, 3.2, 6]} />
        <meshStandardMaterial color="#2a2d36" />
      </mesh>
      <mesh ref={beaconRef} position={[0.1 * w, 3.3, 0.2 * d]}>
        <sphereGeometry args={[0.2, 10, 10]} />
        <meshBasicMaterial color={[4, 0.3, 0.3]} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** An enterable museum building: tiers, cornices, shopfront with awning, framed door, blade sign, rooftop. */
export default function Building({ place }) {
  const { focused, setFocused, enter, reduced, hovered: hoveredId, setHovered } = useMuseum();
  const [w, h, d] = place.size;
  const hovered = hoveredId === place.id;
  const isFocused = focused === place.id;
  const active = hovered || isFocused;
  const neon = useMemo(() => new THREE.Color(place.color).multiplyScalar(2.4), [place.color]);
  const tiers = useMemo(() => tiersFor(h), [h]);
  const m0 = useRef();
  const m1 = useRef();
  const m2 = useRef();
  const beacon = useRef();
  const pad = useRef();
  const top = tiers.at(-1);
  const front = d / 2;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (const r of [m0, m1, m2]) if (r.current) r.current.emissiveIntensity = THREE.MathUtils.lerp(r.current.emissiveIntensity, active ? 1.15 : 0.8, 0.1);
    if (pad.current) pad.current.opacity = isFocused ? (reduced ? 0.9 : 0.55 + Math.sin(t * 4) * 0.35) : hovered ? 0.6 : 0.22;
    if (beacon.current) beacon.current.visible = reduced || Math.sin(t * 3 + w) > -0.2;
  });

  const onClick = (e) => {
    e.stopPropagation();
    if (isFocused) enter(place.id);
    else setFocused(place.id);
  };

  return (
    <group
      position={place.position}
      rotation-y={facing(place).rotY}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(place.id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered((x) => (x === place.id ? null : x));
        document.body.style.cursor = "";
      }}
    >
      {tiers.map((tr, i) => (
        <group key={i}>
          <Tier w={w * tr.s} h={tr.h} d={d * tr.s} y={tr.y} matRef={[m0, m1, m2][i]} />
          {/* cornice + neon strip on top of each tier */}
          <mesh position={[0, tr.y + tr.h, 0]}>
            <boxGeometry args={[w * tr.s + 0.4, 0.35, d * tr.s + 0.4]} />
            <meshStandardMaterial color="#1b1e27" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, tr.y + tr.h - 0.05, (d * tr.s) / 2 + 0.22]}>
            <boxGeometry args={[w * tr.s + 0.4, 0.08, 0.04]} />
            <meshBasicMaterial color={neon} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* ground floor: shopfront glass, awning, framed door */}
      <mesh position={[0, 1.7, front + 0.03]}>
        <planeGeometry args={[w * 0.92, 3.2]} />
        <meshStandardMaterial color="#0c1018" emissive={place.color} emissiveIntensity={active ? 0.55 : 0.3} metalness={0.8} roughness={0.15} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, 3.6, front + 0.9]} rotation-x={0.35}>
        <boxGeometry args={[w * 0.96, 0.12, 1.9]} />
        <meshStandardMaterial color={place.color} emissive={place.color} emissiveIntensity={0.35} roughness={0.6} />
      </mesh>
      <mesh position={[0, 3.25, front + 1.75]}>
        <boxGeometry args={[w * 0.96, 0.06, 0.06]} />
        <meshBasicMaterial color={neon} toneMapped={false} />
      </mesh>
      <group position={[0, 0, front + 0.06]}>
        <mesh position={[0, 1.35, 0]}>
          <planeGeometry args={[1.9, 2.7]} />
          <meshBasicMaterial color={neon} toneMapped={false} transparent opacity={active ? 0.95 : 0.55} />
        </mesh>
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[sx * 1.05, 1.4, 0.02]}>
            <boxGeometry args={[0.14, 2.9, 0.1]} />
            <meshStandardMaterial color="#20242e" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* vertical blade sign on the corner */}
      <group position={[w / 2 - 0.4, Math.min(h * 0.55, 9), front + 0.6]}>
        <mesh>
          <boxGeometry args={[0.18, Math.min(h * 0.45, 7), 1]} />
          <meshStandardMaterial color="#0d0f16" emissive={place.color} emissiveIntensity={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.52]}>
          <boxGeometry args={[0.2, Math.min(h * 0.45, 7) - 0.4, 0.03]} />
          <meshBasicMaterial color={neon} toneMapped={false} />
        </mesh>
      </group>

      {/* glowing doormat on the sidewalk */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.22, front + 1.4]}>
        <planeGeometry args={[3.2, 1.6]} />
        <meshBasicMaterial ref={pad} color={neon} toneMapped={false} transparent opacity={0.22} />
      </mesh>

      <Rooftop w={w * top.s} d={d * top.s} y={top.y + top.h + 0.17} beaconRef={beacon} seed={w + h} />
      <pointLight position={[0, 4, front + 3]} color={place.color} intensity={active ? 70 : 30} distance={16} decay={2} />
    </group>
  );
}
