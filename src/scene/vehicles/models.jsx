// Vehicles, one component for every era: yellow taxi, white louage (red stripe), private car, electric car,
// and for 2046 a stainless-steel wedge pickup (Cybertruck-style) and a low electric sports saloon (Taycan-style).
// Ground eras roll on wheels; 2046 hovers on thrusters. All models face +Z.
import { useMemo } from "react";
import * as THREE from "three";
import { labelTexture } from "../world/textures";

export const WHEEL_RADIUS = 0.34;

const BODY = {
  taxi: { w: 1.8, h: 0.7, l: 4.3, cabin: [1.62, 0.6, 2.1, -0.2], color: "#ffcc00", emissive: "#ffb400" },
  louage: { w: 2, h: 1.7, l: 5.2, cabin: null, color: "#eef0f3", emissive: "#2a2d33" },
  car: { w: 1.75, h: 0.65, l: 4, cabin: [1.58, 0.58, 2, -0.15], color: "#c9ccd2", emissive: "#111" },
  ev: { w: 1.8, h: 0.6, l: 4.1, cabin: [1.66, 0.55, 2.4, -0.1], color: "#e9f1f4", emissive: "#0a2b33" },
  cybertruck: { w: 2.0, l: 5.7 },
  taycan: { w: 1.95, l: 4.95 },
};
const CAR_COLORS = ["#c9ccd2", "#b3121c", "#1f3f8f", "#efefef", "#2b2b2b"];
const TAYCAN_COLORS = ["#e8eaed", "#9b0f1c", "#1d3c78", "#7fa8c9", "#3a3d42"];
const GLASS = { color: "#10141c", metalness: 0.9, roughness: 0.1, emissive: "#1d3550", emissiveIntensity: 0.5 };

// ---------- side-profile helpers: a profile drawn in (z, y) is extruded across the car's width (x) ----------
function profileShape(points) {
  const shape = new THREE.Shape();
  points.forEach(([z, y], i) => (i ? shape.lineTo(z, y) : shape.moveTo(z, y)));
  return shape;
}
/** Extrude a (z, y) shape across `width`, centred on x = 0. */
function extrudeAcross(shape, width, bevel = 0) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width - 2 * bevel,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.translate(0, 0, -(width - 2 * bevel) / 2);
  geo.rotateY(-Math.PI / 2); // shape x -> world z, extrusion -> world x
  geo.computeVertexNormals();
  return geo;
}
/** Flat (z, y) polygon facing sideways, for side windows. */
function sidePanel(points) {
  const geo = new THREE.ShapeGeometry(profileShape(points));
  geo.rotateY(-Math.PI / 2);
  return geo;
}

// Geometry is shared by every instance (built once, on first use).
let FUTURE_GEO = null;
function futureGeometry() {
  if (FUTURE_GEO) return FUTURE_GEO;
  // Wedge pickup: sharp nose, straight windscreen up to the apex, straight slope down to the tail.
  const CT = BODY.cybertruck;
  const ctBody = extrudeAcross(
    profileShape([
      [2.85, 0.3],
      [2.9, 0.85],
      [2.8, 1.0],
      [-0.4, 1.95],
      [-2.85, 1.35],
      [-2.85, 0.3],
    ]),
    CT.w,
  );
  const ctWindow = sidePanel([
    [1.25, 1.38],
    [-0.4, 1.86],
    [-1.8, 1.55],
    [-1.8, 1.3],
    [1.0, 1.3],
  ]);
  // Sports saloon: low hood, long fast roofline, ducktail; narrower glass greenhouse on top.
  const TC = BODY.taycan;
  const tcShape = new THREE.Shape();
  tcShape.moveTo(2.47, 0.3);
  tcShape.lineTo(2.5, 0.58);
  tcShape.quadraticCurveTo(2.48, 0.78, 2.15, 0.82);
  tcShape.lineTo(0.85, 0.95);
  tcShape.lineTo(-1.6, 0.98);
  tcShape.quadraticCurveTo(-2.3, 1.0, -2.45, 0.9);
  tcShape.lineTo(-2.5, 0.3);
  tcShape.closePath();
  const tcGlassShape = new THREE.Shape();
  tcGlassShape.moveTo(1.0, 0.92);
  tcGlassShape.quadraticCurveTo(0.3, 1.32, -0.4, 1.36);
  tcGlassShape.quadraticCurveTo(-1.3, 1.33, -2.05, 0.97);
  tcGlassShape.closePath();
  FUTURE_GEO = {
    ctBody,
    ctWindow,
    tcBody: extrudeAcross(tcShape, TC.w, 0.06),
    tcGlass: extrudeAcross(tcGlassShape, TC.w - 0.36, 0.04),
  };
  return FUTURE_GEO;
}

