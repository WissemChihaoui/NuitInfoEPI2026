// Third-person explorer: keyboard movement (WASD / ZQSD / arrows, Shift to run), collisions, door detection
// (E / Enter uses the door: room or time jump) and a smooth follow camera.
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { STREET, byId, doorPoint, facing } from "../../data/places";
import { useMuseum } from "../../state/MuseumProvider";
import Avatar from "./Avatar";
import { insideWall, slide } from "./collision";
import { player } from "./playerState";

const WALK = 7;
const RUN = 13;
const TURN = 2.6;
const DOOR_RANGE = 2.6;
const CAMERA_BACK = 8.5;
const CAMERA_HEIGHT = 4.6;

// Physical keys (e.code): WASD on QWERTY = ZQSD on AZERTY.
const MOVE_KEYS = {
  KeyW: "forward", ArrowUp: "forward",
  KeyS: "back", ArrowDown: "back",
  KeyA: "left", ArrowLeft: "left",
  KeyD: "right", ArrowRight: "right",
  ShiftLeft: "run", ShiftRight: "run",
};
const isTyping = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
const isOnControl = () => ["A", "BUTTON"].includes(document.activeElement?.tagName);

/** Held movement keys; ignored while a room, dialog or transition is open. */
function useMovementKeys(paused, onUse) {
  const keys = useRef({});
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const onUseRef = useRef(onUse);
  onUseRef.current = onUse;
  useEffect(() => {
    if (paused) keys.current = {};
  }, [paused]);
  useEffect(() => {
    const down = (e) => {
      if (pausedRef.current || isTyping() || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = MOVE_KEYS[e.code];
      if (k) {
        keys.current[k] = true;
        if (k !== "run") e.preventDefault();
      } else if ((e.code === "KeyE" || e.key === "Enter") && !isOnControl() && onUseRef.current()) e.preventDefault();
    };
    const up = (e) => MOVE_KEYS[e.code] && (keys.current[MOVE_KEYS[e.code]] = false);
    const clear = () => (keys.current = {});
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);
  return keys;
}

export default function Player() {
  const { camera } = useThree();
  const { theme, room, entering, traveling, help, doors, setNearDoor, setFocused, openDoor, reduced } = useMuseum();
  const root = useRef();
  const parts = { legL: useRef(), legR: useRef(), armL: useRef(), armR: useRef(), body: useRef() };
  const near = useRef(null);
  const phase = useRef(0);
  const cam = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), tmp: new THREE.Vector3() }), []);
  const points = useMemo(() => doors.map((d) => ({ door: d, ...doorPoint(d) })), [doors]);

  const paused = !!(room || entering || traveling || help);
  const keys = useMovementKeys(paused, () => {
    if (!near.current) return false;
    openDoor(near.current);
    return true;
  });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const k = keys.current;

    // movement
    player.moving = false;
    if (!paused) {
      if (k.left) player.heading += TURN * dt;
      if (k.right) player.heading -= TURN * dt;
      const dir = (k.forward ? 1 : 0) - (k.back ? 0.6 : 0);
      if (dir) {
        const step = (k.run ? RUN : WALK) * dir * dt;
        Object.assign(player, slide(player.x, player.z, Math.sin(player.heading) * step, Math.cos(player.heading) * step));
        player.moving = true;
      }
    }

    // avatar pose + walk cycle
    root.current.visible = !entering;
    root.current.position.set(player.x, Math.abs(player.x) > STREET.halfRoad ? 0.2 : 0, player.z); // step onto sidewalks
    root.current.rotation.y = player.heading;
    phase.current = player.moving && !reduced ? phase.current + dt * (k.run ? 14 : 9) : phase.current * 0.85;
    const swing = Math.sin(phase.current) * 0.5;
    parts.legL.current.rotation.x = swing;
    parts.legR.current.rotation.x = -swing;
    parts.armL.current.rotation.x = -swing * 0.7;
    parts.armR.current.rotation.x = swing * 0.7;
    parts.body.current.position.y = player.moving && !reduced ? Math.abs(Math.cos(phase.current)) * 0.05 : 0;
    parts.body.current.rotation.z = player.moving && !reduced ? Math.sin(phase.current) * 0.03 : 0; // robe sway

    // nearest door within range
    let found = null;
    let best = DOOR_RANGE;
    for (const p of points) {
      const d = Math.hypot(player.x - p.x, player.z - p.z);
      if (d < best) (best = d), (found = p.door);
    }
    if (found !== near.current) {
      near.current = found;
      setNearDoor(found);
      setFocused(found?.place.id ?? null);
    }

    // camera: dive toward the door being entered, else follow behind the explorer
    if (entering) {
      const p = byId[entering];
      const { dx, dz } = facing(p);
      const d = p.size[2] / 2;
      cam.tmp.set(p.position[0] + dx * (d + 3), 2.2, p.position[2] + dz * (d + 3));
      cam.pos.lerp(cam.tmp, 1 - Math.pow(0.02, dt));
      cam.look.lerp(cam.tmp.set(p.position[0], 1.6, p.position[2]), 1 - Math.pow(0.02, dt));
    } else {
      // pull the camera in if a building stands behind the explorer (e.g. right after a time jump)
      let back = CAMERA_BACK;
      const bx = -Math.sin(player.heading);
      const bz = -Math.cos(player.heading);
      for (let d = 1; d <= CAMERA_BACK; d += 0.5) {
        if (insideWall(player.x + bx * d, player.z + bz * d)) {
          back = Math.max(1.5, d - 0.8);
          break;
        }
      }
      // when pulled in, rise above awnings and look down at the explorer
      cam.tmp.set(player.x + bx * back, CAMERA_HEIGHT + (1 - back / CAMERA_BACK) * 3, player.z + bz * back);
      const snap = player.snap || reduced;
      cam.pos.lerp(cam.tmp, snap ? 1 : 1 - Math.pow(0.004, dt));
      cam.tmp.set(player.x + Math.sin(player.heading) * 3, 1.8, player.z + Math.cos(player.heading) * 3);
      cam.look.lerp(cam.tmp, snap ? 1 : 1 - Math.pow(0.002, dt));
      player.snap = false;
    }
    camera.position.copy(cam.pos);
    camera.lookAt(cam.look);
  });

  return (
    <group ref={root}>
      <Avatar parts={parts} accessories={theme.avatar} />
      <pointLight position={[0, 3, 1.5]} color="#ffe9c9" intensity={14} distance={7} decay={2} />
    </group>
  );
}
