import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { PLACES, byId } from "../data/places";
import { EXHIBITS, TOURS, tourSteps } from "../data/exhibits";
import { PlaceLink, useMuseum } from "../state/MuseumProvider";
import Breakout from "./Breakout";
import LithaLoader from "../ui/LithaLoader";

// The Chrono Casino (CGI) and the Sport Lab (Decathlon) are their own bundles, loaded when the room opens.
const ChronoCasino = lazy(() => import("./casino/ChronoCasino"));
const SportLab = lazy(() => import("./sportlab/SportLab"));
import { isModifiedClick } from "../state/router";
import { useMemory } from "../state/memory";
import { earnTokens } from "../state/wallet";

const GLYPHS = "▓▒░█▚▞◢◣◤◥⌁⌇";
const scramble = (text) => text.replace(/\S/g, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);

function Timeline({ items, lockable = false }) {
  const { lang } = useMuseum();
  const { unlocked } = useMemory();
  return (
    <ol className="relative border-l-2 border-cyan-neon/40 ml-3 space-y-4">
      {items.map((e, i) => {
        const c = e.future ? "#ff2bd6" : "#00f0ff";
        return (
          <li key={e.id} className="pl-5 relative animate-fadeUp" style={{ animationDelay: `${i * 40}ms` }}>
            <span className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2" style={{ borderColor: c, background: "#05060f", boxShadow: `0 0 10px ${c}` }} />
            <p className="font-display font-bold tracking-wider" style={{ color: c }}>
              {e.year}
              {e.future && <span className="ml-2 text-[10px] font-body font-normal text-pink-200/80 tracking-normal">{lang === "fr" ? "souvenir du futur · fiction" : "memory of the future · fiction"}</span>}
            </p>
            {lockable && !unlocked.has(e.id) ? (
              <p className="text-gray-400">
                <span aria-hidden="true" className="font-mono text-pink-300/40">{scramble(e[lang]).slice(0, 48)}</span>
                <span className="block text-sm">
                  🔒 {lang === "fr" ? "Mémoire corrompue — à libérer : " : "Corrupted memory — free it: "}
                  <RoomLink id="arcade" /> · <RoomLink id="casino" />
                </span>
              </p>
            ) : (
              <p className={`text-gray-100 ${e.future ? "future-memory" : ""}`} style={e.future ? { animationDelay: `${i * 0.7}s` } : undefined}>
                {e[lang]}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Inline link to another room, using its title. */
function RoomLink({ id }) {
  const { lang } = useMuseum();
  const place = byId[id];
  return (
    <PlaceLink place={place} className="underline" style={{ color: place.color }}>
      {place.title[lang]}
    </PlaceLink>
  );
}

/** Holo-Théâtre: pick a themed route and step through its exhibits. */
function GuidedTours() {
  const { lang } = useMuseum();
  const [tour, setTour] = useState(null);
  const [step, setStep] = useState(0);
  const nextRef = useRef(null);

  useEffect(() => nextRef.current?.focus(), [tour]);

  // Reaching the last stop of a tour earns tokens (once per tour, checked by the server).
  useEffect(() => {
    if (tour && step === tourSteps(tour.id).length - 1) earnTokens("tour", tour.id, tour[lang]);
  }, [tour, step, lang]);

  // ← → step through the tour (when no text field is focused).
  useEffect(() => {
    if (!tour) return;
    const n = tourSteps(tour.id).length;
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      if (e.key === "ArrowRight") setStep((s) => Math.min(n - 1, s + 1));
      else if (e.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tour]);

  if (!tour) {
    return (
      <ul className="grid gap-4 sm:grid-cols-2">
        {TOURS.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => {
                setTour(t);
                setStep(0);
              }}
              className="w-full h-full text-left rounded-xl border-2 bg-night/70 p-4 transition hover:-translate-y-0.5"
              style={{ borderColor: t.color, boxShadow: `0 0 14px ${t.color}44` }}
            >
              <span className="font-display font-bold tracking-widest" style={{ color: t.color }}>
                {t[lang]}
              </span>
              <span className="mt-2 block text-sm text-gray-300">{lang === "fr" ? t.introFr : t.introEn}</span>
              <span className="mt-2 block text-xs text-gray-500">
                {tourSteps(t.id).length} {lang === "fr" ? "étapes" : "stops"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    );
  }

  const steps = tourSteps(tour.id);
  const e = steps[step];
  return (
    <div className="rounded-xl border-2 bg-night/70 p-5" style={{ borderColor: tour.color, boxShadow: `0 0 20px ${tour.color}44` }}>
      <p className="font-display text-xs tracking-[0.3em]" style={{ color: tour.color }}>
        {tour[lang]} · {step + 1}/{steps.length}
      </p>
      <div key={e.id} className="mt-4 animate-fadeUp" aria-live="polite">
        <p className="font-display font-black text-5xl" style={{ color: e.future ? "#ff2bd6" : tour.color, textShadow: `0 0 16px ${e.future ? "#ff2bd6" : tour.color}` }}>
          {e.year}
        </p>
        {e.future && <p className="text-xs text-pink-200/80 mt-1">{lang === "fr" ? "souvenir du futur · fiction" : "memory of the future · fiction"}</p>}
        <p className={`mt-3 text-lg text-gray-100 ${e.future ? "future-memory" : ""}`}>{e[lang]}</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="neon-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
          ← {lang === "fr" ? "Précédent" : "Previous"}
        </button>
        {step < steps.length - 1 ? (
          <button ref={nextRef} type="button" className="neon-btn" onClick={() => setStep(step + 1)}>
            {lang === "fr" ? "Suivant" : "Next"} →
          </button>
        ) : (
          <button ref={nextRef} type="button" className="neon-btn" onClick={() => setTour(null)}>
            {lang === "fr" ? "Fin du parcours · autres parcours" : "End of route · other routes"}
          </button>
        )}
        <button type="button" className="neon-btn ml-auto" onClick={() => setTour(null)}>
          {lang === "fr" ? "Changer de parcours" : "Change route"}
        </button>
      </div>
    </div>
  );
}

function RoomContent({ place }) {
  const { era, lang, t } = useMuseum();
  if (place.id === "tower") return <Timeline items={EXHIBITS.filter((e) => !e.future && e.year <= era)} />;
  if (place.id === "archives") return <Timeline items={EXHIBITS.filter((e) => e.future)} lockable />;
  if (place.id === "arcade") return <Breakout />;
  if (place.id === "theatre") return <GuidedTours />;
  if (place.id === "casino" || place.id === "sport") {
    const Room = place.id === "casino" ? ChronoCasino : SportLab;
    return (
      <Suspense
        fallback={
          <p className="animate-flicker font-display tracking-widest" style={{ color: place.color }}>
            …
            <LithaLoader title={t.brewingRoom(place.title[lang])} drink={place.id === "sport" ? "cappuccino" : "long"} />
          </p>
        }
      >
        <Room />
      </Suspense>
    );
  }
  return null;
}

const WIDE_ROOMS = new Set(["casino", "sport"]); // rooms that need the full width

/** Links to the other places, so visitors can go room to room. */
function OtherRooms({ current }) {
  const { t, lang } = useMuseum();
  return (
    <nav aria-label={t.otherRooms} className="mt-12 border-t border-white/10 pt-6">
      <h3 data-demolish="words" className="font-display text-xs tracking-[0.3em] text-white/60">{t.otherRooms}</h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {PLACES.filter((p) => p.id !== current).map((p) => (
          <li key={p.id}>
            <PlaceLink
              place={p}
              data-demolish
              className="inline-block rounded-md border-2 px-3 py-2 font-display text-xs tracking-widest text-white transition hover:text-night"
              style={{ borderColor: p.color, boxShadow: `0 0 8px ${p.color}55` }}
              onMouseEnter={(e) => (e.currentTarget.style.background = p.color)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "")}
            >
              {p.sign[lang]}
              <span className="sr-only"> — {p.title[lang]}</span>
            </PlaceLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function RoomOverlay() {
  const { t, lang, era, room, leave } = useMuseum();
  const dialogRef = useRef(null);
  const headingRef = useRef(null);

  useEffect(() => {
    if (!room) return;
    headingRef.current?.focus();
    dialogRef.current?.scrollTo(0, 0);
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        leave();
        return;
      }
      // Keep keyboard focus inside the room (modal).
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = [...dialogRef.current.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')];
      if (!items.length) return;
      const first = items[0];
      const last = items.at(-1);
      if (e.shiftKey && (document.activeElement === first || document.activeElement === headingRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [room, leave]);

  if (!room) return null;
  const p = byId[room];
  return (
    <div ref={dialogRef} className="fixed inset-0 z-50 bg-night/85 backdrop-blur-md overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="room-title">
      <div className={`mx-auto ${WIDE_ROOMS.has(p.id) ? "max-w-6xl" : "max-w-3xl"} p-5 md:p-10 font-body text-white`}>
        <a
          href={`/${era}`}
          onClick={(e) => {
            if (isModifiedClick(e)) return;
            e.preventDefault();
            leave();
          }}
          className="neon-btn mb-6 inline-block"
          data-demolish
        >
          ← {t.back}
        </a>
        <h2
          ref={headingRef}
          tabIndex={-1}
          id="room-title"
          data-demolish="words"
          className="font-display font-black text-3xl md:text-4xl tracking-widest animate-glitch outline-none"
          style={{ color: p.color, textShadow: `0 0 10px ${p.color}, 0 0 28px ${p.color}` }}
        >
          {p.title[lang]}
        </h2>
        <p data-demolish="words" className="mt-3 mb-8 text-gray-300">
          {p.blurb[lang]}
        </p>
        <RoomContent key={p.id} place={p} />
        <OtherRooms current={p.id} />
      </div>
    </div>
  );
}
