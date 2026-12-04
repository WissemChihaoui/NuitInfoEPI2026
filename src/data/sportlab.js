// Sport Lab (Decathlon challenge): the product data and the rules that make each product page adapt.
// Shared by the browser and the server's advisor, so imports carry their extensions (Node ESM).
// Product data: Decathlon's challenge files, reduced to the fields used here (decathlon.json).
import data from "./decathlon.json" with { type: "json" };

export const PRODUCTS = data.products;
export const productById = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

/** Visitor profile: practice level and goal (goals depend on the product). */
export const LEVELS = ["beginner", "regular", "expert"];
export const GOALS = {
  chaussettes: ["tennis", "padel", "squash", "daily"],
  gravel: ["commute", "firstGravel", "bikepacking", "performance"],
};
export const defaultProfile = (p) => ({ level: "beginner", goal: GOALS[p.id][0] });

/** Text of a "functionality" whose title contains `word` (titles are upper-case in the data). */
export const feature = (p, word) => p.features.find((f) => f.title.toUpperCase().includes(word))?.value ?? null;
export const attribute = (p, type) => p.attributes.filter((a) => a.type === type).map((a) => a.value.trim());

// ---------- price ----------

export function priceInfo(p) {
  const sku = p.models[0].skus[0];
  const initial = sku.initialPrice ?? null;
  return {
    price: sku.price,
    initial,
    discount: initial ? Math.round((1 - sku.price / initial) * 100) : 0,
    quantity: sku.quantity,
    perUnit: sku.quantity > 1 ? sku.price / sku.quantity : null,
  };
}

/** Warranty: years for the product, plus any detail line ("Garantie à vie pour le cadre…"). */
export function guaranteeInfo(p) {
  const [first, ...rest] = String(p.guarantee ?? "").split("\n");
  return { years: Number(first) || null, details: rest.join(" ").trim() || null };
}

/** "Chaussettes: 79.0% Coton, 1.0% Élasthanne…" → [{ label: "Coton", pct: 79 }, …], largest first. */
export function compositionParts(text) {
  return [...String(text ?? "").matchAll(/(\d+(?:[.,]\d+)?)\s*%\s*([^,;\n]+)/g)]
    .map((m) => ({ label: m[2].trim(), pct: Number(m[1].replace(",", ".")) }))
    .sort((a, b) => b.pct - a.pct);
}

export const money = (v, lang) => new Intl.NumberFormat(lang === "en" ? "en-GB" : "fr-FR", { style: "currency", currency: "EUR" }).format(v);

// ---------- size guides ----------

/** Height ranges written in the bike's own sizing text: "XS : 154 - 165 cm". */
export function heightRanges(p) {
  const text = feature(p, "TAILLE") ?? "";
  return [...text.matchAll(/^\s*(XXS|XS|S|M|L|XL|XXL)\s*:\s*(\d{3})\s*-\s*(\d{3})\s*cm/gm)].map((m) => ({ size: m[1], min: +m[2], max: +m[3] }));
}

/**
 * Bike size for a rider height. Within 1 cm of a boundary counts as "between two sizes", and the data's own rule
 * applies: take the smaller one (more comfortable and easier to handle on gravel).
 * @returns {{status: "ok"|"between"|"short"|"tall", size?: string, other?: string}}
 */
export function bikeSizeFor(p, heightCm) {
  const ranges = heightRanges(p);
  if (!ranges.length || !Number.isFinite(heightCm)) return { status: "none" };
  if (heightCm < ranges[0].min - 1) return { status: "short" };
  if (heightCm > ranges.at(-1).max + 1) return { status: "tall" };
  const fits = ranges.filter((r) => heightCm >= r.min - 1 && heightCm <= r.max + 1);
  if (fits.length > 1) return { status: "between", size: fits[0].size, other: fits[1].size };
  return { status: "ok", size: fits[0].size };
}

/** Sock pack for a shoe size, from the SKUs' own size groups (35, 36, 37, 38 → "35/38"). */
export function sockSizeFor(p, shoe) {
  const sku = p.models[0].skus.find((s) => s.sizeGroups.some((g) => g.items.includes(String(shoe))));
  return sku ? { status: "ok", size: sku.size } : { status: "none" };
}

export const shoeRange = (p) => {
  const all = p.models[0].skus.flatMap((s) => s.sizeGroups.flatMap((g) => g.items.map(Number)));
  return [Math.min(...all), Math.max(...all)];
};

