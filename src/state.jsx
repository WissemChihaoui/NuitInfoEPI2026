import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { PLACES, byId, byPath } from "./data/places";

const T = {
  fr: {
    tagline: "Musée des réussites de l'Humanité · 2006 → 2046",
    mode2d: "Mode 2D / accessible",
    mode3d: "Mode 3D",
    glowOn: "Effets : élevés",
    glowOff: "Effets : réduits",
    integrity: "INTÉGRITÉ MÉMOIRE",
    enter: "Entrer",
    back: "Retour à la place",
    challenge: "Défi",
    hint: "Tab ou ← → pour choisir un lieu · Entrée pour entrer · 1–6 accès direct · ? raccourcis",
    hintExplore: "ZQSD / WASD / flèches : marcher · Maj : courir · E ou Entrée devant une porte : entrer · 1–6 : liens · ? : raccourcis",
    viewExplore: "Explorer à pied",
    viewGuided: "Vue guidée",
    pressToEnter: "pour entrer",
    loading: "SYNCHRONISATION MÉMOIRE",
    soon: "Salle en construction — branchement du défi prévu ici.",
    places: "Lieux du musée",
    otherRooms: "Autres salles",
    close: "Fermer",
    noWebgl: "La 3D n'est pas disponible sur cet appareil : affichage du plan 2D.",
    skip: "Aller aux lieux du musée",
    shortcuts: "Raccourcis clavier",
    plaza: "La place",
    youAreIn: (n) => `Vous êtes dans : ${n}`,
    backToPlaza: "Retour sur la place",
    keys: [
      ["Tab / Maj+Tab", "Passer d'un lien à l'autre"],
      ["ZQSD / WASD / flèches", "Marcher (mode Explorer à pied) · Maj : courir"],
      ["E / Entrée", "Entrer par la porte devant vous"],
      ["← →", "Vue guidée : lieu précédent / suivant (la caméra suit)"],
      ["1 – 6", "Aller directement à un lieu"],
      ["Entrée", "Entrer dans le lieu sélectionné"],
      ["Échap", "Quitter une salle / désélectionner"],
      ["← → (visite guidée)", "Étape précédente / suivante"],
      ["← → / Q D, Espace, P (Arcade)", "Raquette, lancer la balle, pause"],
      ["?", "Afficher ces raccourcis"],
    ],
  },
  en: {
    tagline: "Museum of Humanity's achievements · 2006 → 2046",
    mode2d: "2D / accessible mode",
    mode3d: "3D mode",
    glowOn: "Effects: high",
    glowOff: "Effects: low",
    integrity: "MEMORY INTEGRITY",
    enter: "Enter",
    back: "Back to the plaza",
    challenge: "Challenge",
    hint: "Tab or ← → to pick a place · Enter to go in · 1–6 direct access · ? shortcuts",
    hintExplore: "WASD / arrows: walk · Shift: run · E or Enter at a door: go in · 1–6: links · ?: shortcuts",
    viewExplore: "Explore on foot",
    viewGuided: "Guided view",
    pressToEnter: "to go in",
    loading: "MEMORY SYNC",
    soon: "Room under construction — the challenge plugs in here.",
    places: "Museum places",
    otherRooms: "Other rooms",
    close: "Close",
    noWebgl: "3D is not available on this device: showing the 2D map.",
    skip: "Skip to the museum places",
    shortcuts: "Keyboard shortcuts",
    plaza: "The plaza",
    youAreIn: (n) => `You are in: ${n}`,
    backToPlaza: "Back on the plaza",
    keys: [
      ["Tab / Shift+Tab", "Move between links"],
      ["WASD / arrows", "Walk (Explore on foot mode) · Shift: run"],
      ["E / Enter", "Go through the door in front of you"],
      ["← →", "Guided view: previous / next place (the camera follows)"],
      ["1 – 6", "Jump to a place"],
      ["Enter", "Go into the selected place"],
      ["Escape", "Leave a room / deselect"],
      ["← → (guided tour)", "Previous / next stop"],
      ["← → / A D, Space, P (Arcade)", "Paddle, launch the ball, pause"],
      ["?", "Show these shortcuts"],
    ],
  },
};

const hasWebGL = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};

