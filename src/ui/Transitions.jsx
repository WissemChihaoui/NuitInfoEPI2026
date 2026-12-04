// Full-screen transitions: "memory sync" while diving into a building, "time jump" while travelling between eras.
import { useEffect, useState } from "react";
import { ERAS } from "../data/eras";
import { byId } from "../data/places";
import { useMuseum } from "../state/MuseumProvider";

const hexCodes = () => Array.from({ length: 6 }, () => Math.random().toString(16).slice(2, 6).toUpperCase()).join(" ");

export function SyncLoader() {
  const { t, lang, entering, reduced } = useMuseum();
  const [codes, setCodes] = useState("");
  useEffect(() => {
    if (!entering || reduced) return;
    const id = setInterval(() => setCodes(hexCodes()), 90);
    return () => clearInterval(id);
  }, [entering, reduced]);
  if (!entering) return null;
  const p = byId[entering];
  return (
    <div role="status" aria-live="assertive" className="fixed inset-0 z-40 grid place-content-center bg-night/60 text-center font-display backdrop-blur-[2px]">
      <p className="animate-flicker text-sm tracking-[0.35em]" style={{ color: p.color, textShadow: `0 0 10px ${p.color}` }}>
        {t.loading}
      </p>
      <p className="mt-2 text-2xl font-black tracking-widest text-white md:text-3xl" style={{ textShadow: `0 0 12px ${p.color}` }}>
        {p.sign[lang]}
      </p>
      <div className="mx-auto mt-5 h-2 w-64 overflow-hidden rounded-full border" style={{ borderColor: p.color }}>
        <div className={`h-full ${reduced ? "w-full" : "sync-bar"}`} style={{ background: p.color, boxShadow: `0 0 12px ${p.color}` }} />
      </div>
      <p className="mt-3 h-4 font-mono text-xs text-white/50" aria-hidden="true">
        {codes}
      </p>
    </div>
  );
}

/** Time jump: the year rolls from the current era to the destination, with light streaks. */
export function TimeWarp() {
  const { t, lang, traveling, reduced } = useMuseum();
  const [year, setYear] = useState(null);
  useEffect(() => {
    if (!traveling) return setYear(null);
    const { from, to } = traveling;
    if (reduced) return setYear(to);
    const start = performance.now();
    const dur = 1700;
    let raf;
    const tick = (now) => {
      const k = Math.min(1, (now - start) / dur);
      const eased = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setYear(Math.round(from + (to - from) * eased));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [traveling, reduced]);
  if (!traveling) return null;
  const dest = ERAS[traveling.to];
  const forward = traveling.to > traveling.from;
  return (
    <div role="status" aria-live="assertive" className={`fixed inset-0 z-[45] grid place-content-center overflow-hidden text-center font-display ${reduced ? "bg-night/90" : "time-warp"}`}>
      {!reduced && <div className={`warp-streaks ${forward ? "" : "warp-reverse"}`} aria-hidden="true" />}
      <p className="relative text-sm tracking-[0.4em]" style={{ color: dest.accent, textShadow: `0 0 10px ${dest.accent}` }}>
        {t.timeJump} {forward ? "▸▸" : "◂◂"}
      </p>
      <p className="relative mt-2 text-7xl font-black tabular-nums text-white md:text-9xl" style={{ textShadow: `0 0 24px ${dest.accent}` }}>
        {year ?? traveling.from}
      </p>
      <p className="relative mt-3 max-w-md px-4 font-body text-sm text-white/80">{dest.mood[lang]}</p>
    </div>
  );
}
