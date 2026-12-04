// Third-person explorer: neon avatar, keyboard movement (WASD / ZQSD / arrows, Shift to run),
// collisions with buildings, door detection (E / Enter to go in) and a smooth follow camera.
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FILLERS, HOLO as HOLO_POS, PLACES, STREET, byId, facing } from "../data/places";
import { useMuseum } from "../state";
import { player } from "./playerState";

const RADIUS = 0.6; // avatar collision radius
const WALK = 7;
const RUN = 13;
const TURN = 2.6;
const BOUNDS = { minX: -STREET.halfWalk + 0.4, maxX: STREET.halfWalk - 0.4, minZ: STREET.zEnd - 0.5, maxZ: STREET.zStart };
const HOLO = HOLO_POS;
const DOOR_RANGE = 3.4;

// Building footprints in local space (rotation about Y) — precomputed once (enterable places + street-wall fillers).
const footprint = (p) => {
  const { rotY, dx, dz } = facing(p);
  const [w, , d] = p.size;
  return {
    id: p.id,
    x: p.position[0],
    z: p.position[2],
    cos: Math.cos(rotY),
    sin: Math.sin(rotY),
    hw: w / 2 + RADIUS,
    hd: d / 2 + RADIUS,
    door: { x: p.position[0] + dx * (d / 2 + 1.2), z: p.position[2] + dz * (d / 2 + 1.2) },
    dir: { x: dx, z: dz },
  };
};
const BOXES = PLACES.map(footprint);
const WALLS = [...BOXES, ...FILLERS.map((f, i) => footprint({ ...f, id: `filler-${i}` }))];

function blocked(x, z) {
  if (x < BOUNDS.minX || x > BOUNDS.maxX || z < BOUNDS.minZ || z > BOUNDS.maxZ) return true;
  if (Math.hypot(x - HOLO.x, z - HOLO.z) < HOLO.r + RADIUS) return true;
  for (const b of WALLS) {
    const ox = x - b.x;
    const oz = z - b.z;
    // world → local (inverse rotation about Y)
    const lx = ox * b.cos - oz * b.sin;
    const lz = ox * b.sin + oz * b.cos;
    if (Math.abs(lx) < b.hw && Math.abs(lz) < b.hd) return true;
  }
  return false;
}

const MOVE_KEYS = {
  KeyW: "f", ArrowUp: "f",
  KeyS: "b", ArrowDown: "b",
  KeyA: "l", ArrowLeft: "l",
  KeyD: "r", ArrowRight: "r",
  ShiftLeft: "run", ShiftRight: "run",
};

/**
 * Explorer in Tunisian clothes, 2046 edition (faces +Z): cream jebba with gold embroidery and a neon trim,
 * red chéchia with its black tassel, yellow balgha slippers — and a cyber visor.
 */
