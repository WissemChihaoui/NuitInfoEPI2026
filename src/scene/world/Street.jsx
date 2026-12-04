// The avenue, drawn for the current era: road surface, lane markings, crosswalks, curbs, sidewalks and lamps.
import { useLayoutEffect, useMemo, useRef } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { PLACES, STREET } from "../../data/places";
import { useMuseum } from "../../state/MuseumProvider";

const Z_FAR = -48;
const Z_NEAR = 96;
const LEN = Z_NEAR - Z_FAR;
const MID = (Z_NEAR + Z_FAR) / 2;

/** Repeated flat marks along the avenue (lane dashes, curb stripes) — one instanced draw call. */
function Repeated({ x, y = 0.03, every, length, width, color, offset = 0, flat = true, height = 0.04 }) {
  const ref = useRef();
  const count = Math.floor(LEN / every);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      if (flat) m.makeRotationX(-Math.PI / 2);
      else m.identity();
      m.setPosition(x, y, Z_FAR + offset + i * every);
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [x, y, count, every, offset, flat]);
  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      {flat ? <planeGeometry args={[width, length]} /> : <boxGeometry args={[width, height, length]} />}
      <meshBasicMaterial color={color} toneMapped={false} />
    </instancedMesh>
  );
}

function Crosswalk({ z }) {
  return Array.from({ length: 8 }, (_, i) => (
    <mesh key={i} rotation-x={-Math.PI / 2} position={[-STREET.halfRoad + 0.9 + i * 1.75, 0.03, z]}>
      <planeGeometry args={[0.9, 3.2]} />
      <meshStandardMaterial color="#d9dde6" roughness={0.6} emissive="#ffffff" emissiveIntensity={0.08} />
    </mesh>
  ));
}

/** Curb edge: red & white paint (2006), thin LED line (2026), neon (2046). */
function Curb({ side, style }) {
  const x = side * (STREET.halfRoad + 0.06);
  if (style === "painted")
    return (
      <>
        <Repeated x={x} y={0.1} every={2} length={1} width={0.14} height={0.2} color="#c81e1e" flat={false} />
        <Repeated x={x} y={0.1} every={2} length={1} width={0.14} height={0.2} color="#e8e8e8" flat={false} offset={1} />
      </>
    );
  const color = style === "led" ? [1.6, 1.7, 1.8] : side < 0 ? [0, 2.2, 2.6] : [2.6, 0.3, 2.2];
  return (
    <mesh position={[x, 0.21, MID]}>
      <boxGeometry args={[0.08, 0.04, LEN]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

/** One street lamp; the head changes with the era. */
function Lamp({ x, z, side, lamp }) {
  const arm = -side;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 3.2, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 6.4, 8]} />
        <meshStandardMaterial color={lamp.style === "sodium" ? "#3b3f45" : "#1c1f2a"} metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[arm * 0.9, 6.35, 0]}>
        <boxGeometry args={[1.9, 0.1, 0.12]} />
        <meshStandardMaterial color="#1c1f2a" metalness={0.8} roughness={0.35} />
      </mesh>
      {lamp.style === "sodium" && (
        <mesh position={[arm * 1.7, 6.15, 0]}>
          <coneGeometry args={[0.45, 0.4, 12, 1, true]} />
          <meshBasicMaterial color={lamp.head} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      )}
      {lamp.style === "led" && (
        <mesh position={[arm * 1.7, 6.25, 0]}>
          <boxGeometry args={[1, 0.06, 0.35]} />
          <meshBasicMaterial color={lamp.head} toneMapped={false} />
        </mesh>
      )}
      {lamp.style === "neon" && (
        <mesh position={[arm * 1.7, 6.2, 0]}>
          <boxGeometry args={[0.9, 0.12, 0.3]} />
          <meshBasicMaterial color={side < 0 ? [0.6, 2.6, 3] : [3, 0.6, 2.4]} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

function Lamps({ lamp }) {
  const spots = useMemo(() => {
    const doors = PLACES.map((p) => ({ side: Math.sign(p.position[0]), z: p.position[2] }));
    const out = [];
    for (const side of [-1, 1])
      for (let z = 46; z > -30; z -= 11) if (!doors.some((d) => d.side === side && Math.abs(d.z - z) < 3.5)) out.push({ x: side * (STREET.halfRoad + 0.9), z, side });
    return out;
  }, []);
  return spots.map((s, i) => <Lamp key={i} {...s} lamp={lamp} />);
}

export default function Street({ quality }) {
  const { theme } = useMuseum();
  const { street } = theme;
  const reflective = quality && street.reflective;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#05060c" roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, MID]}>
        <planeGeometry args={[STREET.halfRoad * 2, LEN]} />
        {reflective ? (
          <MeshReflectorMaterial resolution={512} blur={[260, 60]} mixBlur={1} mixStrength={theme.weather.rain > 1000 ? 22 : 10} roughness={0.8} depthScale={1} minDepthThreshold={0.4} maxDepthThreshold={1.2} color={street.asphalt} metalness={0.65} mirror={0.65} />
        ) : (
          <meshStandardMaterial color={street.asphalt} roughness={street.reflective ? 0.35 : 0.95} metalness={street.reflective ? 0.6 : 0.05} />
        )}
      </mesh>
      <Repeated x={-0.2} every={5} length={2.6} width={0.22} color={street.centerLine} />
      <Repeated x={0.2} every={5} length={2.6} width={0.22} color={street.centerLine} />
      <Repeated x={-STREET.halfRoad / 2} every={7} length={2.2} width={0.22} color={street.markings} />
      <Repeated x={STREET.halfRoad / 2} every={7} length={2.2} width={0.22} color={street.markings} />
      <Crosswalk z={36} />
      <Crosswalk z={-17} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * ((STREET.halfRoad + STREET.halfWalk) / 2 + 0.5), 0.1, MID]}>
            <boxGeometry args={[STREET.halfWalk - STREET.halfRoad + 1, 0.2, LEN]} />
            <meshStandardMaterial color={street.curb === "painted" ? "#2e2c29" : "#20232d"} roughness={0.85} />
          </mesh>
          <Curb side={side} style={street.curb} />
        </group>
      ))}
      <Lamps lamp={street.lamp} />
      {[40, 18, -4, -24].map((z, i) => (
        <pointLight key={z} position={[0, 7, z]} color={street.lights[i % street.lights.length]} intensity={60} distance={26} decay={2} />
      ))}
    </group>
  );
}
