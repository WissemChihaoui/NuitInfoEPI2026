// The three eras of the same avenue. Every visual difference between 2006, 2026 and 2046 lives here as data;
// components read the current era's theme and never test the year themselves.

export const ERA_YEARS = [2006, 2026, 2046];
export const DEFAULT_ERA = 2026; // the present: you just came back from 2046

export const nextEra = (year) => ERA_YEARS[ERA_YEARS.indexOf(year) + 1] ?? null;
export const prevEra = (year) => ERA_YEARS[ERA_YEARS.indexOf(year) - 1] ?? null;
export const isEra = (year) => ERA_YEARS.includes(year);

export const ERAS = {
  2006: {
    year: 2006,
    name: { fr: "2006 · Les débuts", en: "2006 · The beginnings" },
    mood: {
      fr: "Nuit sèche, lampadaires au sodium, paraboles sur les toits, taxis et louages sur roues. Le musée est en chantier.",
      en: "Dry night, sodium street lamps, satellite dishes on the roofs, taxis and louages on wheels. The museum is under construction.",
    },
    accent: "#ffb347",
    sky: { background: "#070b16", fog: ["#0a0f1c", 45, 160], stars: 4500, moon: true, ambient: 0.4, hemi: ["#2b3a66", "#0a0a10", 0.55], sun: ["#9fb4ff", 0.35] },
    weather: { rain: 0 },
    street: {
      reflective: false,
      asphalt: "#18191d",
      markings: [1.3, 1.3, 1.2],
      centerLine: [1.4, 1.3, 1.25],
      curb: "painted", // red & white stripes
      lamp: { style: "sodium", head: [3, 1.6, 0.4], light: "#ffa040" },
      lights: ["#ffa040", "#ff9a3c"],
    },
    city: {
      heightScale: 0.6,
      windowTint: "#ffcf8a",
      windowGlow: 0.55,
      neon: 0, // no neon strips / edges
      rooftop: "dishes",
      awning: "fabric",
      sign: "painted",
      skyline: { height: [8, 26], glow: 0.18, tints: ["#ffcf8a", "#ffd9a8", "#e8c38c"] },
    },
    fillerLights: "bulbs",
    roundabout: "fountain",
    tower: { crane: true },
    robots: false,
    drones: 0,
    vehicles: { flying: false, fleet: ["taxi", "louage", "car", "taxi", "car", "louage"], look: "retro" },
    billboards: {
      style: "poster",
      items: {
        fr: [
          { text: "PUBLINET", sub: "INTERNET 24H/24", color: "#ffb347" },
          { text: "ADSL 512K", sub: "INTERNET À LA MAISON", color: "#5aa0ff" },
          { text: "COUPE DU MONDE 2006", sub: "TOUS DEVANT L'ÉCRAN", color: "#e8433a" },
          { text: "NOUVEAU !", sub: "LE TÉLÉPHONE QUI PREND DES PHOTOS", color: "#3cb371" },
          { text: "MUSÉE 2046", sub: "CHANTIER EN COURS", color: "#ffd24a" },
          { text: "تونس 2006", sub: "BIENVENUE À TUNIS", color: "#e8433a" },
        ],
        en: [
          { text: "PUBLINET", sub: "INTERNET 24/7", color: "#ffb347" },
          { text: "ADSL 512K", sub: "INTERNET AT HOME", color: "#5aa0ff" },
          { text: "WORLD CUP 2006", sub: "EVERYONE IN FRONT OF THE TV", color: "#e8433a" },
          { text: "NEW!", sub: "THE PHONE THAT TAKES PICTURES", color: "#3cb371" },
          { text: "MUSEUM 2046", sub: "UNDER CONSTRUCTION", color: "#ffd24a" },
          { text: "تونس 2006", sub: "WELCOME TO TUNIS", color: "#e8433a" },
        ],
      },
    },
    avatar: { visor: false, earbuds: false },
    effects: { bloom: 0.45, aberration: false, noise: 0.07, vignette: 0.85 },
  },

  2026: {
    year: 2026,
    name: { fr: "2026 · Le présent", en: "2026 · The present" },
    mood: {
      fr: "Bruine légère, LED blanches, panneaux solaires, écrans géants, voitures électriques. La Nuit de l'Info fête sa 20e édition.",
      en: "Light drizzle, white LEDs, solar panels, giant screens, electric cars. The Nuit de l'Info celebrates its 20th edition.",
    },
    accent: "#7fd8ff",
    sky: { background: "#06080f", fog: ["#080b14", 42, 145], stars: 1800, moon: true, ambient: 0.32, hemi: ["#2a3355", "#06070c", 0.55], sun: ["#bcd2ff", 0.35] },
    weather: { rain: 500 },
    street: {
      reflective: true,
      asphalt: "#101219",
      markings: [1.7, 1.7, 1.8],
      centerLine: [2, 1.7, 0.5],
      curb: "led",
      lamp: { style: "led", head: [2.4, 2.6, 3], light: "#dfeeff" },
      lights: ["#dfeeff", "#9fd2ff"],
    },
    city: {
      heightScale: 0.8,
      windowTint: "#ffffff",
      windowGlow: 0.75,
      neon: 0.45, // a few LED strips
      rooftop: "solar",
      awning: "metal",
      sign: "led",
      skyline: { height: [12, 42], glow: 0.24, tints: ["#cfe6ff", "#ffffff", "#ffd9a8"] },
    },
    fillerLights: "led",
    roundabout: "smart-fountain",
    tower: { crane: false },
    robots: false,
    drones: 0,
    vehicles: { flying: false, fleet: ["taxi", "louage", "ev", "taxi", "ev", "louage"], look: "modern" },
    billboards: {
      style: "screen",
      items: {
        fr: [
          { text: "NUIT DE L'INFO", sub: "20e ÉDITION · 2026", color: "#00c2ff" },
          { text: "5G PARTOUT", sub: "LE TRÈS HAUT DÉBIT", color: "#ff2b6b" },
          { text: "RECHARGE 15 MIN", sub: "VOITURES ÉLECTRIQUES", color: "#45f882" },
          { text: "APPRENDS À CODER", sub: "AVEC OU SANS IA", color: "#ffb020" },
          { text: "MUSÉE 2046", sub: "OUVERTURE DANS 20 ANS", color: "#9d5cff" },
          { text: "TUNIS 2026", sub: "تونس · VILLE NUMÉRIQUE", color: "#ff2bd6" },
        ],
        en: [
          { text: "NUIT DE L'INFO", sub: "20th EDITION · 2026", color: "#00c2ff" },
          { text: "5G EVERYWHERE", sub: "ULTRA-FAST INTERNET", color: "#ff2b6b" },
          { text: "15-MIN CHARGE", sub: "ELECTRIC CARS", color: "#45f882" },
          { text: "LEARN TO CODE", sub: "WITH OR WITHOUT AI", color: "#ffb020" },
          { text: "MUSEUM 2046", sub: "OPENING IN 20 YEARS", color: "#9d5cff" },
          { text: "TUNIS 2026", sub: "تونس · DIGITAL CITY", color: "#ff2bd6" },
        ],
      },
    },
    avatar: { visor: false, earbuds: true },
    effects: { bloom: 0.75, aberration: false, noise: 0.04, vignette: 0.75 },
  },

  2046: {
    year: 2046,
    name: { fr: "2046 · Le futur", en: "2046 · The future" },
    mood: {
      fr: "Pluie de néons, rues mouillées, hologrammes, Cybertruck et Taycan volants. Le musée est ouvert à toutes et tous.",
      en: "Neon rain, wet streets, holograms, flying Cybertrucks and Taycans. The museum is open to all.",
    },
    accent: "#00f0ff",
    sky: { background: "#05060f", fog: ["#05060f", 40, 130], stars: 2500, moon: false, ambient: 0.25, hemi: ["#3a2a7a", "#05060f", 0.6], sun: ["#8fb3ff", 0.4] },
    weather: { rain: 1800 },
    street: {
      reflective: true,
      asphalt: "#0b0d15",
      markings: [1.6, 1.6, 1.8],
      centerLine: [2.2, 1.9, 0.6],
      curb: "neon",
      lamp: { style: "neon", head: null, light: "#7fd8ff" },
      lights: ["#7fd8ff", "#ff8fe0"],
    },
    city: {
      heightScale: 1,
      windowTint: "#ffffff",
      windowGlow: 0.82,
      neon: 1,
      rooftop: "tech",
      awning: "neon",
      sign: "neon",
      skyline: { height: [14, 60], glow: 0.3, tints: ["#00f0ff", "#ff2bd6", "#9d5cff"] },
    },
    fillerLights: "neon",
    roundabout: "hologram",
    tower: { crane: false },
    robots: true, // a greeter robot beside every door
    drones: 12, // quadcopters patrolling / delivering above the avenue
    vehicles: { flying: true, fleet: ["cybertruck", "taycan", "taycan", "cybertruck", "taycan", "cybertruck"], look: "future" },
    billboards: {
      style: "hologram",
      items: {
        fr: [
          { text: "MARS 2041", sub: "PREMIERS PAS HUMAINS", color: "#ff2bd6" },
          { text: "RÉSEAU 100 %", sub: "ÉNERGIE RENOUVELABLE", color: "#45f882" },
          { text: "OCÉANS +30 %", sub: "BIODIVERSITÉ RETROUVÉE", color: "#00f0ff" },
          { text: "200 LANGUES", sub: "TRADUCTION INSTANTANÉE", color: "#9d5cff" },
          { text: "MUSÉE 2046", sub: "ENTRÉE LIBRE · OUVERT À TOUS", color: "#ffb020" },
          { text: "TUNIS 2046", sub: "تونس · VILLE OUVERTE", color: "#ff2bd6" },
        ],
        en: [
          { text: "MARS 2041", sub: "FIRST HUMAN STEPS", color: "#ff2bd6" },
          { text: "GRID 100%", sub: "RENEWABLE ENERGY", color: "#45f882" },
          { text: "OCEANS +30%", sub: "BIODIVERSITY RESTORED", color: "#00f0ff" },
          { text: "200 LANGUAGES", sub: "INSTANT TRANSLATION", color: "#9d5cff" },
          { text: "MUSEUM 2046", sub: "FREE ENTRY · OPEN TO ALL", color: "#ffb020" },
          { text: "TUNIS 2046", sub: "تونس · OPEN CITY", color: "#ff2bd6" },
        ],
      },
    },
    avatar: { visor: true, earbuds: false },
    effects: { bloom: 1.1, aberration: true, noise: 0.04, vignette: 0.75 },
  },
};