function Avatar({ legL, legR, armL, armR, body }) {
  const neon = useMemo(() => new THREE.Color("#00f0ff").multiplyScalar(2.5), []);
  const pink = useMemo(() => new THREE.Color("#ff2bd6").multiplyScalar(2.5), []);
  const cloth = { color: "#efe6d2", roughness: 0.92 };
  const gold = { color: "#d9a93a", metalness: 0.8, roughness: 0.3 };
  const skin = { color: "#c58b62", roughness: 0.7 };
  return (
    <group>
      {/* legs + balgha slippers (mostly hidden under the jebba) */}
      {[
        [legL, -0.15],
        [legR, 0.15],
      ].map(([ref, x]) => (
        <group key={x} ref={ref} position={[x, 0.55, 0]}>
          <mesh position={[0, -0.25, 0]}>
            <capsuleGeometry args={[0.09, 0.4, 4, 8]} />
            <meshStandardMaterial {...cloth} color="#d8ccb2" />
          </mesh>
          <mesh position={[0, -0.5, 0.08]}>
            <boxGeometry args={[0.2, 0.09, 0.4]} />
            <meshStandardMaterial color="#e8c25a" roughness={0.5} />
          </mesh>
        </group>
      ))}
      <group ref={body}>
        {/* jebba: long robe flaring to the ankles */}
        <mesh position={[0, 1.05, 0]}>
          <cylinderGeometry args={[0.34, 0.58, 1.55, 20]} />
          <meshStandardMaterial {...cloth} />
        </mesh>
        {/* shoulders */}
        <mesh position={[0, 1.82, 0]}>
          <sphereGeometry args={[0.4, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial {...cloth} />
        </mesh>
        {/* gold embroidery: hem, collar, front placket */}
        <mesh position={[0, 0.34, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.575, 0.035, 8, 32]} />
          <meshStandardMaterial {...gold} />
        </mesh>
        <mesh position={[0, 1.83, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.16, 0.03, 8, 24]} />
          <meshStandardMaterial {...gold} />
        </mesh>
        <mesh position={[0, 1.2, 0.47]} rotation-x={-0.16}>
          <boxGeometry args={[0.07, 1.2, 0.02]} />
          <meshStandardMaterial {...gold} />
        </mesh>
        {/* 2046 touch: thin neon line along the embroidery */}
        <mesh position={[0, 0.42, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.56, 0.012, 6, 32]} />
          <meshBasicMaterial color={neon} toneMapped={false} />
        </mesh>
        {/* head */}
        <mesh position={[0, 2.18, 0]}>
          <sphereGeometry args={[0.27, 18, 18]} />
          <meshStandardMaterial {...skin} />
        </mesh>
        {/* cyber visor */}
        <mesh position={[0, 2.2, 0.2]}>
          <boxGeometry args={[0.42, 0.09, 0.12]} />
          <meshBasicMaterial color={pink} toneMapped={false} />
        </mesh>
        {/* red chéchia + black tassel */}
        <mesh position={[0, 2.46, 0]}>
          <cylinderGeometry args={[0.25, 0.28, 0.3, 24]} />
          <meshStandardMaterial color="#b3121c" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.62, -0.05]} rotation-x={0.9}>
          <cylinderGeometry args={[0.02, 0.05, 0.32, 8]} />
          <meshStandardMaterial color="#111" roughness={0.6} />
        </mesh>
        {/* sleeves + hands */}
        {[
          [armL, -0.44],
          [armR, 0.44],
        ].map(([ref, x]) => (
          <group key={x} ref={ref} position={[x, 1.78, 0]}>
            <mesh position={[0, -0.36, 0]}>
              <cylinderGeometry args={[0.1, 0.17, 0.72, 10]} />
              <meshStandardMaterial {...cloth} />
            </mesh>
            <mesh position={[0, -0.36, 0]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.17, 0.02, 6, 16]} />
              <meshStandardMaterial {...gold} />
            </mesh>
            <mesh position={[0, -0.78, 0]}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshStandardMaterial {...skin} />
            </mesh>
          </group>
        ))}
      </group>
      {/* ground glow */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, 0]}>
        <ringGeometry args={[0.62, 0.8, 32]} />
        <meshBasicMaterial color={neon} toneMapped={false} transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