/** Maximum rider + luggage load, read from the usage restriction ("110 Kg"). */
export const maxLoad = (p) => Number(/(\d+)\s*kg/i.exec(p.usageRestriction ?? "")?.[1]) || null;

// ---------- variable geometry ----------

/** The few facts shown next to the price: what decides the purchase for this kind of product. */
const KEY_FACTS = {
  everyday: ["conditionnement", "matière principale", "hauteur de la chaussette", "zones renforcées"],
  technical: ["nombre de vitesse", "type de freins", "matière du cadre de vélo", "taille de roue", "charge maximale"],
};
const FACT_PREFIX = { "taille de roue": "roues", "charge maximale": "charge max." }; // values that need a word to make sense
export const keyFacts = (p) => KEY_FACTS[p.kind].flatMap((type) => attribute(p, type).map((v) => (FACT_PREFIX[type] ? `${FACT_PREFIX[type]} ${v}` : v)));

/**
 * The blocks of a product page, in order, for a product kind and a visitor level.
 * A simple everyday item stays short (price per pair, size, comfort); a technical one leads with fit and specs.
 * `open` blocks start expanded. In 2046 the second life of the product is the museum's achievement, so it moves up.
 */
const LAYOUTS = {
  everyday: {
    beginner: ["size", "benefits", "care", "durability", "secondLife"],
    regular: ["size", "benefits", "durability", "care", "secondLife"],
    expert: ["size", "durability", "benefits", "specs", "secondLife", "care"],
  },
  technical: {
    beginner: ["size", "benefits", "limits", "secondLife", "accessories", "specs"],
    regular: ["size", "benefits", "specs", "accessories", "limits", "secondLife"],
    expert: ["specs", "size", "accessories", "limits", "secondLife", "benefits"],
  },
};
const OPEN = { beginner: ["size", "benefits"], regular: ["size", "benefits", "specs"], expert: ["specs", "size", "durability"] };

export function layoutFor(p, level, era) {
  let blocks = [...LAYOUTS[p.kind][level]];
  if (era >= 2046) blocks = ["secondLife", ...blocks.filter((b) => b !== "secondLife")];
  return blocks.map((id) => ({ id, open: OPEN[level].includes(id) || (era >= 2046 && id === "secondLife") }));
}

// ---------- contextual accessories (each one comes from the product's own text) ----------

export const ACCESSORIES = {
  gravel: [
    {
      id: "bags",
      source: "FOURCHE",
      goals: ["bikepacking", "commute"],
      fr: ["Sacoches et porte-bidons", "La fourche a trois inserts de chaque côté pour fixer sacoches ou bidons : pensé pour le bikepacking."],
      en: ["Bags and bottle cages", "The fork has three mounts on each side for bags or bottles: made for bikepacking."],
    },
    {
      id: "pedals",
      source: "PETITES CHOSES",
      goals: ["firstGravel", "bikepacking", "performance"],
      fr: ["Pédales automatiques", "Le vélo est livré avec des pédales plates ; Decathlon conseille des pédales automatiques pour exploiter le vélo."],
      en: ["Clipless pedals", "The bike ships with flat pedals; Decathlon recommends clipless pedals to get the most out of it."],
    },
    {
      id: "stickers",
      source: "PROTECTION DU CADRE",
      goals: ["bikepacking", "commute", "firstGravel"],
      fr: ["Stickers de protection du cadre", "Avec des sacoches, des films transparents (réf. 8486947) protègent la peinture des frottements."],
      en: ["Frame protection stickers", "With bags, clear films (ref. 8486947) protect the paint from rubbing."],
    },
    {
      id: "tubeless",
      source: "ROUES",
      goals: ["performance", "bikepacking", "firstGravel"],
      fr: ["Kit tubeless", "Roues et pneus sont « tubeless ready », mais le kit n'est pas fourni : moins de crevaisons sur les chemins."],
      en: ["Tubeless kit", "Wheels and tyres are tubeless-ready, but the kit is not included: fewer flats on gravel."],
    },
  ],
  chaussettes: [
    {
      id: "spare",
      source: null,
      goals: ["tennis", "padel", "squash", "daily"],
      fr: ["Un second lot d'une autre couleur", "4 coloris existent : un lot pour l'entraînement, un pour les matchs, et chaque paire s'use moins vite."],
      en: ["A second pack in another colour", "4 colours exist: one pack for practice, one for matches, so each pair wears out slower."],
    },
  ],
};

export function accessoriesFor(p, goal) {
  const list = ACCESSORIES[p.id] ?? [];
  return [...list].sort((a, b) => Number(b.goals.includes(goal)) - Number(a.goals.includes(goal)));
}

