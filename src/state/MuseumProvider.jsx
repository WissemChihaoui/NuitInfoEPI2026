// App state: preferences, the URL route (era + room), selection, and the two transitions
// (diving into a room, jumping to another era). Components read it with useMuseum().
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ERAS, nextEra, prevEra } from "../data/eras";
import { ARRIVAL, PLACES, byId, doorsFor } from "../data/places";
import { placePlayer } from "../scene/player/playerState";
import { STRINGS } from "./i18n";
import { eraPath, isModifiedClick, parsePath, roomPath } from "./router";
import { earnTokens } from "./wallet";

const Ctx = createContext(null);
export const useMuseum = () => useContext(Ctx);

const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
const DIVE_MS = 1600;
const WARP_MS = 2200;

const hasWebGL = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};

/** A boolean / string preference persisted in localStorage. */
function usePref(key, initial) {
  const [value, setValue] = useState(() => {
    const v = localStorage.getItem(key);
    return v === null ? initial : typeof initial === "boolean" ? v === "true" : v;
  });
  useEffect(() => localStorage.setItem(key, String(value)), [key, value]);
  return [value, setValue];
}

function readRoute() {
  const r = parsePath(location.pathname);
  if (r.canonical) history.replaceState(null, "", r.canonical);
  return { era: r.era, room: r.room, item: r.item };
}

export function MuseumProvider({ children }) {
  const webgl = useMemo(hasWebGL, []);
  const [lang, setLang] = usePref("museum.lang", "fr");
  const [mode3dPref, setMode3d] = usePref("museum.3d", true);
  const [effects, setEffects] = usePref("museum.effects", true);
  const [explore, setExplore] = usePref("museum.explore", true);
  const [reduced, setReduced] = useState(reducedQuery.matches);
  const [route, setRoute] = useState(readRoute);
  const [focused, setFocused] = useState(route.room);
  const [hovered, setHovered] = useState(null);
  const [nearDoor, setNearDoor] = useState(null);
  const [entering, setEntering] = useState(null); // place id while diving into it
  const [traveling, setTraveling] = useState(null); // { from, to } during a time jump
  const [help, setHelp] = useState(false);
  const [announce, setAnnounce] = useState("");
  const timer = useRef(null);
  const routeRef = useRef(route);
  routeRef.current = route;

  const mode3d = webgl && mode3dPref;
  const { era, room, item } = route;
  const theme = ERAS[era];
  const t = STRINGS[lang];
  const next = nextEra(era);
  const prev = prevEra(era);
  const doors = useMemo(() => PLACES.flatMap((p) => doorsFor(p, { next, prev })), [next, prev]);

  useEffect(() => {
    const on = () => setReduced(reducedQuery.matches);
    reducedQuery.addEventListener("change", on);
    return () => reducedQuery.removeEventListener("change", on);
  }, []);
  useEffect(() => void (document.documentElement.lang = lang), [lang]);

  // Browser back / forward.
  useEffect(() => {
    const onPop = () => {
      clearTimeout(timer.current);
      setEntering(null);
      setTraveling(null);
      const r = readRoute();
      setRoute(r);
      if (r.room) setFocused(r.room);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Page title + screen-reader announcement on every navigation.
  useEffect(() => {
    const p = room && byId[room];
    const sub = p && item ? p.items.find((i) => i.id === item)[lang] : null;
    const where = p ? (sub ? `${sub} · ${p.title[lang]}` : p.title[lang]) : null;
    document.title = where ? `${where} · ${era} — MUSÉE 2046` : `${theme.name[lang]} — MUSÉE 2046`;
    setAnnounce(where ? t.youAreIn(where) : `${t.arrived(theme.name[lang])}. ${theme.mood[lang]}`);
  }, [room, item, era, lang, t, theme]);

  // Visiting a room for the first time earns tokens for the Chrono Casino.
  useEffect(() => {
    if (room) earnTokens("room", room, byId[room].title[lang]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room]);

  const navigate = useCallback((path) => {
    if (location.pathname !== path) history.pushState(null, "", path);
    const r = parsePath(path);
    setRoute({ era: r.era, room: r.room, item: r.item });
  }, []);

  /** Enter a place's room: camera dive + loader in 3D, then the room URL. */
  const enter = useCallback(
    (id) => {
      clearTimeout(timer.current);
      setFocused(id);
      const path = roomPath(routeRef.current.era, byId[id]);
      if (!mode3d || routeRef.current.room) return navigate(path); // 2D, or room → room: direct
      setEntering(id);
      timer.current = setTimeout(() => {
        setEntering(null);
        navigate(path);
      }, reduced ? 250 : DIVE_MS);
    },
    [mode3d, navigate, reduced],
  );

  /** Jump to another era through the tower: time-warp overlay, then the avenue of that era. */
  const travel = useCallback(
    (to) => {
      clearTimeout(timer.current);
      setEntering(null);
      setTraveling({ from: routeRef.current.era, to });
      timer.current = setTimeout(
        () => {
          placePlayer(ARRIVAL); // step out in front of the tower, facing the avenue
          setFocused(null);
          setNearDoor(null);
          setTraveling(null);
          navigate(eraPath(to));
        },
        reduced ? 400 : WARP_MS,
      );
    },
    [navigate, reduced],
  );

  /** Use a door: room or time jump. */
  const openDoor = useCallback((door) => (door.action.type === "era" ? travel(door.action.to) : enter(door.place.id)), [travel, enter]);

  const leave = useCallback(() => navigate(eraPath(routeRef.current.era)), [navigate]);

  const value = {
    t, lang, setLang, webgl, mode3d, setMode3d, effects, setEffects, explore, setExplore, reduced,
    era, room, item, theme, next, prev, doors,
    focused, setFocused, hovered, setHovered, nearDoor, setNearDoor,
    entering, traveling, help, setHelp, announce,
    navigate, enter, travel, openDoor, leave,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Link to a room of the current era: real <a href>; a plain click plays the in-world transition. */
export function PlaceLink({ place, children, innerRef, ...props }) {
  const { era, enter } = useMuseum();
  return (
    <a
      ref={innerRef}
      href={roomPath(era, place)}
      onClick={(e) => {
        if (isModifiedClick(e)) return;
        e.preventDefault();
        enter(place.id);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

/** Link to the avenue of an era; a plain click plays the time jump (or just goes back to the avenue of the current era). */
export function EraLink({ year, children, ...props }) {
  const { era, travel, navigate } = useMuseum();
  return (
    <a
      href={eraPath(year)}
      onClick={(e) => {
        if (isModifiedClick(e)) return;
        e.preventDefault();
        if (year === era) navigate(eraPath(year));
        else travel(year);
      }}
      {...props}
    >
      {children}
    </a>
  );
}
