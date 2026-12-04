// Cyberpunk atmosphere: neon rain, wet reflective street, holographic billboards, street lamps.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMuseum } from "../state";

/** Falling rain streaks (one LineSegments draw call). */
export function Rain({ count = 1800 }) {
  const { reduced } = useMuseum();
  const ref = useRef();
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 6);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 110;
      const y = Math.random() * 45;
      const z = (Math.random() - 0.5) * 90;
      positions.set([x, y, z, x - 0.08, y - 0.9, z], i * 6);
      speeds[i] = 28 + Math.random() * 16;
    }
    return { positions, speeds };
  }, [count]);

  useFrame((_, dt) => {
    if (reduced || !ref.current) return;
    const p = ref.current.geometry.attributes.position;
    const a = p.array;
    const step = Math.min(dt, 0.05);
    for (let i = 0; i < count; i++) {
      const o = i * 6;
      const dy = speeds[i] * step;
      a[o + 1] -= dy;
      a[o + 4] -= dy;
      if (a[o + 4] < 0) {
        const y = 40 + Math.random() * 5;
        a[o + 1] = y;
        a[o + 4] = y - 0.9;
      }
    }
    p.needsUpdate = true;
  });

  return (
    <lineSegments ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#7fdcff" transparent opacity={0.28} depthWrite={false} />
    </lineSegments>
  );
}

const ADS = {
  fr: [
    { text: "MARS 2041", sub: "PREMIERS PAS HUMAINS", color: "#ff2bd6" },
    { text: "RÉSEAU 100 %", sub: "ÉNERGIE RENOUVELABLE", color: "#45f882" },
    { text: "OCÉANS +30 %", sub: "BIODIVERSITÉ RETROUVÉE", color: "#00f0ff" },
    { text: "MUSÉE 2046", sub: "ENTRÉE LIBRE · OUVERT À TOUS", color: "#ffb020" },
    { text: "200 LANGUES", sub: "TRADUCTION INSTANTANÉE", color: "#9d5cff" },
    { text: "TUNIS 2046", sub: "تونس · VILLE OUVERTE", color: "#ff2bd6" },
  ],
  en: [
    { text: "MARS 2041", sub: "FIRST HUMAN STEPS", color: "#ff2bd6" },
    { text: "GRID 100%", sub: "RENEWABLE ENERGY", color: "#45f882" },
    { text: "OCEANS +30%", sub: "BIODIVERSITY RESTORED", color: "#00f0ff" },
    { text: "MUSEUM 2046", sub: "FREE ENTRY · OPEN TO ALL", color: "#ffb020" },
    { text: "200 LANGUAGES", sub: "INSTANT TRANSLATION", color: "#9d5cff" },
    { text: "TUNIS 2046", sub: "تونس · OPEN CITY", color: "#ff2bd6" },
  ],
};
// [x, y, z, facing]: +1 = toward +x, -1 = toward -x, 0 = toward +z
const AD_SPOTS = [
  [-10.85, 13, -5, 1],
  [10.85, 15, -10, -1],
  [-10.85, 17, -27, 1],
  [11.2, 11, 22, -1],
  [0, 35, -40, 0],
  [-11.2, 13, 24, 1],
];

function adTexture({ text, sub, color }) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "rgba(5,6,15,0.85)";
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = color;
  g.lineWidth = 8;
  g.strokeRect(8, 8, 496, 240);
  g.shadowColor = color;
  g.shadowBlur = 24;
  g.fillStyle = "#fff";
  g.font = "900 64px Orbitron, system-ui, sans-serif";
  g.textAlign = "center";
  g.fillText(text, 256, 120, 470);
  g.shadowBlur = 12;
  g.fillStyle = color;
  g.font = "700 28px Orbitron, 'Segoe UI', Tahoma, sans-serif";
  g.fillText(sub, 256, 180, 470);
  // scanlines
  g.shadowBlur = 0;
  g.fillStyle = "rgba(0,0,0,0.25)";
  for (let y = 0; y < 256; y += 4) g.fillRect(0, y, 512, 1);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Floating holographic adverts for 2046 achievements (fiction), with flicker. */
export function Billboards() {
  const { lang, reduced } = useMuseum();
  const textures = useMemo(() => ADS[lang].map(adTexture), [lang]);
  const mats = useRef([]);
  const groups = useRef([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    mats.current.forEach((m, i) => {
      if (!m) return;
      const flicker = reduced ? 1 : Math.sin(t * 7 + i * 3) > 0.97 ? 0.35 : 0.9 + Math.sin(t * 2 + i) * 0.05;
      m.opacity = flicker;
    });
    groups.current.forEach((g, i) => g && !reduced && (g.position.y = AD_SPOTS[i][1] + Math.sin(t * 0.6 + i) * 0.15));
  });

  return AD_SPOTS.map(([x, y, z, f], i) => (
    <group key={i} ref={(el) => (groups.current[i] = el)} position={[x, y, z]} rotation-y={f === 0 ? 0 : (f * Math.PI) / 2}>
      <mesh>
        <planeGeometry args={f === 0 ? [16, 8] : [8, 4]} />
        <meshBasicMaterial ref={(el) => (mats.current[i] = el)} map={textures[i]} transparent opacity={0.9} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  ));
}
