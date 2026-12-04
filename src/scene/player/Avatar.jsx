// The explorer, in Tunisian clothes: cream jebba with gold embroidery, red chéchia with its black tassel,
// yellow balgha slippers. Era accessories: earbuds (2026), neon trim + cyber visor (2046). Faces +Z.
import { useMemo } from "react";
import * as THREE from "three";

const CLOTH = { color: "#efe6d2", roughness: 0.92 };
const GOLD = { color: "#d9a93a", metalness: 0.8, roughness: 0.3 };
const SKIN = { color: "#c58b62", roughness: 0.7 };

function Leg({ legRef, x }) {
  return (
    <group ref={legRef} position={[x, 0.55, 0]}>
      <mesh position={[0, -0.25, 0]}>
        <capsuleGeometry args={[0.09, 0.4, 4, 8]} />
        <meshStandardMaterial {...CLOTH} color="#d8ccb2" />
      </mesh>
      {/* balgha slipper */}
      <mesh position={[0, -0.5, 0.08]}>
        <boxGeometry args={[0.2, 0.09, 0.4]} />
        <meshStandardMaterial color="#e8c25a" roughness={0.5} />
      </mesh>
    </group>
  );
}

function Arm({ armRef, x, watch }) {
  return (
    <group ref={armRef} position={[x, 1.78, 0]}>
      <mesh position={[0, -0.36, 0]}>
        <cylinderGeometry args={[0.1, 0.17, 0.72, 10]} />
        <meshStandardMaterial {...CLOTH} />
      </mesh>
      <mesh position={[0, -0.36, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.17, 0.02, 6, 16]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      <mesh position={[0, -0.78, 0]}>
        <sphereGeometry args={[0.08, 10, 10]} />
        <meshStandardMaterial {...SKIN} />
      </mesh>
      {watch && (
        <mesh position={[0, -0.7, 0.05]}>
          <boxGeometry args={[0.1, 0.06, 0.06]} />
          <meshBasicMaterial color={[0.6, 2, 3]} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

export default function Avatar({ parts, accessories }) {
  const { visor, earbuds } = accessories;
  const neon = useMemo(() => new THREE.Color("#00f0ff").multiplyScalar(2.5), []);
  const pink = useMemo(() => new THREE.Color("#ff2bd6").multiplyScalar(2.5), []);
  return (
    <group>
      <Leg legRef={parts.legL} x={-0.15} />
      <Leg legRef={parts.legR} x={0.15} />
      <group ref={parts.body}>
        {/* jebba: long robe flaring to the ankles */}
        <mesh position={[0, 1.05, 0]}>
          <cylinderGeometry args={[0.34, 0.58, 1.55, 20]} />
          <meshStandardMaterial {...CLOTH} />
        </mesh>
        <mesh position={[0, 1.82, 0]}>
          <sphereGeometry args={[0.4, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial {...CLOTH} />
        </mesh>
        {/* gold embroidery: hem, collar, front placket */}
        <mesh position={[0, 0.34, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.575, 0.035, 8, 32]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 1.83, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.16, 0.03, 8, 24]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 1.2, 0.47]} rotation-x={-0.16}>
          <boxGeometry args={[0.07, 1.2, 0.02]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        {visor && (
          <mesh position={[0, 0.42, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.56, 0.012, 6, 32]} />
            <meshBasicMaterial color={neon} toneMapped={false} />
          </mesh>
        )}
        {/* head */}
        <mesh position={[0, 2.18, 0]}>
          <sphereGeometry args={[0.27, 18, 18]} />
          <meshStandardMaterial {...SKIN} />
        </mesh>
        {visor && (
          <mesh position={[0, 2.2, 0.2]}>
            <boxGeometry args={[0.42, 0.09, 0.12]} />
            <meshBasicMaterial color={pink} toneMapped={false} />
          </mesh>
        )}
        {earbuds &&
          [-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.27, 2.16, 0.02]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.4} />
            </mesh>
          ))}
        {/* red chéchia + black tassel */}
        <mesh position={[0, 2.46, 0]}>
          <cylinderGeometry args={[0.25, 0.28, 0.3, 24]} />
          <meshStandardMaterial color="#b3121c" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.62, -0.05]} rotation-x={0.9}>
          <cylinderGeometry args={[0.02, 0.05, 0.32, 8]} />
          <meshStandardMaterial color="#111" roughness={0.6} />
        </mesh>
        <Arm armRef={parts.armL} x={-0.44} />
        <Arm armRef={parts.armR} x={0.44} watch={earbuds} />
      </group>
      {/* ground glow */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, 0]}>
        <ringGeometry args={[0.62, 0.8, 32]} />
        <meshBasicMaterial color={neon} toneMapped={false} transparent opacity={visor ? 0.55 : 0.25} />
      </mesh>
    </group>
  );
}
