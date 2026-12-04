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
      fr: "Les collections du musée… et la machine temporelle : la grande porte mène 20 ans plus tard, la porte arrière 20 ans plus tôt.",
      en: "The museum's collections… and the time machine: the main door leads 20 years later, the back door 20 years earlier.",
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
    // each product has its own page: /<era>/sport-lab/<item>
    items: [
      { id: "chaussettes", fr: "Chaussettes RS 100", en: "RS 100 socks" },
      { id: "gravel", fr: "Vélo gravel GRVL AF", en: "GRVL AF gravel bike" },
    ],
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

// ---- street layout (identical in every era) ----
export const STREET = { halfRoad: 7, halfWalk: 11, zStart: 50, zEnd: -34 };
export const ROUNDABOUT = { x: 0, z: -24, r: 3.4 }; // in front of the tower (fountain / hologram depending on the era)
export const SPAWN = { x: 0, z: 44, heading: Math.PI }; // avenue entrance, looking toward the tower
export const ARRIVAL = { x: 0, z: -30.5, heading: 0 }; // after a time jump: in front of the tower, looking down the avenue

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

/**
 * Doors of a building, given the neighbouring eras.
 * - every building: one centre door → its room
 * - the tower: centre door → next era (or its collections in the last era), side "back door" → previous era
 * `offset` = position along the facade (local x), `action` = { type: "room" } | { type: "era", to }.
 */
export function doorsFor(place, { next, prev }) {
  if (place.id !== "tower") return [{ id: place.id, place, offset: 0, width: 1.9, action: { type: "room" } }];
  const doors = [
    next
      ? { id: "tower-next", place, offset: 0, width: 2.6, action: { type: "era", to: next } }
      : { id: "tower-room", place, offset: 0, width: 2.6, action: { type: "room" } },
  ];
  if (prev) doors.push({ id: "tower-prev", place, offset: -place.size[0] * 0.33, width: 1.6, action: { type: "era", to: prev } });
  return doors;
}

/** World position of a door (on the sidewalk, just in front of the facade). */
export function doorPoint(door, ahead = 1.2) {
  const { place, offset } = door;
  const { dx, dz } = facing(place);
  const half = place.size[2] / 2 + ahead;
  // local x axis of the building in world space: (cos rotY, -sin rotY)
  const rx = Math.cos(place.rotY ?? 0);
  const rz = -Math.sin(place.rotY ?? 0);
  return { x: place.position[0] + dx * half + rx * offset, z: place.position[2] + dz * half + rz * offset };
}
