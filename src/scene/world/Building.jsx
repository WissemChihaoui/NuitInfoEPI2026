// An enterable museum building, drawn for the current era: tiers, cornices, shopfront + awning, doors
// (room door or time portals for the tower), blade sign, rooftop. In 2006 the tower is still a construction site.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { facing } from "../../data/places";
import { useMuseum } from "../../state/MuseumProvider";
import { fabricTexture } from "./textures";
import { PortalDoor, RoomDoor, Rooftop, Tier, neonColor, tiersFor } from "./parts";

function Awning({ w, front, color, style }) {
  const fabric = useMemo(() => (style === "fabric" ? fabricTexture(color) : null), [style, color]);
  return (
    <group position={[0, 0, front]}>
      <mesh position={[0, 3.6, 0.9]} rotation-x={0.35}>
        <boxGeometry args={[w * 0.96, 0.12, 1.9]} />
        {fabric ? (
          <meshStandardMaterial map={fabric} roughness={0.9} />
        ) : (
          <meshStandardMaterial color={style === "metal" ? "#3a3f4a" : color} emissive={color} emissiveIntensity={style === "neon" ? 0.35 : 0.08} metalness={style === "metal" ? 0.7 : 0.2} roughness={0.5} />
        )}
      </mesh>
      {style !== "fabric" && (
        <mesh position={[0, 3.25, 1.75]}>
          <boxGeometry args={[w * 0.96, 0.06, 0.06]} />
          <meshBasicMaterial color={neonColor(color, style === "neon" ? 2.4 : 1.2)} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

function BladeSign({ x, y, z, height, color, style }) {
  return (
    <group position={[x, y, z]}>
      <mesh>
        <boxGeometry args={[0.18, height, 1]} />
        <meshStandardMaterial color={style === "painted" ? color : "#0d0f16"} emissive={color} emissiveIntensity={style === "painted" ? 0.05 : style === "led" ? 0.5 : 0.9} />
      </mesh>
      {style !== "painted" && (
        <mesh position={[0, 0, 0.52]}>
          <boxGeometry args={[0.2, height - 0.4, 0.03]} />
          <meshBasicMaterial color={neonColor(color, style === "led" ? 1.3 : 2.4)} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

/** 2006: the tower is being built — crane + scaffolding around its top. */
function ConstructionSite({ w, d, h }) {
  const jib = useRef();
  const { reduced } = useMuseum();
  useFrame((_, dt) => !reduced && jib.current && (jib.current.rotation.y += dt * 0.08));
  const mastH = h + 10;
  return (
    <group>
      <mesh position={[w / 2 + 2, mastH / 2, -d / 4]}>
        <boxGeometry args={[0.8, mastH, 0.8]} />
        <meshStandardMaterial color="#e3a21a" wireframe />
      </mesh>
      <group ref={jib} position={[w / 2 + 2, mastH, -d / 4]}>
        <mesh position={[-6, 0, 0]}>
          <boxGeometry args={[18, 0.7, 0.7]} />
          <meshStandardMaterial color="#e3a21a" wireframe />
        </mesh>
        <mesh position={[3.5, -0.6, 0]}>
          <boxGeometry args={[1.8, 1.4, 1.2]} />
          <meshStandardMaterial color="#6b6f78" />
        </mesh>
        <mesh position={[-14, -3, 0]}>
          <boxGeometry args={[0.05, 6, 0.05]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <sphereGeometry args={[0.18, 8, 8]} />
          <meshBasicMaterial color={[4, 0.4, 0.2]} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, h - 1.5, 0]}>
        <boxGeometry args={[w + 0.8, 3.2, d + 0.8]} />
        <meshStandardMaterial color="#c9a25a" wireframe />
      </mesh>
    </group>
  );
}

export default function Building({ place }) {
  const { theme, doors, focused, setFocused, enter, openDoor, reduced, hovered: hoveredId, setHovered, nearDoor } = useMuseum();
  const { city } = theme;
  const [w, baseH, d] = place.size;
  const h = Math.max(6, baseH * city.heightScale);
  const front = d / 2;
  const tiers = useMemo(() => tiersFor(h), [h]);
  const top = tiers.at(-1);
  const myDoors = doors.filter((door) => door.place.id === place.id);
  const hovered = hoveredId === place.id;
  const isFocused = focused === place.id;
  const active = hovered || isFocused;
  const neon = useMemo(() => neonColor(place.color), [place.color]);
  const mats = [useRef(), useRef(), useRef()];
  const pad = useRef();

  useFrame(({ clock }) => {
    for (const m of mats) if (m.current) m.current.emissiveIntensity = THREE.MathUtils.lerp(m.current.emissiveIntensity, city.windowGlow * (active ? 1.35 : 1), 0.1);
    if (pad.current) pad.current.opacity = isFocused ? (reduced ? 0.9 : 0.55 + Math.sin(clock.elapsedTime * 4) * 0.35) : hovered ? 0.6 : 0.2;
  });

  const onClick = (e) => {
    e.stopPropagation();
    if (!isFocused) return setFocused(place.id);
    if (myDoors.length === 1 && myDoors[0].action.type === "room") enter(place.id);
    else openDoor(myDoors[0]);
  };

  return (
    <group
      position={place.position}
      rotation-y={facing(place).rotY}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(place.id);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered((x) => (x === place.id ? null : x));
        document.body.style.cursor = "";
      }}
    >
      {tiers.map((tr, i) => (
        <group key={i}>
          <Tier w={w * tr.s} h={tr.h} d={d * tr.s} y={tr.y} tint={city.windowTint} glow={city.windowGlow} matRef={mats[i]} />
          <mesh position={[0, tr.y + tr.h, 0]}>
            <boxGeometry args={[w * tr.s + 0.4, 0.35, d * tr.s + 0.4]} />
            <meshStandardMaterial color="#1b1e27" metalness={0.6} roughness={0.4} />
          </mesh>
          {city.neon > 0 && (
            <mesh position={[0, tr.y + tr.h - 0.05, (d * tr.s) / 2 + 0.22]}>
              <boxGeometry args={[w * tr.s + 0.4, 0.08, 0.04]} />
              <meshBasicMaterial color={neonColor(place.color, 2.4 * city.neon)} toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}

      {/* shopfront glass (warm interior in 2006, coloured light later) */}
      <mesh position={[0, 1.7, front + 0.03]}>
        <planeGeometry args={[w * 0.92, 3.2]} />
        <meshStandardMaterial color="#0c1018" emissive={city.neon ? place.color : "#ffcf8a"} emissiveIntensity={(active ? 0.55 : 0.3) * (city.neon ? 1 : 0.8)} metalness={0.8} roughness={0.15} transparent opacity={0.92} />
      </mesh>
      <Awning w={w} front={front} color={place.color} style={city.awning} />

      {myDoors.map((door) =>
        door.action.type === "era" ? (
          <PortalDoor
            key={door.id}
            x={door.offset}
            z={front + 0.06}
            width={door.width}
            forward={door.action.to > theme.year}
            label={door.action.to > theme.year ? `${door.action.to} ▸` : `◂ ${door.action.to}`}
            active={nearDoor?.id === door.id || active}
            reduced={reduced}
          />
        ) : (
          <RoomDoor key={door.id} x={door.offset} z={front + 0.06} color={place.color} style={city.sign} active={active} />
        ),
      )}

      <BladeSign x={w / 2 - 0.4} y={Math.min(h * 0.55, 9)} z={front + 0.6} height={Math.min(h * 0.45, 7)} color={place.color} style={city.sign} />

      {/* doormat glow on the sidewalk */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.22, front + 1.4]}>
        <planeGeometry args={[3.2, 1.6]} />
        <meshBasicMaterial ref={pad} color={city.neon ? neon : neonColor("#ffcf8a", 1.2)} toneMapped={false} transparent opacity={0.2} />
      </mesh>

      <Rooftop w={w * top.s} d={d * top.s} y={top.y + top.h + 0.17} kind={city.rooftop} seed={w + baseH} />
      {place.id === "tower" && theme.tower.crane && <ConstructionSite w={w * top.s} d={d * top.s} h={h} />}
      <pointLight position={[0, 4, front + 3]} color={city.neon ? place.color : "#ffb060"} intensity={active ? 70 : 30} distance={16} decay={2} />
    </group>
  );
}
