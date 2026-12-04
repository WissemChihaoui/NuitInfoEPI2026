// Decorative street-wall buildings (not enterable): "medina 2046" houses and modern towers.
import { useMemo } from "react";
import * as THREE from "three";
import { FILLERS } from "../data/places";
import { Rooftop, Tier, tiersFor } from "./Building";

function archShape(w, h) {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0);
  s.lineTo(-r, h - r);
  s.absarc(0, h - r, r, Math.PI, 0, true);
  s.lineTo(r, 0);
  s.lineTo(-r, 0);
  return s;
}

/** White plaster house with blue arched door, blue shutters, mashrabiya balcony, rooftop dome and neon string lights. */
function Medina({ f }) {
  const [w, h, d] = f.size;
  const front = d / 2;
  const accent = useMemo(() => new THREE.Color(f.accent).multiplyScalar(2.2), [f.accent]);
  const arch = useMemo(() => new THREE.ShapeGeometry(archShape(1.8, 3)), []);
  const archFrame = useMemo(() => new THREE.ShapeGeometry(archShape(2.2, 3.3)), []);
  const floors = Math.max(1, Math.floor(h / 3.2));
  const windows = [];
  for (let fl = 1; fl < floors + 1; fl++) {
    for (const x of [-w * 0.3, w * 0.3]) if (fl * 3 + 0.5 < h - 0.8) windows.push([x, fl * 3 + 0.3]);
  }
  return (
    <group position={f.position} rotation-y={f.rotY}>
      {/* plaster body */}
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#e6dfd2" roughness={0.95} emissive="#2a2418" emissiveIntensity={0.35} />
      </mesh>
      {/* rooftop parapet + dome (koubba) */}
      <mesh position={[0, h + 0.35, 0]}>
        <boxGeometry args={[w + 0.2, 0.7, d + 0.2]} />
        <meshStandardMaterial color="#efe8dc" roughness={0.95} emissive="#2a2418" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[w * 0.22, h + 0.7, -d * 0.15]}>
        <sphereGeometry args={[1.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f3efe6" roughness={0.9} emissive="#2a2418" emissiveIntensity={0.3} />
      </mesh>
      {/* blue arched door (Sidi Bou Said) with neon outline */}
      <mesh geometry={archFrame} position={[0, 0, front + 0.02]}>
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      <mesh geometry={arch} position={[0, 0, front + 0.04]}>
        <meshStandardMaterial color="#1f56b3" roughness={0.6} emissive="#0b2a66" emissiveIntensity={0.6} />
      </mesh>
      {/* door studs */}
      {[0.6, 1.2, 1.8].map((y) => (
        <mesh key={y} position={[0, y, front + 0.07]}>
          <boxGeometry args={[1.2, 0.05, 0.03]} />
          <meshStandardMaterial color="#d7c48a" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* windows with blue shutters and warm light */}
      {windows.map(([x, y], i) => (
        <group key={i} position={[x, y, front + 0.03]}>
          <mesh>
            <planeGeometry args={[0.9, 1.2]} />
            <meshBasicMaterial color={i % 3 ? "#ffd59a" : "#2b2416"} toneMapped={false} />
          </mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.62, 0, 0.03]}>
              <boxGeometry args={[0.32, 1.25, 0.05]} />
              <meshStandardMaterial color="#1f56b3" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      {/* wooden mashrabiya balcony */}
      {h > 6.5 && (
        <group position={[0, 4.4, front + 0.55]}>
          <mesh>
            <boxGeometry args={[2.4, 1.6, 1]} />
            <meshStandardMaterial color="#6b4a2c" roughness={0.8} />
          </mesh>
          {[-0.8, -0.4, 0, 0.4, 0.8].map((x) => (
            <mesh key={x} position={[x, 0, 0.51]}>
              <boxGeometry args={[0.05, 1.5, 0.02]} />
              <meshBasicMaterial color="#ffb55e" toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}
      {/* neon string lights along the roofline */}
      {Array.from({ length: Math.round(w * 1.2) }, (_, i) => (
        <mesh key={i} position={[-w / 2 + (i + 0.5) * (w / Math.round(w * 1.2)), h - 0.4 - Math.sin((i / Math.round(w * 1.2)) * Math.PI) * 0.4, front + 0.15]}>
          <sphereGeometry args={[0.08, 6, 6]} />
          <meshBasicMaterial color={i % 2 ? accent : [3, 2.2, 1]} toneMapped={false} />
        </mesh>
      ))}
      {/* neon base strip */}
      <mesh position={[0, 0.15, front + 0.05]}>
        <boxGeometry args={[w, 0.06, 0.04]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Modern tower: stepped tiers, neon strips, rooftop gear. */
function Modern({ f }) {
  const [w, h, d] = f.size;
  const tiers = useMemo(() => tiersFor(h), [h]);
  const accent = useMemo(() => new THREE.Color(f.accent).multiplyScalar(2.2), [f.accent]);
  const top = tiers.at(-1);
  return (
    <group position={f.position} rotation-y={f.rotY}>
      {tiers.map((tr, i) => (
        <group key={i}>
          <Tier w={w * tr.s} h={tr.h} d={d * tr.s} y={tr.y} glow={0.7} color="#d8dbe3" />
          <mesh position={[0, tr.y + tr.h, 0]}>
            <boxGeometry args={[w * tr.s + 0.3, 0.3, d * tr.s + 0.3]} />
            <meshStandardMaterial color="#1b1e27" />
          </mesh>
        </group>
      ))}
      {/* vertical neon ribs on the facade */}
      {[-w / 2 + 0.1, w / 2 - 0.1].map((x) => (
        <mesh key={x} position={[x, tiers[0].h / 2, d / 2 + 0.05]}>
          <boxGeometry args={[0.08, tiers[0].h, 0.05]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>
      ))}
      {/* ground floor shop glow */}
      <mesh position={[0, 1.5, d / 2 + 0.03]}>
        <planeGeometry args={[w * 0.9, 2.8]} />
        <meshStandardMaterial color="#0c1018" emissive={f.accent} emissiveIntensity={0.25} metalness={0.8} roughness={0.2} />
      </mesh>
      <Rooftop w={w * top.s} d={d * top.s} y={top.y + top.h + 0.15} seed={w * h} />
    </group>
  );
}

export default function Fillers() {
  return FILLERS.map((f, i) => (f.style === "medina" ? <Medina key={i} f={f} /> : <Modern key={i} f={f} />));
}
