// Post-processing tuned per era (soft glow in 2006, strong neon bloom in 2046) + glitch during transitions.
import { useMemo } from "react";
import { Bloom, ChromaticAberration, EffectComposer, Glitch, Noise, Vignette } from "@react-three/postprocessing";
import { GlitchMode } from "postprocessing";
import * as THREE from "three";
import { useMuseum } from "../state/MuseumProvider";

export default function Effects() {
  const { theme, entering, traveling, reduced } = useMuseum();
  const fx = theme.effects;
  const aberration = useMemo(() => (fx.aberration ? new THREE.Vector2(0.0006, 0.0004) : new THREE.Vector2(0, 0)), [fx.aberration]);
  const glitching = !!(entering || traveling) && !reduced;
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={fx.bloom} luminanceThreshold={0.35} luminanceSmoothing={0.2} />
      <ChromaticAberration offset={aberration} radialModulation modulationOffset={0.4} />
      {/* "Memories are fading": the image glitches while diving into a building or jumping in time */}
      <Glitch active={glitching} mode={GlitchMode.CONSTANT_MILD} delay={[0, 0]} duration={[0.1, 0.3]} strength={[0.05, traveling ? 0.35 : 0.2]} ratio={0.85} />
      <Noise opacity={fx.noise} />
      <Vignette offset={0.25} darkness={fx.vignette} />
    </EffectComposer>
  );
}
