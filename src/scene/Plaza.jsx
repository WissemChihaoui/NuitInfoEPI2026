import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { CameraControls, Stars } from "@react-three/drei";
import { Bloom, ChromaticAberration, EffectComposer, Glitch, Noise, Vignette } from "@react-three/postprocessing";
import { GlitchMode } from "postprocessing";
import * as THREE from "three";
import Building from "./Building";
import SignProjector from "./SignProjector";
import Player from "./Player";
import { Hologram, Skyline } from "./Environment";
import { Billboards, Rain } from "./Atmosphere";
import Street from "./Street";
import Fillers from "./Fillers";
import Traffic from "./Traffic";
import { PLACES, byId, facing } from "../data/places";
import { useMuseum } from "../state";

// Looking down the avenue from above its entrance.
const OVERVIEW = { pos: [0, 20, 66], target: [0, 6, -8] };

/** Glides the camera to the focused building (or back to the overview). */
function CameraRig() {
  const { focused, entering, reduced } = useMuseum();
  const ref = useRef();
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const p = focused && byId[focused];
    if (!p) {
      c.setLookAt(...OVERVIEW.pos, ...OVERVIEW.target, !reduced);
      return;
    }
    const [x, , z] = p.position;
    const [, h, d] = p.size;
    const { dx, dz } = facing(p);
    const inside = entering === p.id;
    // From the street in front of the door, a little toward the avenue entrance (+z) for a 3/4 view.
    const doorX = x + dx * (d / 2);
    const doorZ = z + dz * (d / 2);
    const out = inside ? 4 : dz > 0.5 ? 22 : 9; // the tower (facing +z) gets a longer shot down the avenue
    const side = inside ? 0 : dz > 0.5 ? 0 : 13;
    const camY = inside ? 2.2 : Math.min(h * 0.55 + 4, 20);
    const lookY = inside ? 1.6 : Math.min(h * 0.45, 13);
    c.setLookAt(doorX + dx * out, camY, doorZ + dz * out + side, x, lookY, z, !reduced);
  }, [focused, entering, reduced]);
  return (
    <CameraControls
      ref={ref}
      makeDefault
      smoothTime={0.6}
      minDistance={6}
      maxDistance={75}
      minPolarAngle={0.35}
      maxPolarAngle={1.42}
      truckSpeed={0}
    />
  );
}

export default function Plaza() {
  const { glow, setFocused, entering, reduced, explore } = useMuseum();
  const aberration = useMemo(() => new THREE.Vector2(0.0006, 0.0004), []);
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: OVERVIEW.pos, fov: 50, near: 0.5, far: 260 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => !explore && setFocused(null)}
      aria-label="Avenue néon du Musée 2046 sous la pluie : six bâtiments à explorer, taxis et louages volants"
      role="img"
    >
      <color attach="background" args={["#05060f"]} />
      <fog attach="fog" args={["#05060f", 40, 130]} />
      <ambientLight intensity={0.25} />
      <hemisphereLight args={["#3a2a7a", "#05060f", 0.6]} />
      <directionalLight position={[10, 30, 20]} intensity={0.4} color="#8fb3ff" />

      <Suspense fallback={null}>
        <Stars radius={140} depth={40} count={2500} factor={4} saturation={0.6} fade speed={0.6} />
        <Street quality={glow} />
        <Skyline />
        <Fillers />
        <Traffic />
        <Hologram />
        <Billboards />
        <Rain count={glow ? 1800 : 700} />
        {PLACES.map((p) => (
          <Building key={p.id} place={p} />
        ))}
      </Suspense>

      {explore ? <Player /> : <CameraRig />}
      <SignProjector />
      {glow && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={1.1} luminanceThreshold={0.35} luminanceSmoothing={0.2} />
          <ChromaticAberration offset={aberration} radialModulation modulationOffset={0.4} />
          {/* "Memories are fading": the image glitches while you dive into a building */}
          <Glitch active={!!entering && !reduced} mode={GlitchMode.CONSTANT_MILD} delay={[0, 0]} duration={[0.1, 0.3]} strength={[0.05, 0.2]} ratio={0.85} />
          <Noise opacity={0.04} />
          <Vignette offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
