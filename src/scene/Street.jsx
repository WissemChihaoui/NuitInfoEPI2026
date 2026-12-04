// The avenue: wet reflective road, lane markings, crosswalks, roundabout, raised sidewalks with neon curbs, street lamps.
import { useLayoutEffect, useMemo, useRef } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { HOLO, PLACES, STREET } from "../data/places";

const Z_FAR = -48;
const Z_NEAR = 96;
const LEN = Z_NEAR - Z_FAR;
const MID = (Z_NEAR + Z_FAR) / 2;

function Dashes({ x, color, every = 6, length = 3 }) {
  const ref = useRef();
  const count = Math.floor(LEN / every);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      m.makeRotationX(-Math.PI / 2);
      m.setPosition(x, 0.03, Z_FAR + i * every);
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [x, count, every]);
  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <planeGeometry args={[0.22, length]} />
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

/** Lamps along both sidewalks, skipping building doors. */
function Lamps() {
  const lamps = useMemo(() => {
    const doors = PLACES.map((p) => ({ side: Math.sign(p.position[0]), z: p.position[2] }));
    const out = [];
    for (const side of [-1, 1]) {
      for (let z = 46; z > -30; z -= 11) {
        if (doors.some((d) => d.side === side && Math.abs(d.z - z) < 3.5)) continue;
        out.push({ x: side * (STREET.halfRoad + 0.9), z, side });
      }
    }
    return out;
  }, []);
  return lamps.map((l, i) => (
    <group key={i} position={[l.x, 0, l.z]}>
      <mesh position={[0, 3.2, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 6.4, 8]} />
        <meshStandardMaterial color="#1c1f2a" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[-l.side * 0.9, 6.35, 0]}>
        <boxGeometry args={[1.9, 0.1, 0.12]} />
        <meshStandardMaterial color="#1c1f2a" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[-l.side * 1.7, 6.2, 0]}>
        <boxGeometry args={[0.9, 0.12, 0.3]} />
        <meshBasicMaterial color={l.side < 0 ? [0.6, 2.6, 3] : [3, 0.6, 2.4]} toneMapped={false} />
      </mesh>
    </group>
  ));
}

export default function Street({ quality }) {
  return (
    <group>
      {/* ground beyond the street */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#05060c" roughness={0.9} />
      </mesh>
      {/* wet road */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, MID]}>
        <planeGeometry args={[STREET.halfRoad * 2, LEN]} />
        {quality ? (
          <MeshReflectorMaterial resolution={512} blur={[260, 60]} mixBlur={1} mixStrength={22} roughness={0.8} depthScale={1} minDepthThreshold={0.4} maxDepthThreshold={1.2} color="#0b0d15" metalness={0.65} mirror={0.65} />
        ) : (
          <meshStandardMaterial color="#0b0d15" roughness={0.35} metalness={0.6} />
        )}
      </mesh>
      {/* lane markings */}
      <Dashes x={-0.2} color={[2.2, 1.9, 0.6]} every={5} length={2.6} />
      <Dashes x={0.2} color={[2.2, 1.9, 0.6]} every={5} length={2.6} />
      <Dashes x={-STREET.halfRoad / 2} color={[1.6, 1.6, 1.8]} every={7} length={2.2} />
      <Dashes x={STREET.halfRoad / 2} color={[1.6, 1.6, 1.8]} every={7} length={2.2} />
      <Crosswalk z={36} />
      <Crosswalk z={-17} />
      {/* roundabout around the hologram */}
      <mesh rotation-x={-Math.PI / 2} position={[HOLO.x, 0.025, HOLO.z]}>
        <ringGeometry args={[HOLO.r + 1.6, HOLO.r + 1.85, 64]} />
        <meshBasicMaterial color={[0, 2, 2.4]} toneMapped={false} />
      </mesh>
      {/* sidewalks + neon curbs */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * ((STREET.halfRoad + STREET.halfWalk) / 2 + 0.5), 0.1, MID]}>
            <boxGeometry args={[STREET.halfWalk - STREET.halfRoad + 1, 0.2, LEN]} />
            <meshStandardMaterial color="#20232d" roughness={0.85} />
          </mesh>
          <mesh position={[side * (STREET.halfRoad + 0.02), 0.21, MID]}>
            <boxGeometry args={[0.08, 0.04, LEN]} />
            <meshBasicMaterial color={side < 0 ? [0, 2.2, 2.6] : [2.6, 0.3, 2.2]} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <Lamps />
      {/* a few real lights along the avenue */}
      {[40, 18, -4, -24].map((z) => (
        <pointLight key={z} position={[0, 7, z]} color={z % 2 ? "#7fd8ff" : "#ff8fe0"} intensity={60} distance={26} decay={2} />
      ))}
    </group>
  );
}

