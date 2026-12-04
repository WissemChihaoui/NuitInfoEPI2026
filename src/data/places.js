// The avenue: one building per area of the museum, on both sides of the street; the tower closes the avenue.
// Positions are world units (y = up). size = [frontage, height, depth]; rotY turns the door toward the street.
// `challenge` = the Nuit de l'Info partner challenge hosted inside (null for museum content).
export const PLACES = [
  {
    id: "tower",
    path: "/musee",
    color: "#00f0ff",
    position: [0, 0, -40],
    size: [14, 30, 10],
    rotY: 0,
    sign: { fr: "MUSÉE 2046", en: "MUSEUM 2046" },
    title: { fr: "La Tour des Réussites", en: "The Tower of Achievements" },
    blurb: {
      fr: "Les collections permanentes : 40 ans de découvertes, d'inventions et d'aventures humaines (2006 → 2046).",
      en: "The permanent collections: 40 years of discoveries, inventions and human adventures (2006 → 2046).",
    },
    challenge: null,
  },
  {
    id: "casino",
    path: "/chrono-casino",
    color: "#ff2bd6",
    position: [-16.5, 0, 24],
    size: [10, 16, 10],
    rotY: Math.PI / 2,
    sign: { fr: "CHRONO CASINO", en: "CHRONO CASINO" },
    title: { fr: "Le Chrono Casino", en: "The Chrono Casino" },
    blurb: {
      fr: "Montez dans la fusée temporelle : plus vous allez loin vers 2046, plus l'expo débloquée est rare… si la mémoire tient.",
      en: "Board the time rocket: the further toward 2046, the rarer the exhibit you unlock… if the memory holds.",
    },
    challenge: { name: "CGI — All in sur l'expérience utilisateur", short: "CGI" },
  },
  {
    id: "sport",
    path: "/sport-lab",
    color: "#2f7bff",
    position: [16.5, 0, 22],
    size: [11, 12, 10],
    rotY: -Math.PI / 2,
    sign: { fr: "SPORT LAB 2046", en: "SPORT LAB 2046" },
    title: { fr: "Le Sport Lab", en: "The Sport Lab" },
    blurb: {
      fr: "La boutique du musée : chaque équipement a sa fiche produit caméléon, de la paire de chaussettes au vélo Gravel.",
      en: "The museum shop: every item gets its own chameleon product page, from socks to a Gravel bike.",
    },
    challenge: { name: "Decathlon — Description Produit Caméléon", short: "Decathlon" },
  },
  {
    id: "archives",
    path: "/archives",
    color: "#9d5cff",
    position: [-16, 0, 4],
    size: [9, 11, 9],
    rotY: Math.PI / 2,
    sign: { fr: "ARCHIVES DU FUTUR", en: "FUTURE ARCHIVES" },
    title: { fr: "Les Archives du Futur", en: "The Future Archives" },
    blurb: {
      fr: "Les souvenirs rapportés de 2046 (2026 → 2046). Ils s'effacent déjà : consultez-les avant qu'il ne soit trop tard.",
      en: "Memories brought back from 2046 (2026 → 2046). They are already fading: see them before it's too late.",
    },
    challenge: null,
  },
  {
    id: "theatre",
    path: "/holo-theatre",
    color: "#ffb020",
    position: [16, 0, 2],
    size: [10, 9, 9],
    rotY: -Math.PI / 2,
    sign: { fr: "HOLO-THÉÂTRE", en: "HOLO-THEATRE" },
    title: { fr: "Le Holo-Théâtre", en: "The Holo-Theatre" },
    blurb: {
      fr: "Les visites guidées holographiques : choisissez un parcours et laissez-vous guider à travers 40 ans de réussites.",
      en: "Holographic guided tours: pick a route and be guided through 40 years of achievements.",
    },
    challenge: null,
  },
  {
    id: "arcade",
    path: "/arcade",
    color: "#45f882",
    position: [-16, 0, -14],
    size: [9, 10, 9],
    rotY: Math.PI / 2,
    sign: { fr: "ARCADE // BREACH", en: "ARCADE // BREACH" },
    title: { fr: "L'Arcade du Pare-feu", en: "The Firewall Arcade" },
    blurb: {
      fr: "Les souvenirs de 2046 sont bloqués derrière un pare-feu corrompu. Cassez-le pour les libérer… jusqu'à démolir le site lui-même.",
      en: "The memories of 2046 are stuck behind a corrupted firewall. Break it to set them free… until you demolish the site itself.",
    },
    challenge: { name: "Capgemini — Casse-site", short: "Casse-brique" },
  },
];

export const byId = Object.fromEntries(PLACES.map((p) => [p.id, p]));
export const byPath = (path) => PLACES.find((p) => p.path === path.replace(/\/+$/, "")) ?? null;

// ---- street layout ----
export const STREET = { halfRoad: 7, halfWalk: 11, zStart: 50, zEnd: -34 };
export const HOLO = { x: 0, z: -24, r: 3.4 }; // roundabout hologram in front of the tower
export const SPAWN = { x: 0, z: 44, heading: Math.PI }; // entrance of the avenue, looking toward the tower

// Decorative buildings filling the street walls (not enterable). style: medina | modern
export const FILLERS = [
  { position: [-15.5, 0, 39], size: [9, 8, 9], rotY: Math.PI / 2, style: "medina", accent: "#00f0ff" },
  { position: [-15, 0, 13.5], size: [7, 7, 8], rotY: Math.PI / 2, style: "medina", accent: "#ff2bd6" },
  { position: [-15, 0, -5], size: [7, 18, 8], rotY: Math.PI / 2, style: "modern", accent: "#9d5cff" },
  { position: [-15.5, 0, -27], size: [9, 22, 9], rotY: Math.PI / 2, style: "modern", accent: "#00f0ff" },
  { position: [15.5, 0, 38], size: [10, 9, 9], rotY: -Math.PI / 2, style: "medina", accent: "#ffb020" },
  { position: [15, 0, 12], size: [8, 6, 8], rotY: -Math.PI / 2, style: "medina", accent: "#45f882" },
  { position: [15.5, 0, -10], size: [11, 20, 9], rotY: -Math.PI / 2, style: "modern", accent: "#ff2bd6" },
  { position: [15.5, 0, -27], size: [9, 8, 9], rotY: -Math.PI / 2, style: "medina", accent: "#00f0ff" },
];

/** Door direction of a building (unit vector in the ground plane) + its Y rotation. */
export function facing(place) {
  const rotY = place.rotY ?? 0;
  return { dx: Math.sin(rotY), dz: Math.cos(rotY), rotY };
}
