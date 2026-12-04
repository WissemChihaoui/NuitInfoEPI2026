// Background city, flying traffic, central hologram — all procedural.
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { windowsTexture } from "./textures";
import { HOLO } from "../data/places";
import { useMuseum } from "../state";

const rand = (a, b) => a + Math.random() * (b - a);

/** Ring of instanced towers around the plaza. */
function SkylineLayer({ color, count, seedOffset }) {
  const ref = useRef();
  const tex = useMemo(() => windowsTexture(12, 48), []);
  const items = useMemo(() => {
    const out = [];
    for (let i = 0; i < count; i++) {
      // Two bands behind the street walls + one behind the tower (never on the avenue itself).
      const band = i % 3;
      let x;
      let z;
      if (band < 2) {
        x = (band ? 1 : -1) * rand(27, 75);
        z = rand(-70, 80);
      } else {
        x = rand(-70, 70);
        z = rand(-110, -55);
      }
      out.push({ x, z, w: rand(6, 12), h: rand(14, 60), d: rand(6, 12) });
    }
    return out;
  }, [count, seedOffset]);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    items.forEach((it, i) => {
      m.compose(new THREE.Vector3(it.x, it.h / 2, it.z), new THREE.Quaternion(), new THREE.Vector3(it.w, it.h, it.d));
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [items]);

  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#070812" roughness={0.8} emissive={color} emissiveMap={tex} emissiveIntensity={0.28} />
    </instancedMesh>
  );
}

export function Skyline() {
  return (
    <>
      <SkylineLayer color="#00f0ff" count={40} seedOffset={0} />
      <SkylineLayer color="#ff2bd6" count={30} seedOffset={0.07} />
      <SkylineLayer color="#9d5cff" count={30} seedOffset={0.15} />
    </>
  );
}

/** Rotating holographic emblem above the plaza centre. */
export function Hologram() {
  const { reduced } = useMuseum();
  const outer = useRef();
  const inner = useRef();
  useFrame((_, dt) => {
    if (reduced) return;
    outer.current.rotation.y += dt * 0.35;
    inner.current.rotation.x += dt * 0.6;
    inner.current.rotation.y -= dt * 0.4;
  });
  return (
    <group position={[HOLO.x, 5.5, HOLO.z]}>
      <mesh ref={outer}>
        <icosahedronGeometry args={[2.2, 1]} />
        <meshBasicMaterial color={[0, 2.2, 2.6]} wireframe toneMapped={false} transparent opacity={0.8} />
      </mesh>
      <mesh ref={inner}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={[2.6, 0.3, 2.2]} wireframe toneMapped={false} />
      </mesh>
      {/* light cone from the ground */}
      <mesh position={[0, -2.8, 0]}>
        <cylinderGeometry args={[0.6, 2.6, 5.4, 32, 1, true]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -5.45, 0]}>
        <ringGeometry args={[2.6, 3, 64]} />
        <meshBasicMaterial color={[0, 2, 2.4]} toneMapped={false} />
      </mesh>
    </group>
  );
}