const STEEL = { color: "#b9bfc7", metalness: 0.92, roughness: 0.38, emissive: "#1a2230", emissiveIntensity: 0.35 };
const SIDE_GLASS = { ...GLASS, side: THREE.DoubleSide };

function CybertruckBody() {
  const g = futureGeometry();
  const { w, l } = BODY.cybertruck;
  // windscreen: a strip lying on the front slope, from z = 1.25 up to the apex
  const slope = Math.atan2(1.95 - 1.0, 2.8 + 0.4);
  const screenLen = (1.25 + 0.4) / Math.cos(slope);
  const screenZ = (1.25 - 0.4) / 2;
  const screenY = 1.0 + ((2.8 - screenZ) * 0.95) / 3.2 + 0.012;
  return (
    <>
      <mesh geometry={g.ctBody}>
        <meshStandardMaterial {...STEEL} flatShading />
      </mesh>
      <mesh position={[0, screenY, screenZ]} rotation-x={-Math.PI / 2 + slope}>
        <planeGeometry args={[w * 0.9, screenLen]} />
        <meshStandardMaterial {...GLASS} />
      </mesh>
      {[-1, 1].map((sx) => (
        <mesh key={sx} geometry={g.ctWindow} position={[sx * (w / 2 + 0.01), 0, 0]}>
          <meshStandardMaterial {...SIDE_GLASS} />
        </mesh>
      ))}
      {/* black lower cladding */}
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[w + 0.04, 0.24, l + 0.06]} />
        <meshStandardMaterial color="#16181c" roughness={0.8} />
      </mesh>
      {/* full-width light bars */}
      <mesh position={[0, 0.93, l / 2 + 0.03]}>
        <boxGeometry args={[w * 0.98, 0.05, 0.04]} />
        <meshBasicMaterial color={[3, 3, 3.2]} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.27, -l / 2 - 0.02]}>
        <boxGeometry args={[w * 0.98, 0.06, 0.04]} />
        <meshBasicMaterial color={[3, 0.15, 0.15]} toneMapped={false} />
      </mesh>
    </>
  );
}

function TaycanBody({ index }) {
  const g = futureGeometry();
  const { w, l } = BODY.taycan;
  const color = TAYCAN_COLORS[index % TAYCAN_COLORS.length];
  const nose = l / 2 + 0.105; // just ahead of the bevelled nose / tail
  return (
    <>
      <mesh geometry={g.tcBody}>
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.22} emissive={color} emissiveIntensity={0.08} />
      </mesh>
      <mesh geometry={g.tcGlass}>
        <meshStandardMaterial {...GLASS} />
      </mesh>
      {/* four-point LED headlights */}
      {[-1, 1].map((sx) =>
        [0, 1, 2, 3].map((k) => (
          <mesh key={`${sx}${k}`} position={[sx * (w / 2 - 0.38) + (k % 2 ? 0.07 : -0.07), 0.6 + (k < 2 ? 0.05 : -0.05), nose]}>
            <planeGeometry args={[0.09, 0.06]} />
            <meshBasicMaterial color={[3, 3, 3.2]} toneMapped={false} />
          </mesh>
        )),
      )}
      {/* full-width rear light bar */}
      <mesh position={[0, 0.84, -nose]} rotation-y={Math.PI}>
        <planeGeometry args={[w * 0.9, 0.06]} />
        <meshBasicMaterial color={[3, 0.15, 0.2]} toneMapped={false} />
      </mesh>
    </>
  );
}

/** Four wheels; the traffic loop rotates each wheel's inner group around the axle (see spinWheels). */
function Wheels({ w, l, spinRef }) {
  return (
    <group ref={spinRef}>
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <group key={`${sx}${sz}`} position={[sx * (w / 2 - 0.05), WHEEL_RADIUS, sz * (l / 2 - 0.8)]}>
            <group>
              <mesh rotation-z={Math.PI / 2}>
                <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.26, 16]} />
                <meshStandardMaterial color="#141414" roughness={0.8} />
              </mesh>
              <mesh position={[sx * 0.14, 0, 0]}>
                <boxGeometry args={[0.02, WHEEL_RADIUS * 1.3, 0.08]} />
                <meshStandardMaterial color="#9aa0a8" metalness={0.8} roughness={0.3} />
              </mesh>
            </group>
          </group>
        )),
      )}
    </group>
  );
}

/** Rotate the wheels of a vehicle by `angle` (radians). */
export function spinWheels(wheelGroup, angle) {
  wheelGroup?.children.forEach((wheel) => (wheel.children[0].rotation.x = angle));
}