// ---------- the facts the advisor (AI or rules) may use ----------

const BENEFIT_ORDER = {
  tennis: ["résistance au frottement", "limitation des irritations", "maintien du produit"],
  padel: ["résistance au frottement", "maintien du produit", "limitation des irritations"],
  squash: ["maintien du produit", "résistance au frottement", "limitation des irritations"],
  daily: ["limitation des irritations", "maintien du produit", "résistance au frottement"],
  commute: ["capacité de chargement", "puissance de freinage", "légèreté"],
  firstGravel: ["puissance de freinage", "rendement", "nombre de vitesses"],
  bikepacking: ["capacité de chargement", "rendement", "nombre de vitesses"],
  performance: ["légèreté", "nombre de vitesses", "rendement"],
};

/** Benefits ordered by how much they matter for this goal. */
export function benefitsFor(p, goal) {
  const order = BENEFIT_ORDER[goal] ?? [];
  const rank = (b) => (order.includes(b.label) ? order.indexOf(b.label) : order.length);
  return [...p.benefits].sort((a, b) => rank(a) - rank(b));
}

/** A compact, factual description of the product, the only product text sent to the AI. */
export function factsFor(p) {
  const price = priceInfo(p);
  return {
    name: p.name,
    brand: p.brand,
    designedFor: p.designedFor,
    practiceLevels: p.levels,
    sports: p.sports.slice(0, 8),
    price: { eur: price.price, initialEur: price.initial, packOf: price.quantity },
    rating: p.rating,
    weight: p.weight,
    attributes: p.attributes.filter((a) => !/non concerné/i.test(a.value)).map((a) => `${a.type}: ${a.value.trim()}`),
    benefits: p.benefits.map((b) => `${b.label}: ${b.value}`),
    features: p.features.map((f) => ({ title: f.title, text: (f.value ?? "").slice(0, 600) })),
    sizes: p.models[0].skus.map((s) => s.size),
    sizeGuide: p.kind === "technical" ? heightRanges(p) : p.models[0].skus.map((s) => ({ pack: s.size, shoeSizes: s.sizeGroups.flatMap((g) => g.items) })),
    composition: p.models[0].composition,
    guarantee: p.guarantee,
    usageRestriction: p.usageRestriction,
    care: p.care,
    climateKgCO2e: p.climate?.total ?? null,
  };
}

/** Plain-language summary of a product (used by "read aloud" and simplified reading). */
export function essentials(p, lang) {
  const price = priceInfo(p);
  const fr = lang !== "en";
  const lines = [];
  if (p.id === "chaussettes") {
    lines.push(fr ? `Un lot de 3 paires de chaussettes de sport, pour ${money(price.price, lang)}.` : `A pack of 3 pairs of sports socks, for ${money(price.price, lang)}.`);
    lines.push(fr ? "Elles sont surtout en coton. Le talon et le bout sont renforcés." : "They are mostly cotton. The heel and toe are reinforced.");
    lines.push(fr ? "Choisissez le lot selon votre pointure : 35 à 38, 39 à 42 ou 43 à 46." : "Pick the pack by shoe size: 35 to 38, 39 to 42 or 43 to 46.");
    lines.push(fr ? "Lavez-les avant de les porter, avec un programme délicat." : "Wash them before wearing, on a gentle cycle.");
  } else {
    const ranges = heightRanges(p);
    lines.push(fr ? `Un vélo gravel pour rouler sur la route et les chemins, à ${money(price.price, lang)}.` : `A gravel bike for roads and dirt tracks, at ${money(price.price, lang)}.`);
    lines.push(fr ? "Il a 12 vitesses, des freins à disque puissants et de gros pneus." : "It has 12 gears, strong disc brakes and wide tyres.");
    lines.push(
      fr
        ? `La taille dépend de votre taille : de ${ranges[0].min} à ${ranges.at(-1).max} centimètres. Entre deux tailles, prenez la plus petite.`
        : `The frame size depends on your height: from ${ranges[0].min} to ${ranges.at(-1).max} centimetres. Between two sizes, take the smaller one.`,
    );
    lines.push(fr ? `Le cycliste et ses bagages ne doivent pas dépasser ${maxLoad(p)} kilos.` : `Rider and luggage must stay under ${maxLoad(p)} kilos.`);
    lines.push(fr ? "Le cadre est garanti à vie." : "The frame has a lifetime warranty.");
  }
  return lines;
}
