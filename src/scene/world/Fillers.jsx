// Decorative street-wall buildings (not enterable): timeless medina houses and modern towers that grow with the city.
import { useMemo } from "react";
import * as THREE from "three";
import { FILLERS } from "../../data/places";
import { useMuseum } from "../../state/MuseumProvider";
import { Rooftop, Tier, neonColor, tiersFor } from "./parts";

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

const PLASTER = { color: "#e6dfd2", roughness: 0.95, emissive: "#2a2418", emissiveIntensity: 0.35 };
const BLUE = "#1f56b3";

/** Light colour of string lights / door outline per era style. */
const lightColor = (style, accent) => (style === "neon" ? neonColor(accent, 2.2) : style === "led" ? neonColor("#e8f4ff", 1.6) : neonColor("#ffc070", 1.6));

/** White plaster house: blue arched door (Sidi Bou Said), blue shutters, mashrabiya balcony, dome, string lights. */
function Medina({ f, lights }) {
  const [w, h, d] = f.size;
  const front = d / 2;
  const glow = useMemo(() => lightColor(lights, f.accent), [lights, f.accent]);
  const [arch, archFrame] = useMemo(() => [new THREE.ShapeGeometry(archShape(1.8, 3)), new THREE.ShapeGeometry(archShape(2.2, 3.3))], []);
  const windows = [];
  for (let y = 3.3; y < h - 1; y += 3) windows.push([-w * 0.3, y], [w * 0.3, y]);
  const bulbs = Math.round(w * 1.2);

  return (
    <group position={f.position} rotation-y={f.rotY}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial {...PLASTER} />
      </mesh>
      <mesh position={[0, h + 0.35, 0]}>
        <boxGeometry args={[w + 0.2, 0.7, d + 0.2]} />
        <meshStandardMaterial {...PLASTER} color="#efe8dc" />
      </mesh>
      <mesh position={[w * 0.22, h + 0.7, -d * 0.15]}>
        <sphereGeometry args={[1.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial {...PLASTER} color="#f3efe6" />
      </mesh>
      {/* arched door: outline lit in every era (lantern, LED, neon) */}
      <mesh geometry={archFrame} position={[0, 0, front + 0.02]}>
        <meshBasicMaterial color={glow} toneMapped={false} />
      </mesh>
      <mesh geometry={arch} position={[0, 0, front + 0.04]}>
        <meshStandardMaterial color={BLUE} roughness={0.6} emissive="#0b2a66" emissiveIntensity={0.6} />
      </mesh>
      {[0.6, 1.2, 1.8].map((y) => (
        <mesh key={y} position={[0, y, front + 0.07]}>
          <boxGeometry args={[1.2, 0.05, 0.03]} />
          <meshStandardMaterial color="#d7c48a" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {windows.map(([x, y], i) => (
        <group key={i} position={[x, y, front + 0.03]}>
          <mesh>
            <planeGeometry args={[0.9, 1.2]} />
            <meshBasicMaterial color={i % 3 ? "#ffd59a" : "#2b2416"} toneMapped={false} />
          </mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 0.62, 0, 0.03]}>
              <boxGeometry args={[0.32, 1.25, 0.05]} />
              <meshStandardMaterial color={BLUE} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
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
      {Array.from({ length: bulbs }, (_, i) => (
        <mesh key={i} position={[-w / 2 + (i + 0.5) * (w / bulbs), h - 0.4 - Math.sin((i / bulbs) * Math.PI) * 0.4, front + 0.15]}>
          <sphereGeometry args={[0.08, 6, 6]} />
          <meshBasicMaterial color={i % 2 || lights !== "neon" ? glow : [3, 2.2, 1]} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Modern tower: grows taller era after era; neon ribs only when the era has neon. */
function Modern({ f, city }) {
  const [w, baseH, d] = f.size;
  const h = Math.max(6, baseH * city.heightScale);
  const tiers = useMemo(() => tiersFor(h), [h]);
  const top = tiers.at(-1);
  const rib = useMemo(() => neonColor(f.accent, 2.2 * city.neon), [f.accent, city.neon]);
  return (
    <group position={f.position} rotation-y={f.rotY}>
      {tiers.map((tr, i) => (
        <group key={i}>
          <Tier w={w * tr.s} h={tr.h} d={d * tr.s} y={tr.y} tint={city.windowTint} glow={city.windowGlow * 0.85} color="#d8dbe3" />
          <mesh position={[0, tr.y + tr.h, 0]}>
            <boxGeometry args={[w * tr.s + 0.3, 0.3, d * tr.s + 0.3]} />
            <meshStandardMaterial color="#1b1e27" />
          </mesh>
        </group>
      ))}
      {city.neon > 0 &&
        [-w / 2 + 0.1, w / 2 - 0.1].map((x) => (
          <mesh key={x} position={[x, tiers[0].h / 2, d / 2 + 0.05]}>
            <boxGeometry args={[0.08, tiers[0].h, 0.05]} />
            <meshBasicMaterial color={rib} toneMapped={false} />
          </mesh>
        ))}
      <mesh position={[0, 1.5, d / 2 + 0.03]}>
        <planeGeometry args={[w * 0.9, 2.8]} />
        <meshStandardMaterial color="#0c1018" emissive={city.neon ? f.accent : "#ffcf8a"} emissiveIntensity={0.25} metalness={0.8} roughness={0.2} />
      </mesh>
      <Rooftop w={w * top.s} d={d * top.s} y={top.y + top.h + 0.15} kind={city.rooftop} seed={w * baseH} />
    </group>
  );
}

export default function Fillers() {
  const { theme } = useMuseum();
  return FILLERS.map((f, i) => (f.style === "medina" ? <Medina key={i} f={f} lights={theme.fillerLights} /> : <Modern key={i} f={f} city={theme.city} />));
}
