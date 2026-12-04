// Sky and weather of the era: stars, moon, rain.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { useMuseum } from "../../state/MuseumProvider";

/** Falling rain streaks (one LineSegments draw call). */
function Rain({ count }) {
  const { reduced } = useMuseum();
  const ref = useRef();
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 6);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 110;
      const y = Math.random() * 45;
      const z = (Math.random() - 0.5) * 120 + 5;
      positions.set([x, y, z, x - 0.08, y - 0.9, z], i * 6);
      speeds[i] = 28 + Math.random() * 16;
    }
    return { positions, speeds };
  }, [count]);

  useFrame((_, dt) => {
    if (reduced || !ref.current) return;
    const a = ref.current.geometry.attributes.position.array;
    const step = Math.min(dt, 0.05);
    for (let i = 0; i < count; i++) {
      const o = i * 6;
      const dy = speeds[i] * step;
      a[o + 1] -= dy;
      a[o + 4] -= dy;
      if (a[o + 4] < 0) {
        a[o + 1] = 40 + Math.random() * 5;
        a[o + 4] = a[o + 1] - 0.9;
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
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

export default function Sky({ quality }) {
  const { theme } = useMuseum();
  const { sky, weather } = theme;
  const rain = Math.round(weather.rain * (quality ? 1 : 0.4));
  return (
    <>
      <Stars radius={150} depth={40} count={sky.stars} factor={4} saturation={0.4} fade speed={0.5} />
      {sky.moon && (
        <mesh position={[-60, 70, -140]}>
          <sphereGeometry args={[6, 32, 32]} />
          <meshBasicMaterial color={[1.6, 1.55, 1.4]} toneMapped={false} />
        </mesh>
      )}
      {rain > 0 && <Rain key={rain} count={rain} />}
    </>
  );
}
