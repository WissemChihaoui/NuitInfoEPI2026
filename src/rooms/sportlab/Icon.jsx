// Small stroke icon set for the Sport Lab (24×24, currentColor). Decorative: always aria-hidden.
const PATHS = {
  ruler: "M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2",
  spark: "M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z",
  specs: "M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01",
  alert: "M12 3 2 20h20zM12 10v4M12 17v.5",
  cycle: "M4 12a8 8 0 0 1 13.7-5.6M20 12a8 8 0 0 1-13.7 5.6M18 3v4h-4M6 21v-4h4",
  bag: "M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2",
  drop: "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z",
  shield: "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM9 12l2 2 4-4",
  tool: "M14.5 6.5a4 4 0 0 0 5 5L11 20a2.1 2.1 0 0 1-3-3l8.5-8.5a4 4 0 0 1-2-2z",
  tag: "M3 12V4h8l10 10-8 8zM7.5 7.5h.01",
  leaf: "M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7",
  sprout: "M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-4 3-6 7-6 0 4-3 6-7 6z",
  repeat: "M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8 21h8M16 6h3a3 3 0 0 1-3 4M8 6H5a3 3 0 0 0 3 4",
  sound: "M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12",
  stop: "M7 7h10v10H7z",
  text: "M4 7V5h12v2M10 5v14M7 19h6M15 13v-1h6v1M18 12v7M16.5 19h3",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  contrast: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18",
  spacing: "M3 12h18M6 9l-3 3 3 3M18 9l3 3-3 3",
  simple: "M5 6h14M5 12h10M5 18h6",
  check: "m5 12 5 5 9-10",
  arrowLeft: "M19 12H5M11 6l-6 6 6 6",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  external: "M14 4h6v6M20 4 10 14M18 14v6H4V6h6",
  bot: "M12 4v3M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 13h.01M15 13h.01M9.5 17h5",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
  weight: "M6 8h12l2 12H4zM9 8a3 3 0 0 1 6 0",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
};

export default function Icon({ name, className = "h-5 w-5", strokeWidth = 1.8 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Icon for each page block and each benefit (by the data's benefit label). */
export const BLOCK_ICON = { size: "ruler", benefits: "spark", care: "drop", durability: "shield", specs: "specs", limits: "alert", secondLife: "cycle", accessories: "bag" };
export const BENEFIT_ICON = {
  "résistance au frottement": "shield",
  "limitation des irritations": "leaf",
  "maintien du produit": "check",
  "nombre de vitesses": "repeat",
  "puissance de freinage": "stop",
  rendement: "bolt",
  légèreté: "weight",
  "capacité de chargement": "bag",
};
export const LEVEL_ICON = { beginner: "sprout", regular: "repeat", expert: "trophy" };
