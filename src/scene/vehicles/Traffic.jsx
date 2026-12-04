// Traffic of the current era.
// - Ground eras: vehicles drive the loop, keep their distance and stop for the explorer standing in their way.
// - 2046: Cybertruck- and Taycan-style cars fly in lanes above the avenue.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useMuseum } from "../../state/MuseumProvider";
import { player } from "../player/playerState";
import Vehicle, { WHEEL_RADIUS, spinWheels } from "./models";
import { FLY_LANES, FLY_SPAN, LOOP_LENGTH, flyPoint, loopPoint } from "./paths";

const GROUND_SPEED = 10;
const SAFE_GAP = 8; // metres to the vehicle ahead
const STOP_AHEAD = 7; // metres: stop if the explorer stands this close in front
const LANE_HALF_WIDTH = 1.8;

function GroundTraffic({ fleet, look, reduced }) {
  const cars = useMemo(() => fleet.map((kind, i) => ({ kind, s: (i / fleet.length) * LOOP_LENGTH, spin: 0 })), [fleet]);
  const groups = useRef([]);
  const wheels = useRef([]);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDt) => {
    const dt = reduced ? 0 : Math.min(rawDt, 0.05);
    cars.forEach((car, i) => {
      const here = loopPoint(car.s);
      const ahead = loopPoint(car.s + 1);
      const fx = ahead.x - here.x;
      const fz = ahead.z - here.z;
      // explorer standing in front, in this lane?
      const px = player.x - here.x;
      const pz = player.z - here.z;
      const along = px * fx + pz * fz;
      const across = Math.abs(px * fz - pz * fx);
      const pedestrian = along > 0 && along < STOP_AHEAD && across < LANE_HALF_WIDTH;
      // distance to the next vehicle on the loop
      let gap = Infinity;
      for (const other of cars) if (other !== car) gap = Math.min(gap, (((other.s - car.s) % LOOP_LENGTH) + LOOP_LENGTH) % LOOP_LENGTH);
      const move = pedestrian || gap < SAFE_GAP ? 0 : GROUND_SPEED * dt;
      car.s += move;
      car.spin += move / WHEEL_RADIUS;

      const g = groups.current[i];
      if (!g) return;
      const p = loopPoint(car.s);
      const n = loopPoint(car.s + 0.6);
      g.position.set(p.x, 0, p.z);
      g.lookAt(target.set(n.x, 0, n.z));
      spinWheels(wheels.current[i], car.spin);
    });
  });

  return cars.map((car, i) => (
    <group key={i} ref={(el) => (groups.current[i] = el)}>
      <Vehicle kind={car.kind} look={look} index={i} spinRef={(el) => (wheels.current[i] = el)} />
    </group>
  ));
}

function FlyingTraffic({ fleet, reduced }) {
  const ships = useMemo(() => FLY_LANES.flatMap((lane, li) => [0, 1, 2].map((k) => ({ lane, offset: (k / 3) * FLY_SPAN + li * 17, kind: fleet[(li * 3 + k) % fleet.length] }))), [fleet]);
  const groups = useRef([]);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = reduced ? 0 : clock.elapsedTime;
    ships.forEach((ship, i) => {
      const g = groups.current[i];
      if (!g) return;
      const s = ship.offset + t * ship.lane.speed;
      const bob = reduced ? 0 : Math.sin(t * 2 + ship.offset) * 0.15;
      const p = flyPoint(ship.lane, s);
      const n = flyPoint(ship.lane, s + 0.8);
      g.position.set(p.x, p.y + bob, p.z);
      g.lookAt(target.set(n.x, n.y + bob, n.z));
    });
  });

  return ships.map((ship, i) => (
    <group key={i} ref={(el) => (groups.current[i] = el)}>
      <Vehicle kind={ship.kind} look="future" index={i} flying />
    </group>
  ));
}

export default function Traffic() {
  const { theme, reduced } = useMuseum();
  const { flying, fleet, look } = theme.vehicles;
  return flying ? <FlyingTraffic fleet={fleet} reduced={reduced} /> : <GroundTraffic fleet={fleet} look={look} reduced={reduced} />;
}
