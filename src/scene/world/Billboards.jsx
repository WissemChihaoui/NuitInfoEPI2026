// Billboards on the facades: paper posters (2006), LED screens (2026), flickering holograms (2046).
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMuseum } from "../../state/MuseumProvider";

// [x, y, z, facing]: +1 = toward +x, -1 = toward -x, 0 = toward +z
const SPOTS = [
  [-10.85, 13, -5, 1],
  [10.85, 15, -10, -1],
  [-10.85, 17, -27, 1],
  [11.2, 11, 22, -1],
  [0, 35, -40, 0],
  [-11.2, 13, 24, 1],
];

function adTexture({ text, sub, color }, style) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  const poster = style === "poster";
  g.fillStyle = poster ? "#efe6d0" : "rgba(5,6,15,0.9)";
  g.fillRect(0, 0, 512, 256);
  if (poster) {
    // printed poster: coloured band, ink text, a little wear
    g.fillStyle = color;
    g.fillRect(0, 0, 512, 70);
    for (let i = 0; i < 300; i++) {
      g.fillStyle = "rgba(90,70,40,0.06)";
      g.fillRect(Math.random() * 512, Math.random() * 256, 3, 3);
    }
  } else {
    g.strokeStyle = color;
    g.lineWidth = 8;
    g.strokeRect(8, 8, 496, 240);
    g.shadowColor = color;
    g.shadowBlur = style === "hologram" ? 24 : 10;
  }
  g.textAlign = "center";
  g.fillStyle = poster ? "#1d1d1d" : "#ffffff";
  g.font = "900 58px Orbitron, 'Segoe UI', Tahoma, sans-serif";
  g.fillText(text, 256, poster ? 150 : 120, 470);
  g.fillStyle = poster ? "#3a3a3a" : color;
  g.font = "700 26px Orbitron, 'Segoe UI', Tahoma, sans-serif";
  g.fillText(sub, 256, poster ? 205 : 180, 470);
  if (style === "hologram") {
    g.shadowBlur = 0;
    g.fillStyle = "rgba(0,0,0,0.25)";
    for (let y = 0; y < 256; y += 4) g.fillRect(0, y, 512, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function Billboards() {
  const { theme, lang, reduced } = useMuseum();
  const { style, items } = theme.billboards;
  const textures = useMemo(() => items[lang].map((ad) => adTexture(ad, style)), [items, lang, style]);
  const mats = useRef([]);

  useFrame(({ clock }) => {
    if (style !== "hologram") return;
    const t = clock.elapsedTime;
    mats.current.forEach((m, i) => m && (m.opacity = reduced ? 0.9 : Math.sin(t * 7 + i * 3) > 0.97 ? 0.35 : 0.9 + Math.sin(t * 2 + i) * 0.05));
  });

  const scale = theme.city.heightScale; // posters sit lower on the shorter 2006 buildings
  return SPOTS.map(([x, y, z, f], i) => (
    <mesh key={i} position={[x, Math.max(6, y * scale), z]} rotation-y={f === 0 ? 0 : (f * Math.PI) / 2}>
      <planeGeometry args={f === 0 ? [16, 8] : [8, 4]} />
      {style === "poster" ? (
        <meshStandardMaterial map={textures[i]} roughness={0.9} emissive="#ffffff" emissiveMap={textures[i]} emissiveIntensity={0.25} />
      ) : (
        <meshBasicMaterial ref={(el) => (mats.current[i] = el)} map={textures[i]} toneMapped={false} transparent opacity={0.92} depthWrite={false} />
      )}
    </mesh>
  ));
}
