// Flying Tunisian traffic: yellow taxis and white louages (red stripe) hovering on thrusters instead of wheels.
// They fly in lanes along the avenue and climb over the museum tower at the end.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMuseum } from "../state";

function signTexture(lines, bg, fg) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 96);
  g.fillStyle = fg;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "900 36px Orbitron, 'Segoe UI', Tahoma, sans-serif";
  g.fillText(lines[0], 128, 30, 240);
  g.font = "700 34px 'Segoe UI', Tahoma, 'Arial', sans-serif";
  g.fillText(lines[1], 128, 70, 240);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Glowing hover thrusters (instead of wheels). */
function Thrusters({ w, l, y }) {
  return [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) => (
      <group key={`${sx}${sz}`} position={[sx * (w / 2 - 0.25), y, sz * (l / 2 - 0.7)]}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.38, 0.32, 0.18, 16]} />
          <meshStandardMaterial color="#2a2e38" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.1, 0]}>
          <circleGeometry args={[0.3, 16]} />
          <meshBasicMaterial color={[0.4, 2.4, 3.2]} toneMapped={false} />
        </mesh>
      </group>
    )),
  );
}

function Lights({ w, l, y }) {
  return (
    <>
      {[-1, 1].map((sx) => (
        <mesh key={`h${sx}`} position={[sx * (w / 2 - 0.35), y, l / 2 + 0.01]}>
          <planeGeometry args={[0.45, 0.2]} />
          <meshBasicMaterial color={[3, 3, 2.6]} toneMapped={false} />
        </mesh>
      ))}
      {[-1, 1].map((sx) => (
        <mesh key={`t${sx}`} position={[sx * (w / 2 - 0.35), y, -l / 2 - 0.01]} rotation-y={Math.PI}>
          <planeGeometry args={[0.45, 0.18]} />
          <meshBasicMaterial color={[3, 0.2, 0.2]} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

/** Tunisian yellow taxi (faces +Z). */
function Taxi({ sign }) {
  return (
    <group>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.8, 0.7, 4.2]} />
        <meshStandardMaterial color="#ffcc00" metalness={0.35} roughness={0.35} emissive="#ffb400" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 1.08, -0.2]}>
        <boxGeometry args={[1.62, 0.6, 2.2]} />
        <meshStandardMaterial color="#10141c" metalness={0.9} roughness={0.1} emissive="#1d3550" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 1.48, -0.2]}>
        <boxGeometry args={[0.9, 0.3, 0.35]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
      {/* checker band */}
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[1.82, 0.1, 4.0]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <Lights w={1.8} l={4.2} y={0.5} />
      <Thrusters w={1.8} l={4.2} y={0.02} />
    </group>
  );
}

/** Tunisian louage: white minibus with the red stripe (faces +Z). */
function Louage({ sign }) {
  return (
    <group>
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[2, 1.7, 5.2]} />
        <meshStandardMaterial color="#eef0f3" metalness={0.3} roughness={0.4} emissive="#2a2d33" emissiveIntensity={0.35} />
      </mesh>
      {/* red stripe */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 1.01, 0.75, 0]}>
          <boxGeometry args={[0.02, 0.28, 5.1]} />
          <meshStandardMaterial color="#d4161c" emissive="#7a0a0d" emissiveIntensity={0.6} />
        </mesh>
      ))}
      {/* window strip */}
      {[-1, 1].map((sx) => (
        <mesh key={`w${sx}`} position={[sx * 1.01, 1.35, -0.2]}>
          <boxGeometry args={[0.02, 0.55, 4.2]} />
          <meshStandardMaterial color="#10141c" metalness={0.9} roughness={0.1} emissive="#1d3550" emissiveIntensity={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 1.35, 2.61]}>
        <planeGeometry args={[1.8, 0.6]} />
        <meshStandardMaterial color="#10141c" metalness={0.9} roughness={0.1} emissive="#1d3550" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 1.98, 1.6]}>
        <boxGeometry args={[1.1, 0.36, 0.4]} />
        <meshBasicMaterial map={sign} toneMapped={false} />
      </mesh>
      <Lights w={2} l={5.2} y={0.55} />
      <Thrusters w={2} l={5.2} y={0.05} />
    </group>
  );
}

// Lanes along the avenue (z): dir -1 = toward the tower.
const LANES = [
  { x: -3.4, y: 4.6, dir: -1, speed: 12 },
  { x: 3.4, y: 4.6, dir: 1, speed: 11 },
  { x: -1.6, y: 12, dir: 1, speed: 16 },
  { x: 1.6, y: 12.5, dir: -1, speed: 15 },
];
const Z_MIN = -80;
const Z_MAX = 100;
const SPAN = Z_MAX - Z_MIN;
/** Height along the avenue: vehicles climb to clear the museum tower at the end. */
const liftAt = (z) => Math.max(0, -18 - z) * 1.4;

export default function Traffic() {
  const { reduced } = useMuseum();
  const signs = useMemo(
    () => ({
      taxi: signTexture(["TAXI", "تاكسي"], "#111", "#ffd21a"),
      louage: signTexture(["LOUAGE", "لواج"], "#c8101a", "#ffffff"),
    }),
    [],
  );
  const vehicles = useMemo(() => {
    const out = [];
    LANES.forEach((lane, li) => {
      for (let i = 0; i < 3; i++) out.push({ lane, offset: (i / 3) * SPAN + li * 17, kind: (i + li) % 3 === 0 ? "louage" : "taxi" });
    });
    return out;
  }, []);
  const refs = useRef([]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const rocket = useRef();

  const place = (obj, v, t) => {
    const { lane } = v;
    const s = (v.offset + t * lane.speed) % SPAN;
    const z = lane.dir < 0 ? Z_MAX - s : Z_MIN + s;
    const bob = reduced ? 0 : Math.sin(t * 2 + v.offset) * 0.15;
    obj.position.set(lane.x, lane.y + liftAt(z) + bob, z);
    const z2 = z + lane.dir * 0.8;
    tmp.set(lane.x, lane.y + liftAt(z2) + bob, z2);
    obj.lookAt(tmp);
  };

  useFrame(({ clock }) => {
    const t = reduced ? 0 : clock.elapsedTime;
    vehicles.forEach((v, i) => refs.current[i] && place(refs.current[i], v, t));
    if (rocket.current) {
      const a = t * 0.35;
      rocket.current.position.set(Math.cos(a) * 9, 30 + Math.sin(a * 2) * 1.5, 4 + Math.sin(a) * 26);
      rocket.current.rotation.set(0, -a, Math.PI / 2.4);
    }
  });

  return (
    <>
      {vehicles.map((v, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)}>
          {v.kind === "taxi" ? <Taxi sign={signs.taxi} /> : <Louage sign={signs.louage} />}
        </group>
      ))}
      {/* the Apollo-style rocket keeps circling high above the avenue */}
      <group ref={rocket}>
        <mesh>
          <cylinderGeometry args={[0.45, 0.45, 2.2, 12]} />
          <meshStandardMaterial color="#e9eef5" metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <coneGeometry args={[0.45, 0.9, 12]} />
          <meshStandardMaterial color="#ff3b4e" />
        </mesh>
        <mesh position={[0, -1.5, 0]}>
          <coneGeometry args={[0.35, 1.2, 10]} />
          <meshBasicMaterial color={[4, 1.6, 0.2]} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}