export default function Player() {
  const { camera } = useThree();
  const { room, entering, help, enter, setNearDoor, setFocused, reduced } = useMuseum();
  const root = useRef();
  const parts = { legL: useRef(), legR: useRef(), armL: useRef(), armR: useRef(), body: useRef() };
  const keys = useRef({});
  const near = useRef(null);
  const phase = useRef(0);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const camLook = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const blockedInput = useRef(false);
  blockedInput.current = !!(room || entering || help);

  // Keyboard input (by physical key: WASD = ZQSD on AZERTY).
  useEffect(() => {
    const typing = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
    const down = (e) => {
      if (blockedInput.current || typing() || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = MOVE_KEYS[e.code];
      if (k) {
        keys.current[k] = true;
        if (k !== "run") e.preventDefault();
        return;
      }
      if ((e.code === "KeyE" || e.key === "Enter") && near.current && document.activeElement?.tagName !== "A" && document.activeElement?.tagName !== "BUTTON") {
        e.preventDefault();
        enter(near.current);
      }
    };
    const up = (e) => {
      const k = MOVE_KEYS[e.code];
      if (k) keys.current[k] = false;
    };
    const clear = () => (keys.current = {});
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [enter]);

  // Reset held keys when a room / dialog opens.
  useEffect(() => {
    if (room || entering || help) keys.current = {};
  }, [room, entering, help]);

  // Initial camera placement behind the avatar.
  useEffect(() => {
    camPos.set(player.x - Math.sin(player.heading) * 9, 5, player.z - Math.cos(player.heading) * 9);
    camera.position.copy(camPos);
    camLook.set(player.x, 1.6, player.z);
    camera.lookAt(camLook);
  }, [camera, camPos, camLook]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const k = keys.current;

    // --- movement ---
    if (!blockedInput.current) {
      if (k.l) player.heading += TURN * dt;
      if (k.r) player.heading -= TURN * dt;
      const dir = (k.f ? 1 : 0) - (k.b ? 0.6 : 0);
      player.moving = dir !== 0;
      if (dir) {
        const speed = (k.run ? RUN : WALK) * dir;
        const nx = player.x + Math.sin(player.heading) * speed * dt;
        const nz = player.z + Math.cos(player.heading) * speed * dt;
        if (!blocked(nx, nz)) {
          player.x = nx;
          player.z = nz;
        } else if (!blocked(nx, player.z)) player.x = nx; // slide along walls
        else if (!blocked(player.x, nz)) player.z = nz;
      }
    } else player.moving = false;

    // --- avatar transform + walk cycle ---
    if (root.current) {
      root.current.visible = !entering; // don't let the camera dive through the avatar
      root.current.position.set(player.x, Math.abs(player.x) > STREET.halfRoad ? 0.2 : 0, player.z);
      root.current.rotation.y = player.heading;
      const swingSpeed = k.run ? 14 : 9;
      phase.current = player.moving && !reduced ? phase.current + dt * swingSpeed : phase.current * 0.85;
      const s = Math.sin(phase.current) * 0.5;
      parts.legL.current.rotation.x = s;
      parts.legR.current.rotation.x = -s;
      parts.armL.current.rotation.x = -s * 0.7;
      parts.armR.current.rotation.x = s * 0.7;
      parts.body.current.position.y = player.moving && !reduced ? Math.abs(Math.cos(phase.current)) * 0.05 : 0;
      parts.body.current.rotation.z = player.moving && !reduced ? Math.sin(phase.current) * 0.03 : 0; // robe sway
    }

    // --- door detection ---
    let found = null;
    for (const b of BOXES) {
      if (Math.hypot(player.x - b.door.x, player.z - b.door.z) < DOOR_RANGE) found = b.id;
    }
    if (found !== near.current) {
      near.current = found;
      setNearDoor(found);
      setFocused(found);
    }

    // --- follow camera (or dive into the door while entering) ---
    if (entering) {
      const b = BOXES.find((x) => x.id === entering);
      const d = byId[entering].size[2] / 2;
      tmp.set(b.x + b.dir.x * (d + 3), 2.2, b.z + b.dir.z * (d + 3));
      camPos.lerp(tmp, 1 - Math.pow(0.02, dt));
      camLook.lerp(tmp.set(b.x, 1.6, b.z), 1 - Math.pow(0.02, dt));
    } else {
      const back = 8.5;
      tmp.set(player.x - Math.sin(player.heading) * back, 4.6, player.z - Math.cos(player.heading) * back);
      camPos.lerp(tmp, reduced ? 1 : 1 - Math.pow(0.004, dt));
      tmp.set(player.x + Math.sin(player.heading) * 3, 1.8, player.z + Math.cos(player.heading) * 3);
      camLook.lerp(tmp, reduced ? 1 : 1 - Math.pow(0.002, dt));
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
  });

  return (
    <group ref={root}>
      <Avatar {...parts} />
      <pointLight position={[0, 3, 1.5]} color="#9fe9ff" intensity={14} distance={7} decay={2} />
    </group>
  );
}
