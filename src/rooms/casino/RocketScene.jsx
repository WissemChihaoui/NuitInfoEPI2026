// The time rocket: launch countdown, flight along a glowing curve with the year climbing, explosion at the crash.
// Rocket and explosion animations come from our Apollo7 game.
import { useEffect, useRef, useState } from "react";
import Lottie from "lottie-react";
import rocketFly from "./assets/rocket-flying.json";
import explosion from "./assets/red-explosion.json";
import { displayYear } from "../../data/timeRocket";
import { useMuseum } from "../../state/MuseumProvider";
import { floorX, useCasino, useCountdown, useMultiplier } from "./CasinoProvider";
import { GROWTH } from "./fair";

const START = { x: 0.07, y: 0.86 };
const CTRL = { x: 0.55, y: 0.86 };
const END = { x: 0.8, y: 0.22 };
const CLIMB_MS = 7000;
const bez = (p, a, c, b) => (1 - p) ** 2 * a + 2 * (1 - p) * p * c + p ** 2 * b;
const bezD = (p, a, c, b) => 2 * (1 - p) * (c - a) + 2 * p * (b - c);
const ease = (p) => 1 - (1 - p) ** 3;

function useSize(ref) {
  const [size, setSize] = useState({ w: 800, h: 360 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

export default function RocketScene() {
  const { t, era, state, now } = useCasino();
  const { reduced, theme } = useMuseum();
  const m = useMultiplier();
  const left = useCountdown();
  const box = useRef(null);
  const { w, h } = useSize(box);
  const size = w >= 900 ? 130 : w >= 600 ? 100 : 70;
  const phase = state?.phase;

  const elapsed = phase === "flying" ? Math.max(0, now() - state.flightStart) : phase === "crashed" ? (Math.log(state.crash) / GROWTH) * 1000 : 0;
  const p = ease(Math.min(1, elapsed / CLIMB_MS));
  const bob = phase === "flying" && p >= 1 && !reduced ? Math.sin(now() / 400) * 6 : 0;
  const x = bez(p, START.x, CTRL.x, END.x) * w;
  const y = bez(p, START.y, CTRL.y, END.y) * h + bob;
  const angle = phase === "betting" ? -20 : (Math.atan2(bezD(p, START.y, CTRL.y, END.y) * h, bezD(p, START.x, CTRL.x, END.x) * w) * 180) / Math.PI;
  let trail = "";
  if (phase && phase !== "betting")
    for (let i = 0; i <= 40; i++) {
      const q = (p * i) / 40;
      trail += `${i ? "L" : "M"}${(bez(q, START.x, CTRL.x, END.x) * w).toFixed(1)},${(bez(q, START.y, CTRL.y, END.y) * h).toFixed(1)} `;
    }
  const trailColor = phase === "crashed" ? "#ef4444" : theme.accent;
  const year = displayYear(m, era);

  return (
    <div ref={box} className={`relative h-[42vh] min-h-[260px] w-full overflow-hidden rounded-xl border-2 bg-[radial-gradient(ellipse_at_50%_120%,#0b2a1c,#05060f_60%)] ${phase === "crashed" && !reduced ? "animate-glitch" : ""}`} style={{ borderColor: `${theme.accent}88` }}>
      <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="trailFill" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={trailColor} stopOpacity="0" />
            <stop offset="1" stopColor={trailColor} stopOpacity="0.25" />
          </linearGradient>
        </defs>
        {trail && (
          <>
            <path d={`${trail} L${x.toFixed(1)},${(START.y * h).toFixed(1)} Z`} fill="url(#trailFill)" />
            <path d={trail} fill="none" stroke={trailColor} strokeWidth="4" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${trailColor})` }} />
          </>
        )}
      </svg>
      <div className="absolute" style={{ left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `rotate(${angle}deg)` }} aria-hidden="true">
        {phase === "crashed" ? (
          <Lottie animationData={explosion} loop style={{ width: size, height: size }} />
        ) : (
          <div className="rotate-90">
            <Lottie animationData={rocketFly} loop autoplay={!reduced} style={{ width: size, height: size }} />
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[8%] select-none text-center">
        {phase === "betting" && (
          <div className="animate-fadeUp text-white">
            <p className="font-display text-sm uppercase tracking-[0.3em] md:text-base">{t.nextLaunch}</p>
            <p className="text-xs text-white/60 md:text-sm">{t.placeBets}</p>
            <p className="mt-1 font-display text-5xl font-black tabular-nums md:text-6xl">{left.toFixed(1)}</p>
            <div className="mx-auto mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-white/10 md:w-72">
              <div className="h-full" style={{ width: `${Math.min(100, (left / 7) * 100)}%`, background: theme.accent }} />
            </div>
          </div>
        )}
        {phase === "flying" && (
          <div role="timer" aria-live="off">
            <p className="font-display text-6xl font-black tabular-nums text-white md:text-8xl" style={{ textShadow: `0 0 18px ${theme.accent}` }}>
              {year}
            </p>
            <p className="font-display text-lg tabular-nums" style={{ color: theme.accent }}>
              {floorX(m).toFixed(2)}x
            </p>
          </div>
        )}
        {phase === "crashed" && (
          <div className="animate-fadeUp text-red-400">
            <p className="font-display text-3xl font-bold md:text-5xl" style={{ textShadow: "0 0 8px #ef4444" }}>
              {t.crash} · {displayYear(state.crash, era)}
            </p>
            <p className="font-display text-lg tabular-nums">
              {state.crash.toFixed(2)}x · {t.lost}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