function Thrusters({ w, l }) {
  return [-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) => (
      <group key={`${sx}${sz}`} position={[sx * (w / 2 - 0.25), 0.02, sz * (l / 2 - 0.7)]}>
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

function Lights({ w, l, y, look }) {
  const head = look === "retro" ? [2.4, 2.1, 1.4] : [3, 3, 2.8];
  return (
    <>
      {[-1, 1].map((sx) => (
        <mesh key={`h${sx}`} position={[sx * (w / 2 - 0.35), y, l / 2 + 0.01]}>
          <planeGeometry args={[0.42, 0.2]} />
          <meshBasicMaterial color={head} toneMapped={false} />
        </mesh>
      ))}
      {[-1, 1].map((sx) => (
        <mesh key={`t${sx}`} position={[sx * (w / 2 - 0.35), y, -l / 2 - 0.01]} rotation-y={Math.PI}>
          <planeGeometry args={[0.42, 0.18]} />
          <meshBasicMaterial color={[3, 0.2, 0.2]} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

/**
 * @param kind  taxi | louage | car | ev | cybertruck | taycan
 * @param look  retro (2006) | modern (2026) | future (2046)
 * @param flying thrusters instead of wheels
 * @param spinRef ref to the wheel group (rotated by the traffic loop)
 */
export default function Vehicle({ kind, look, flying, index = 0, spinRef }) {
  const b = BODY[kind];
  const lift = flying ? 0 : WHEEL_RADIUS * 0.9; // body sits above the wheels
  const color = kind === "car" ? CAR_COLORS[index % CAR_COLORS.length] : b.color;
  const sign = useMemo(() => {
    if (kind === "taxi") return labelTexture(look === "retro" ? ["TAXI"] : ["TAXI", "تاكسي"], { bg: "#111", fg: "#ffd21a" });
    if (kind === "louage") return labelTexture(["LOUAGE", "لواج"], { bg: "#c8101a", fg: "#ffffff" });
    return null;
  }, [kind, look]);
  const signLit = look !== "retro";
  if (kind === "cybertruck" || kind === "taycan") {
    return (
      <group>
        <group position={[0, lift, 0]}>{kind === "cybertruck" ? <CybertruckBody /> : <TaycanBody index={index} />}</group>
        {flying ? <Thrusters w={b.w} l={b.l} /> : <Wheels w={b.w} l={b.l} spinRef={spinRef} />}
      </group>
    );
  }

  return (
    <group>
      <group position={[0, lift, 0]}>
        <mesh position={[0, b.h / 2 + 0.1, 0]}>
          <boxGeometry args={[b.w, b.h, b.l]} />
          <meshStandardMaterial color={color} metalness={0.35} roughness={0.35} emissive={b.emissive} emissiveIntensity={kind === "taxi" ? 0.3 : 0.25} />
        </mesh>
        {b.cabin && (
          <mesh position={[0, b.h + 0.1 + b.cabin[1] / 2, b.cabin[3]]}>
            <boxGeometry args={[b.cabin[0], b.cabin[1], b.cabin[2]]} />
            <meshStandardMaterial {...GLASS} />
          </mesh>
        )}
        {kind === "louage" && (
          <>
            {[-1, 1].map((sx) => (
              <group key={sx}>
                <mesh position={[sx * 1.01, 0.7, 0]}>
                  <boxGeometry args={[0.02, 0.28, 5.1]} />
                  <meshStandardMaterial color="#d4161c" emissive="#7a0a0d" emissiveIntensity={0.6} />
                </mesh>
                <mesh position={[sx * 1.01, 1.3, -0.2]}>
                  <boxGeometry args={[0.02, 0.55, 4.2]} />
                  <meshStandardMaterial {...GLASS} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 1.3, 2.61]}>
              <planeGeometry args={[1.8, 0.6]} />
              <meshStandardMaterial {...GLASS} />
            </mesh>
          </>
        )}
        {kind === "taxi" && (
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[1.82, 0.1, 4.1]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        )}
        {kind === "ev" && (
          <mesh position={[0, 0.5, b.l / 2 + 0.01]}>
            <planeGeometry args={[b.w * 0.85, 0.06]} />
            <meshBasicMaterial color={[0.4, 2.6, 3]} toneMapped={false} />
          </mesh>
        )}
        {sign && (
          <mesh position={[0, kind === "louage" ? 1.95 : b.h + b.cabin[1] + 0.25, kind === "louage" ? 1.6 : b.cabin[3]]}>
            <boxGeometry args={kind === "louage" ? [1.1, 0.36, 0.4] : [0.9, 0.3, 0.35]} />
            {signLit ? <meshBasicMaterial map={sign} toneMapped={false} /> : <meshStandardMaterial map={sign} emissiveMap={sign} emissive="#ffffff" emissiveIntensity={0.4} />}
          </mesh>
        )}
        <Lights w={b.w} l={b.l} y={0.5} look={look} />
      </group>
      {flying ? <Thrusters w={b.w} l={b.l} /> : <Wheels w={b.w} l={b.l} spinRef={spinRef} />}
    </group>
  );
}
