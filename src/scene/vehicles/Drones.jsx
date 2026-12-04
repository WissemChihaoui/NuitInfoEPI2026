// 2046: quadcopter drones patrolling above the avenue — spinning rotors, blinking navigation lights,
// some carrying delivery parcels, some sweeping a searchlight.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMuseum } from "../../state/MuseumProvider";

const ARM = 0.42; // rotor distance from the centre (model units)
const SCALE = 1.9; // drones are drawn about 1.5 m wide
const rand = (a, b) => a + Math.random() * (b - a);

/** A drone's route: a slow Lissajous loop above the avenue. */
function makeRoute(i) {
  return {
    cx: rand(-6, 6),
    cz: rand(-28, 40),
    rx: rand(3, 9),
    rz: rand(6, 18),
    y: rand(5.5, 15),
    speed: rand(0.12, 0.3) * (i % 2 ? 1 : -1),
    phase: rand(0, Math.PI * 2),
    kind: i % 4 === 0 ? "search" : i % 3 === 0 ? "delivery" : "patrol",
  };
}

function routePoint(r, t, out) {
  const a = r.phase + t * r.speed;
  return out.set(r.cx + Math.cos(a) * r.rx, r.y + Math.sin(a * 2.3) * 0.8, r.cz + Math.sin(a * 0.7) * r.rz);
}

function Drone({ kind, rotorsRef, lightsRef }) {
  return (
    <group>
      {/* body */}
      <mesh>
        <boxGeometry args={[0.5, 0.16, 0.5]} />
        <meshStandardMaterial color="#1d2130" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#2c3550" metalness={0.6} roughness={0.2} emissive="#0a2b55" emissiveIntensity={0.6} />
      </mesh>
      {/* arms + rotors */}
      {[0, 1].map((k) => (
        <mesh key={k} rotation-y={Math.PI / 4 + (k * Math.PI) / 2}>
          <boxGeometry args={[ARM * 2.4, 0.04, 0.06]} />
          <meshStandardMaterial color="#2a2e3c" />
        </mesh>
      ))}
      <group ref={rotorsRef}>
        {[
          [ARM, ARM],
          [-ARM, ARM],
          [ARM, -ARM],
          [-ARM, -ARM],
        ].map(([x, z]) => (
          <group key={`${x}${z}`} position={[x, 0.08, z]}>
            <mesh rotation-x={-Math.PI / 2}>
              <circleGeometry args={[0.22, 20]} />
              <meshBasicMaterial color="#9fb4d8" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.42, 0.01, 0.04]} />
              <meshStandardMaterial color="#c8d0dc" />
            </mesh>
          </group>
        ))}
      </group>
      {/* navigation lights: red left, green right, white strobe (blink handled in the loop) */}
      <group ref={lightsRef}>
        <mesh position={[-0.27, 0, 0.2]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color={[3, 0.2, 0.2]} toneMapped={false} />
        </mesh>
        <mesh position={[0.27, 0, 0.2]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshBasicMaterial color={[0.2, 3, 0.4]} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color={[3, 3, 3]} toneMapped={false} />
        </mesh>
      </group>
      {kind === "delivery" && (
        <group position={[0, -0.55, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.4, 4]} />
            <meshStandardMaterial color="#111" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.34, 0.26, 0.34]} />
            <meshStandardMaterial color="#b08454" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.175]}>
            <planeGeometry args={[0.2, 0.08]} />
            <meshBasicMaterial color={[0.2, 2.4, 2.8]} toneMapped={false} />
          </mesh>
        </group>
      )}
      {kind === "search" && (
        <mesh position={[0, -3.2, 0]}>
          <coneGeometry args={[1.4, 6.2, 24, 1, true]} />
          <meshBasicMaterial color="#7fe8ff" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

export default function Drones({ count }) {
  const { reduced } = useMuseum();
  const routes = useMemo(() => Array.from({ length: count }, (_, i) => makeRoute(i)), [count]);
  const groups = useRef([]);
  const rotors = useRef([]);
  const lights = useRef([]);
  const here = useMemo(() => new THREE.Vector3(), []);
  const next = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, dt) => {
    const t = reduced ? 0 : clock.elapsedTime;
    routes.forEach((r, i) => {
      const g = groups.current[i];
      if (!g) return;
      routePoint(r, t, here);
      routePoint(r, t + 0.3, next);
      g.position.copy(here);
      g.rotation.y = Math.atan2(next.x - here.x, next.z - here.z);
      g.rotation.z = reduced ? 0 : Math.sin(t * 1.3 + i) * 0.08; // gentle banking
      if (!reduced) rotors.current[i]?.children.forEach((rotor, k) => (rotor.rotation.y += dt * (k % 2 ? 40 : -40)));
      const strobe = lights.current[i]?.children[2];
      if (strobe) strobe.visible = reduced || (t * 2 + i) % 1 < 0.12;
    });
  });

  return routes.map((r, i) => (
    <group key={i} ref={(el) => (groups.current[i] = el)} scale={SCALE}>
      <Drone kind={r.kind} rotorsRef={(el) => (rotors.current[i] = el)} lightsRef={(el) => (lights.current[i] = el)} />
    </group>
  ));
}
