// Guided view: the camera glides to the focused building (or back to the overview of the avenue).
import { useEffect, useRef } from "react";
import { CameraControls } from "@react-three/drei";
import { byId, facing } from "../data/places";
import { useMuseum } from "../state/MuseumProvider";

export const OVERVIEW = { pos: [0, 20, 66], target: [0, 6, -8] }; // above the avenue entrance

export default function GuidedCamera() {
  const { focused, entering, reduced, theme } = useMuseum();
  const ref = useRef();
  const scale = theme.city.heightScale;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const p = focused && byId[focused];
    if (!p) return void c.setLookAt(...OVERVIEW.pos, ...OVERVIEW.target, !reduced);
    const [x, , z] = p.position;
    const h = Math.max(6, p.size[1] * scale);
    const d = p.size[2];
    const { dx, dz } = facing(p);
    const inside = entering === p.id;
    const doorX = x + dx * (d / 2);
    const doorZ = z + dz * (d / 2);
    const isTower = dz > 0.5; // faces down the avenue: frame its (time) doors from the roundabout
    const out = inside ? 4 : isTower ? 16 : 9;
    const side = inside || isTower ? 0 : 13; // 3/4 view from the entrance side
    const camY = inside ? 2.2 : isTower ? 6.5 : Math.min(h * 0.55 + 4, 20);
    const lookY = inside ? 1.6 : isTower ? 5 : Math.min(h * 0.45, 13);
    c.setLookAt(doorX + dx * out, camY, doorZ + dz * out + side, x, lookY, z, !reduced);
  }, [focused, entering, reduced, scale]);

  return <CameraControls ref={ref} makeDefault smoothTime={0.6} minDistance={6} maxDistance={80} minPolarAngle={0.35} maxPolarAngle={1.42} truckSpeed={0} />;
}
