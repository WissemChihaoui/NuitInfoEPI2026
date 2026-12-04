// Background city behind the street walls: two side bands + one band behind the tower. It grows with the era.
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useMuseum } from "../../state/MuseumProvider";
import { windowsTexture } from "./textures";

const rand = (a, b) => a + Math.random() * (b - a);

function Layer({ count, height, tint, glow, seed }) {
  const ref = useRef();
  const tex = useMemo(() => windowsTexture(12, 48), []);
  const items = useMemo(() => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const band = (i + seed) % 3;
      const side = band < 2;
      out.push({
        x: side ? (band ? 1 : -1) * rand(27, 75) : rand(-70, 70),
        z: side ? rand(-70, 80) : rand(-110, -55),
        w: rand(6, 12),
        d: rand(6, 12),
        h: rand(height[0], height[1]),
      });
    }
    return out;
  }, [count, height, seed]);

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
      <meshStandardMaterial color="#070812" roughness={0.8} emissive={tint} emissiveMap={tex} emissiveIntensity={glow} />
    </instancedMesh>
  );
}

export default function Skyline() {
  const { theme } = useMuseum();
  const { height, glow, tints } = theme.city.skyline;
  return tints.map((tint, i) => <Layer key={i} count={34} height={height} tint={tint} glow={glow} seed={i} />);
}
