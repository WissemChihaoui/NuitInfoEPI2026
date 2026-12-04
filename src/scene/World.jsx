// The 3D avenue for the current era. The whole era layer is keyed by year, so a time jump rebuilds it cleanly;
// the explorer and the camera live outside it and survive the jump.
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { PLACES } from "../data/places";
import { useMuseum } from "../state/MuseumProvider";
import Effects from "./Effects";
import GuidedCamera, { OVERVIEW } from "./GuidedCamera";
import Player from "./player/Player";
import SignProjector from "./signs/SignProjector";
import Drones from "./vehicles/Drones";
import Traffic from "./vehicles/Traffic";
import Billboards from "./world/Billboards";
import Building from "./world/Building";
import Fillers from "./world/Fillers";
import Robots from "./world/Robots";
import Roundabout from "./world/Roundabout";
import Sky from "./world/Sky";
import Skyline from "./world/Skyline";
import Street from "./world/Street";

function EraLayer({ quality }) {
  const { theme } = useMuseum();
  const { sky } = theme;
  return (
    <>
      <color attach="background" args={[sky.background]} />
      <fog attach="fog" args={sky.fog} />
      <ambientLight intensity={sky.ambient} />
      <hemisphereLight args={sky.hemi} />
      <directionalLight position={[10, 30, 20]} color={sky.sun[0]} intensity={sky.sun[1]} />
      <Sky quality={quality} />
      <Street quality={quality} />
      <Skyline />
      <Fillers />
      <Roundabout />
      <Billboards />
      <Traffic />
      {theme.drones > 0 && <Drones count={theme.drones} />}
      {theme.robots && <Robots />}
      {PLACES.map((p) => (
        <Building key={p.id} place={p} />
      ))}
    </>
  );
}

export default function World() {
  const { era, effects, explore, setFocused, lang } = useMuseum();
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: OVERVIEW.pos, fov: 50, near: 0.5, far: 280 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => !explore && setFocused(null)}
      role="img"
      aria-label={lang === "fr" ? `Avenue du Musée en ${era} : six bâtiments à explorer` : `The museum avenue in ${era}: six buildings to explore`}
    >
      <Suspense fallback={null}>
        <EraLayer key={era} quality={effects} />
      </Suspense>
      {explore ? <Player /> : <GuidedCamera />}
      <SignProjector />
      {effects && <Effects />}
    </Canvas>
  );
}