const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
const Ctx = createContext(null);
export const useMuseum = () => useContext(Ctx);

/** Place id for the current URL (null = the plaza). Unknown paths fall back to the plaza. */
function roomFromLocation() {
  const p = byPath(location.pathname);
  if (!p && location.pathname !== "/") history.replaceState(null, "", "/");
  return p?.id ?? null;
}

export function MuseumProvider({ children }) {
  const webgl = useMemo(hasWebGL, []);
  const [lang, setLang] = useState(localStorage.getItem("museum.lang") || "fr");
  const [mode3d, setMode3d] = useState(webgl && localStorage.getItem("museum.mode") !== "2d");
  const [glow, setGlow] = useState(localStorage.getItem("museum.glow") !== "off");
  const [explore, setExplore] = useState(localStorage.getItem("museum.view") !== "guided"); // 3rd-person walking vs guided camera
  const [nearDoor, setNearDoor] = useState(null); // place id whose door the avatar stands at
  const [reduced, setReduced] = useState(reducedQuery.matches);
  const [room, setRoom] = useState(roomFromLocation); // place id of the open room (from the URL)
  const [focused, setFocused] = useState(room); // place id the camera looks at
  const [hovered, setHovered] = useState(null); // place id under the pointer
  const [entering, setEntering] = useState(null); // place id while the loader plays
  const [announce, setAnnounce] = useState("");
  const [help, setHelp] = useState(false);
  const enterTimer = useRef(null);
  const roomRef = useRef(room);
  roomRef.current = room;
  const t = T[lang];

  useEffect(() => {
    const on = () => setReduced(reducedQuery.matches);
    reducedQuery.addEventListener("change", on);
    return () => reducedQuery.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem("museum.lang", lang);
  }, [lang]);
  useEffect(() => localStorage.setItem("museum.mode", mode3d ? "3d" : "2d"), [mode3d]);
  useEffect(() => localStorage.setItem("museum.glow", glow ? "on" : "off"), [glow]);
  useEffect(() => localStorage.setItem("museum.view", explore ? "explore" : "guided"), [explore]);

  // Browser back / forward.
  useEffect(() => {
    const onPop = () => {
      clearTimeout(enterTimer.current);
      setEntering(null);
      const id = roomFromLocation();
      setRoom(id);
      if (id) setFocused(id);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Page title + screen-reader announcement on every navigation.
  useEffect(() => {
    const p = room && byId[room];
    document.title = p ? `${p.title[lang]} — MUSÉE 2046` : `MUSÉE 2046 — ${t.tagline}`;
    setAnnounce(p ? t.youAreIn(p.title[lang]) : t.youAreIn(t.plaza));
  }, [room, lang, t]);

  /** Go to a URL inside the museum (pushes history). */
  const navigate = useCallback((path) => {
    if (location.pathname !== path) history.pushState(null, "", path);
    setRoom(byPath(path)?.id ?? null);
  }, []);

  /** Enter a place: camera dives in, "memory sync" loader, then the room's URL opens. */
  const enter = useCallback(
    (id) => {
      clearTimeout(enterTimer.current);
      setFocused(id);
      // 2D mode, or going room → room: switch directly (no dive animation behind the open room).
      if (!mode3d || roomRef.current) return navigate(byId[id].path);
      setEntering(id);
      enterTimer.current = setTimeout(() => {
        setEntering(null);
        navigate(byId[id].path);
      }, reduced ? 250 : 1600);
    },
    [mode3d, navigate, reduced],
  );

  const leave = useCallback(() => navigate("/"), [navigate]);

  const value = {
    t, lang, setLang, webgl, mode3d, setMode3d, glow, setGlow, reduced,
    focused, setFocused, hovered, setHovered, entering, room, enter, leave, navigate,
    announce, help, setHelp, places: PLACES, explore, setExplore, nearDoor, setNearDoor,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Real link to a place: works with middle-click / new tab; a normal click runs the in-world transition. */
export function PlaceLink({ place, children, innerRef, ...props }) {
  const { enter } = useMuseum();
  return (
    <a
      ref={innerRef}
      href={place.path}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        enter(place.id);
      }}
      {...props}
    >
      {children}
    </a>
  );
}
