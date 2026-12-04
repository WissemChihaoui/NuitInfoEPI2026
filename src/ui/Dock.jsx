// Bottom dock: the six places as real links (the camera follows keyboard focus) + global keyboard shortcuts.
import { useEffect, useRef } from "react";
import { PLACES } from "../data/places";
import { PlaceLink, useMuseum } from "../state/MuseumProvider";

const isTyping = () => ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);

/** ← → (guided view) / 1–6 / Home / End move focus between places; Escape deselects; ? opens the help. */
function useShortcuts(linkRefs) {
  const { focused, setFocused, room, entering, traveling, help, setHelp, explore, mode3d } = useMuseum();
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping()) return;
      if (e.key === "?" || (e.key === "/" && e.shiftKey)) {
        e.preventDefault();
        return setHelp(true);
      }
      if (room || entering || traveling || help) return;
      const inDock = !!document.activeElement?.closest?.("#places");
      if (explore && mode3d && /^(Arrow|Home$|End$)/.test(e.key) && !inDock) return; // arrows = walking
      const focusPlace = (i) => {
        const p = PLACES[(i + PLACES.length) % PLACES.length];
        setFocused(p.id);
        linkRefs.current[p.id]?.focus();
      };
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
  }, [focused, setFocused, room, entering, traveling, help, setHelp, linkRefs, explore, mode3d]);
}

export default function Dock() {
  const { t, lang, focused, setFocused, room, explore, mode3d } = useMuseum();
  const linkRefs = useRef({});
  useShortcuts(linkRefs);

  // When a room closes, give focus back to its link.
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
                innerRef={(el) => (linkRefs.current[p.id] = el)}
                aria-current={on ? "true" : undefined}
                aria-keyshortcuts={String(i + 1)}
                onFocus={() => setFocused(p.id)}
                onMouseEnter={() => !explore && setFocused(p.id)}
                className="inline-block rounded-md border-2 bg-night/70 px-3 py-2 font-display text-[11px] tracking-widest backdrop-blur transition md:text-xs"
                style={{ borderColor: p.color, color: on ? "#05060f" : "#fff", background: on ? p.color : undefined, boxShadow: on ? `0 0 18px ${p.color}` : `0 0 6px ${p.color}55` }}
              >
                <span className="sr-only">{i + 1}. </span>
                {p.sign[lang]}
                <span className="sr-only"> — {p.title[lang]}</span>
              </PlaceLink>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-center font-body text-[11px] text-white/70">{explore && mode3d ? t.hintExplore : t.hint}</p>
    </nav>
  );
}
