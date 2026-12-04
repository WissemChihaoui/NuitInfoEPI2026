// Projects each building's sign anchor to screen space every frame and moves the matching DOM sign (ui/Signs.jsx).
import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PLACES, facing } from "../../data/places";
import { useMuseum } from "../../state/MuseumProvider";
import { signEls } from "./signRegistry";

export default function SignProjector() {
  const { camera, size } = useThree();
  const { theme } = useMuseum();
  const scale = theme.city.heightScale;
  const anchors = useMemo(
    () =>
      PLACES.map((p) => {
        const { dx, dz } = facing(p);
        const half = p.size[2] / 2;
        const h = Math.max(6, p.size[1] * scale);
        return { id: p.id, v: new THREE.Vector3(p.position[0] + dx * half, h + 1.6, p.position[2] + dz * half) };
      }),
    [scale],
  );
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    for (const a of anchors) {
      const el = signEls[a.id];
      if (!el) continue;
      tmp.copy(a.v).project(camera);
      const behind = tmp.z > 1;
      el.style.visibility = behind ? "hidden" : "visible";
      if (behind) continue;
      const x = ((tmp.x + 1) / 2) * size.width;
      const y = ((1 - tmp.y) / 2) * size.height;
      const dist = camera.position.distanceTo(a.v);
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${THREE.MathUtils.clamp(26 / dist, 0.35, 1.15)})`;
      el.style.zIndex = String(1000 - Math.round(dist));
    }
  });
  return null;
}
