// Overlay UI on top of the 3D plaza: skip link, top bar, place dock (links), info panel, shortcuts, loader, HUD.
import { useEffect, useRef, useState } from "react";
import { PLACES, byId } from "../data/places";
import { PlaceLink, useMuseum } from "../state";
import { player } from "../scene/playerState";
import { FILLERS, HOLO, STREET, facing } from "../data/places";
import { memoryStore, useMemory } from "../memory";

export function SkipLink() {
  const { t } = useMuseum();
  return (
    <a href="#places" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-cyan-neon focus:px-4 focus:py-2 focus:font-display focus:text-night">
      {t.skip}
    </a>
  );
}

/** Polite live region announcing where the visitor is. */
export function Announcer() {
  const { announce } = useMuseum();
  return (
    <p className="sr-only" aria-live="polite" role="status">
      {announce}
    </p>
  );
}

export function TopBar() {
  const { t, lang, setLang, mode3d, setMode3d, webgl, glow, setGlow, setHelp, navigate, explore, setExplore } = useMuseum();
  return (
    <header className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <div>
        <a
          href="/"
          onClick={(e) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            navigate("/");
          }}
          className="font-display font-black text-xl md:text-2xl tracking-[0.2em] text-white"
          style={{ textShadow: "0 0 10px #00f0ff, 0 0 24px #00f0ff" }}
        >
          MUSÉE<span className="text-pink-neon" style={{ textShadow: "0 0 10px #ff2bd6" }}>2046</span>
        </a>
        <p className="font-body text-xs md:text-sm text-cyan-100/70">{t.tagline}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 font-body text-sm">
        <button type="button" onClick={() => setHelp(true)} className="neon-btn" aria-haspopup="dialog" aria-keyshortcuts="?">
          ⌨ {t.shortcuts}
        </button>
        {mode3d && (
          <button type="button" onClick={() => setExplore(!explore)} aria-pressed={explore} className="neon-btn">
            {explore ? `🎥 ${t.viewGuided}` : `🚶 ${t.viewExplore}`}
          </button>
        )}
        {webgl && (
          <button type="button" onClick={() => setMode3d(!mode3d)} className="neon-btn">
            {mode3d ? t.mode2d : t.mode3d}
          </button>
        )}
        {mode3d && (
          <button type="button" onClick={() => setGlow(!glow)} aria-pressed={glow} className="neon-btn">
            {glow ? t.glowOn : t.glowOff}
          </button>
        )}
        <button type="button" onClick={() => setLang(lang === "fr" ? "en" : "fr")} className="neon-btn" lang={lang === "fr" ? "en" : "fr"}>
          {lang === "fr" ? "EN" : "FR"}
        </button>
      </div>
    </header>
  );
}

/** Global shortcuts: ← → cycle places, 1–5 jump, Escape deselect, ? help. Moves keyboard focus to the dock link. */
function useShortcuts(linkRefs) {
  const { focused, setFocused, room, entering, help, setHelp, explore, mode3d } = useMuseum();
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.key === "?" || (e.key === "/" && e.shiftKey)) {
        e.preventDefault();
        setHelp(true);
        return;
      }
      if (room || entering || help) return;
      const focusPlace = (i) => {
        const p = PLACES[(i + PLACES.length) % PLACES.length];
        setFocused(p.id);
        linkRefs.current[p.id]?.focus();
      };
      const walking = explore && mode3d;
      if (walking && /^(Arrow|Home$|End$)/.test(e.key) && !document.activeElement?.closest?.("#places")) return; // arrows = walk
      const i = PLACES.findIndex((p) => p.id === focused);
      if (e.key === "ArrowRight" || e.key === "ArrowDown") focusPlace(i < 0 ? 0 : i + 1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") focusPlace(i < 0 ? PLACES.length - 1 : i - 1);
      else if (/^[1-9]$/.test(e.key) && Number(e.key) <= PLACES.length) focusPlace(Number(e.key) - 1);
      else if (e.key === "Home") focusPlace(0);
      else if (e.key === "End") focusPlace(PLACES.length - 1);
      else if (e.key === "Escape") {
        setFocused(null);
        document.activeElement?.blur();
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focused, setFocused, room, entering, help, setHelp, linkRefs, explore, mode3d]);
}

