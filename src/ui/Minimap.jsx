// Map of the avenue (explore mode): road, buildings, doors, and the explorer — redrawn per frame without React renders.
import { useEffect, useRef } from "react";
import { FILLERS, PLACES, ROUNDABOUT, STREET, facing } from "../data/places";
import { player } from "../scene/player/playerState";
import { useMuseum } from "../state/MuseumProvider";

function Footprint({ b, fill, opacity }) {
  const [w, , d] = b.size;
  const { rotY } = facing(b);
  return (
    <g transform={`translate(${b.position[0]} ${b.position[2]}) rotate(${(-rotY * 180) / Math.PI})`}>
      <rect x={-w / 2} y={-d / 2} width={w} height={d} fill={fill} opacity={opacity} />
    </g>
  );
}

export default function Minimap() {
  const { nearDoor, theme } = useMuseum();
  const arrow = useRef(null);
  useEffect(() => {
    let raf;
    const loop = () => {
      arrow.current?.setAttribute("transform", `translate(${player.x} ${player.z}) rotate(${(-player.heading * 180) / Math.PI})`);
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="pointer-events-none fixed right-4 top-24 z-20 rounded-xl border-2 bg-night/75 p-1" style={{ borderColor: `${theme.accent}99`, boxShadow: `0 0 16px ${theme.accent}55` }} aria-hidden="true">
      <svg viewBox="-27 -48 54 100" className="h-40 w-24 md:h-52 md:w-28">
        <rect x={-STREET.halfWalk} y={-48} width={STREET.halfWalk * 2} height={100} fill="#20232d" />
        <rect x={-STREET.halfRoad} y={-48} width={STREET.halfRoad * 2} height={100} fill="#0b0d15" />
        <line x1="0" y1="-48" x2="0" y2="52" stroke="#d9c24a55" strokeDasharray="2 2" strokeWidth="0.4" />
        <circle cx={ROUNDABOUT.x} cy={ROUNDABOUT.z} r={ROUNDABOUT.r} fill={`${theme.accent}66`} />
        {FILLERS.map((f, i) => (
          <Footprint key={i} b={f} fill="#4a4e5c" opacity={0.9} />
        ))}
        {PLACES.map((p) => (
          <Footprint key={p.id} b={p} fill={p.color} opacity={nearDoor?.place.id === p.id ? 1 : 0.65} />
        ))}
        <g ref={arrow}>
          <path d="M0 3 L2.2 -2.2 L0 -1 L-2.2 -2.2 Z" fill="#fff" stroke={theme.accent} strokeWidth="0.6" />
        </g>
      </svg>
    </div>
  );
}