/** Bottom dock: the places as real links (mirrors the 3D buildings; the camera follows keyboard focus). */
export function Dock() {
  const { t, lang, focused, setFocused, room, explore, mode3d } = useMuseum();
  const linkRefs = useRef({});
  useShortcuts(linkRefs);

  // When a room closes, give focus back to its link on the plaza.
  const lastRoom = useRef(room);
  useEffect(() => {
    if (lastRoom.current && !room) linkRefs.current[lastRoom.current]?.focus();
    lastRoom.current = room;
  }, [room]);

  return (
    <nav id="places" tabIndex={-1} aria-label={t.places} className="pointer-events-auto px-3 pb-3 outline-none">
      <ul className="flex flex-wrap justify-center gap-2">
        {PLACES.map((p, i) => {
          const on = focused === p.id;
          return (
            <li key={p.id}>
              <PlaceLink
                place={p}
                aria-current={on ? "true" : undefined}
                aria-keyshortcuts={String(i + 1)}
                onFocus={() => setFocused(p.id)}
                onMouseEnter={() => !explore && setFocused(p.id)}
                data-place={p.id}
                className="inline-block font-display text-[11px] md:text-xs tracking-widest px-3 py-2 rounded-md border-2 bg-night/70 backdrop-blur transition"
                style={{ borderColor: p.color, color: on ? "#05060f" : "#fff", background: on ? p.color : undefined, boxShadow: on ? `0 0 18px ${p.color}` : `0 0 6px ${p.color}55` }}
                innerRef={(el) => (linkRefs.current[p.id] = el)}
              >
                <span className="sr-only">{i + 1}. </span>
                {p.sign[lang]}
                <span className="sr-only"> — {p.title[lang]}</span>
              </PlaceLink>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-center font-body text-[11px] text-cyan-100/60">{explore && mode3d ? t.hintExplore : t.hint}</p>
    </nav>
  );
}

/** Card describing the focused place, with its link. */
export function InfoPanel() {
  const { t, lang, focused, setFocused, entering, room, nearDoor } = useMuseum();
  const p = focused && byId[focused];
  if (!p || entering || room) return null;
  return (
    <section
      key={p.id}
      aria-label={p.title[lang]}
      className="pointer-events-auto animate-fadeUp w-[min(92vw,380px)] rounded-xl border-2 bg-night/80 backdrop-blur-md p-4 font-body text-white"
      style={{ borderColor: p.color, boxShadow: `0 0 24px ${p.color}55` }}
    >
      <h2 className="font-display font-bold tracking-wider text-lg" style={{ color: p.color, textShadow: `0 0 8px ${p.color}` }}>
        {p.title[lang]}
      </h2>
      <p className="mt-2 text-sm text-gray-200 leading-relaxed">{p.blurb[lang]}</p>
      {nearDoor === p.id && (
        <p className="mt-3 font-display text-xs tracking-widest text-white" role="status">
          <kbd className="rounded border px-1.5 py-0.5" style={{ borderColor: p.color }}>E</kbd> / <kbd className="rounded border px-1.5 py-0.5" style={{ borderColor: p.color }}>{lang === "fr" ? "Entrée" : "Enter"}</kbd> {t.pressToEnter}
        </p>
      )}
      {p.challenge && (
        <p className="mt-2 text-xs text-gray-400">
          {t.challenge} : <span className="text-white">{p.challenge.name}</span>
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <PlaceLink place={p} className="flex-1 text-center font-display font-bold tracking-widest rounded-md py-2 text-night" style={{ background: p.color, boxShadow: `0 0 14px ${p.color}` }}>
          {t.enter} ▸<span className="sr-only"> {p.title[lang]}</span>
        </PlaceLink>
        <button type="button" onClick={() => setFocused(null)} className="neon-btn">
          {t.close}
        </button>
      </div>
    </section>
  );
}

/** Keyboard shortcuts dialog (opened with "?" or the top-bar button). */
export function HelpDialog() {
  const { t, help, setHelp } = useMuseum();
  const closeRef = useRef(null);
  const opener = useRef(null);
  useEffect(() => {
    if (!help) return;
    opener.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape" || e.key === "?" || (e.key === "/" && e.shiftKey)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setHelp(false);
      }
      if (e.key === "Tab") {
        e.preventDefault(); // single control: keep focus inside
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      opener.current?.focus?.();
    };
  }, [help, setHelp]);
  if (!help) return null;
  return (
    <div className="fixed inset-0 z-[70] grid place-content-center bg-night/80 backdrop-blur-sm p-4" onClick={() => setHelp(false)}>
      <div role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(e) => e.stopPropagation()} className="w-[min(92vw,520px)] rounded-xl border-2 border-cyan-neon bg-night p-5 font-body text-white shadow-[0_0_30px_#00f0ff55]">
        <h2 id="help-title" className="font-display font-bold tracking-widest text-cyan-neon">
          ⌨ {t.shortcuts}
        </h2>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {t.keys.map(([k, v]) => (
            <div key={k} className="contents">
              <dt>
                <kbd className="rounded border border-white/30 bg-white/10 px-2 py-0.5 font-display text-xs">{k}</kbd>
              </dt>
              <dd className="text-gray-200">{v}</dd>
            </div>
          ))}
        </dl>
        <button ref={closeRef} type="button" onClick={() => setHelp(false)} className="neon-btn mt-5">
          {t.close}
        </button>
      </div>
    </div>
  );
}

/** "Memory sync" loader shown while diving into a building. */
export function SyncLoader() {
  const { t, lang, entering, reduced } = useMuseum();
  const [codes, setCodes] = useState("");
  useEffect(() => {
    if (!entering || reduced) return;
    const id = setInterval(() => setCodes(Array.from({ length: 6 }, () => Math.random().toString(16).slice(2, 6).toUpperCase()).join(" ")), 90);
    return () => clearInterval(id);
  }, [entering, reduced]);
  if (!entering) return null;
  const p = byId[entering];
  return (
    <div role="status" aria-live="assertive" className="fixed inset-0 z-40 grid place-content-center bg-night/60 backdrop-blur-[2px] font-display text-center">
      <p className="tracking-[0.35em] text-sm animate-flicker" style={{ color: p.color, textShadow: `0 0 10px ${p.color}` }}>
        {t.loading}
      </p>
      <p className="mt-2 text-2xl md:text-3xl font-black tracking-widest text-white" style={{ textShadow: `0 0 12px ${p.color}` }}>
        {p.sign[lang]}
      </p>
      <div className="mx-auto mt-5 h-2 w-64 overflow-hidden rounded-full border" style={{ borderColor: p.color }}>
        <div className={`h-full ${reduced ? "w-full" : "sync-bar"}`} style={{ background: p.color, boxShadow: `0 0 12px ${p.color}` }} />
      </div>
      <p className="mt-3 font-mono text-xs text-white/50 h-4" aria-hidden="true">{codes}</p>
    </div>
  );
}

/** HUD frame: corner brackets, scanlines, 2046 clock and the fading "memory integrity" meter. */
export function Hud() {
  const { t, lang, reduced } = useMuseum();
  const [now, setNow] = useState(() => new Date());
  const { integrity } = useMemory();
  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
      // Memories of the future fade slowly (never below 61 %); the Arcade repairs them.
      memoryStore.decay(Math.random() * 0.12);
    }, 1000);
    return () => clearInterval(id);
  }, []);
  const date = new Date(now);
  date.setFullYear(2046);
  const stamp = date.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const color = integrity > 85 ? "#45f882" : integrity > 70 ? "#ffb020" : "#ff2bd6";
  return (
    <>
      <div className="hud-corners pointer-events-none fixed inset-3 z-20" aria-hidden="true" />
      {!reduced && <div className="scanlines pointer-events-none fixed inset-0 z-[21]" aria-hidden="true" />}
      <div className="pointer-events-none fixed right-4 bottom-24 md:bottom-20 z-20 text-right font-display text-[10px] md:text-xs tracking-widest">
        <p className="text-cyan-neon/80">{stamp}</p>
        <p className="mt-1 text-white/70">
          {t.integrity} <span style={{ color, textShadow: `0 0 8px ${color}` }}>{integrity.toFixed(1)} %</span>
        </p>
        <div className="ml-auto mt-1 h-1 w-32 bg-white/10">
          <div className="h-full" style={{ width: `${integrity}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
        </div>
      </div>
    </>
  );
}

/** Radar minimap (explore mode): buildings, doors and the avatar, redrawn every frame without React renders. */
export function Minimap() {
  const { lang, nearDoor } = useMuseum();
  const dot = useRef(null);
  useEffect(() => {
    let raf;
    const loop = () => {
      if (dot.current) dot.current.setAttribute("transform", `translate(${player.x} ${player.z}) rotate(${(-player.heading * 180) / Math.PI})`);
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);
  const rect = (f, fill, opacity, key) => {
    const [w, , d] = f.size;
    const { rotY } = facing(f);
    return (
      <g key={key} transform={`translate(${f.position[0]} ${f.position[2]}) rotate(${(-rotY * 180) / Math.PI})`}>
        <rect x={-w / 2} y={-d / 2} width={w} height={d} fill={fill} opacity={opacity} />
      </g>
    );
  };
  return (
    <div className="pointer-events-none fixed right-4 top-20 z-20 rounded-xl border-2 border-cyan-neon/60 bg-night/75 p-1 shadow-[0_0_16px_#00f0ff55]" aria-hidden="true">
      <svg viewBox={`-27 -48 54 100`} className="h-40 w-24 md:h-52 md:w-28">
        {/* road + sidewalks */}
        <rect x={-STREET.halfWalk} y={-48} width={STREET.halfWalk * 2} height={100} fill="#20232d" />
        <rect x={-STREET.halfRoad} y={-48} width={STREET.halfRoad * 2} height={100} fill="#0b0d15" />
        <line x1="0" y1="-48" x2="0" y2="52" stroke="#d9c24a55" strokeDasharray="2 2" strokeWidth="0.4" />
        <circle cx={HOLO.x} cy={HOLO.z} r={HOLO.r} fill="#00f0ff55" />
        {FILLERS.map((f, i) => rect(f, "#4a4e5c", 0.9, `f${i}`))}
        {PLACES.map((p) => rect(p, p.color, nearDoor === p.id ? 1 : 0.65, p.id))}
        <g ref={dot}>
          <path d="M0 3 L2.2 -2.2 L0 -1 L-2.2 -2.2 Z" fill="#fff" stroke="#ff2bd6" strokeWidth="0.6" />
        </g>
      </svg>
      <span className="sr-only">{lang}</span>
    </div>
  );
}

/** On-screen controls for touch screens (explore mode): they send the same keys as a keyboard. */
export function TouchPad() {
  const { t, nearDoor } = useMuseum();
  const [coarse] = useState(() => matchMedia("(pointer: coarse)").matches);
  if (!coarse) return null;
  const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));
  const pad = (code, label, cls) => (
    <button
      type="button"
      aria-label={label}
      className={`h-14 w-14 rounded-xl border-2 border-cyan-neon/70 bg-night/70 text-2xl text-cyan-neon active:bg-cyan-neon/30 ${cls}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        send("keydown", code);
      }}
      onPointerUp={() => send("keyup", code)}
      onPointerCancel={() => send("keyup", code)}
    >
      {label}
    </button>
  );
  return (
    <div className="pointer-events-auto fixed bottom-28 left-4 z-30 grid grid-cols-3 gap-1 select-none touch-none">
      <span />
      {pad("KeyW", "▲")}
      <span />
      {pad("KeyA", "◀")}
      {pad("KeyS", "▼")}
      {pad("KeyD", "▶")}
      {nearDoor && (
        <button type="button" className="col-span-3 mt-1 h-12 rounded-xl bg-cyan-neon font-display font-bold text-night" onClick={() => send("keydown", "KeyE")}>
          {t.enter} ▸
        </button>
      )}
    </div>
  );
}
