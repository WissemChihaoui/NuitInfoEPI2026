// Sport Lab advisor (Decathlon challenge, level 4): rewrites a product page for one visitor — their level, their goal,
// their question — using only the product's own data. Claude when configured, otherwise rules built from the same data.
import { MODEL, client, describeError } from "./ai.js";
import { GOALS, LEVELS, accessoriesFor, benefitsFor, factsFor, guaranteeInfo, heightRanges, maxLoad, productById } from "../src/data/sportlab.js";

const SCHEMA = {
  type: "object",
  properties: {
    headline: { type: "string", description: "One sentence: who this product is for, from this visitor's point of view." },
    points: { type: "array", items: { type: "string" }, description: "Exactly 3 short points, most useful first." },
    watchOut: { type: "string", description: "One honest limit or precaution, from the data." },
    sizeTip: { type: "string", description: "One sentence on choosing the size, from the data's size guide." },
    answer: { type: "string", description: "Answer to the visitor's question from the data, or an empty string if there is no question." },
  },
  required: ["headline", "points", "watchOut", "sizeTip", "answer"],
  additionalProperties: false,
};

const SYSTEM = `You write the product page of a Decathlon item for ONE visitor of the "Sport Lab", a shop inside a museum.
You receive the product's data (JSON, in French) and the visitor's level and goal. Rewrite the page for them:
- beginner: plain everyday words, no jargon, explain what a feature does for them (not its name);
- regular: practical, a few technical terms;
- expert: precise and technical, keep the numbers and component names.
Order everything by what matters for their goal. Each point at most 20 words; headline at most 25 words.
Use ONLY facts present in the data: never invent a number, a component, a price, a review or a comparison with other products.
If the data does not answer the visitor's question, say so in "answer" and suggest asking in store.
Be honest about limits (e.g. maximum load, intended level of practice). Write in the requested language.`;

const GOAL_LABEL = {
  tennis: "tennis", padel: "padel", squash: "squash", daily: "everyday wear",
  commute: "daily commuting", firstGravel: "first gravel rides", bikepacking: "bikepacking trips", performance: "fast, sporty rides",
};

const cache = new Map(); // same product + profile + language → same answer (keeps the AI cost bounded)

async function aiAdvice(p, { level, goal, question, lang }) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4000,
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: [
          `Language: ${lang === "en" ? "English" : "French"}`,
          `Visitor level: ${level}`,
          `Visitor goal: ${GOAL_LABEL[goal]}`,
          `Visitor question: ${question || "(none)"}`,
          `Product data (JSON):\n${JSON.stringify(factsFor(p))}`,
        ].join("\n"),
      },
    ],
  });
  if (response.stop_reason !== "end_turn") return null; // refusal or cut off: use the rules
  const text = response.content.find((b) => b.type === "text")?.text;
  const out = text ? JSON.parse(text) : null;
  if (!out || !Array.isArray(out.points)) return null;
  return { ...out, points: out.points.slice(0, 3) };
}

// ---------- rules fallback: the same structure, assembled from the data ----------

const RULES = {
  fr: {
    headline: {
      chaussettes: {
        beginner: "Des chaussettes simples et confortables pour débuter, à petit prix.",
        regular: "Un lot fiable pour vos séances régulières, renforcé là où ça frotte.",
        expert: "Chaussette coton fine à tige haute, renforts talon/pointe : un basique d'entraînement, pas un modèle technique.",
      },
      gravel: {
        beginner: "Un vélo pour sortir de la route en toute sécurité, sans être un expert.",
        regular: "Un gravel polyvalent pour vos sorties régulières et vos premières aventures.",
        expert: "Gravel alu 6061 / fourche carbone, SRAM Apex 1x12 (40T, 11-44), freins hydrauliques 160 mm, pneus 45 mm.",
      },
    },
    watchOut: {
      chaussettes: "Pensées pour une pratique d'intensité faible et des débutants : lavez-les avant la première utilisation, en programme délicat.",
      gravel: (load) => `Charge maximale ${load} kg, cycliste et bagages compris. Pédales plates fournies.`,
    },
    sizeTip: {
      chaussettes: "Choisissez le lot selon votre pointure : 35/38, 39/42 ou 43/46.",
      gravel: (r) => `Tailles de ${r[0].min} à ${r.at(-1).max} cm. Entre deux tailles, prenez la plus petite : plus confortable et maniable.`,
    },
    noAnswer: "Le conseiller automatique ne répond pas aux questions libres : demandez en magasin.",
  },
  en: {
    headline: {
      chaussettes: {
        beginner: "Simple, comfortable socks to get started, at a low price.",
        regular: "A reliable pack for regular sessions, reinforced where it rubs.",
        expert: "Thin cotton crew sock, reinforced heel/toe: a training basic, not a technical model.",
      },
      gravel: {
        beginner: "A bike to leave the road safely, without being an expert.",
        regular: "A versatile gravel bike for regular rides and first adventures.",
        expert: "6061 alloy frame / carbon fork, SRAM Apex 1x12 (40T, 11-44), 160 mm hydraulic discs, 45 mm tyres.",
      },
    },
    watchOut: {
      chaussettes: "Made for low-intensity play and beginners: wash before first use, on a gentle cycle.",
      gravel: (load) => `Maximum load ${load} kg, rider and luggage included. Ships with flat pedals.`,
    },
    sizeTip: {
      chaussettes: "Pick the pack by shoe size: 35/38, 39/42 or 43/46.",
      gravel: (r) => `Sizes from ${r[0].min} to ${r.at(-1).max} cm. Between two sizes, take the smaller: more comfortable and easier to handle.`,
    },
    noAnswer: "The automatic advisor can't answer free questions: please ask in store.",
  },
};

export function ruleAdvice(p, { level, goal, question, lang }) {
  const t = RULES[lang] ?? RULES.fr;
  // points quote the product's own (French) text
  const points = benefitsFor(p, goal)
    .slice(0, 3)
    .map((b) => (level === "beginner" ? b.value : `${b.label} — ${b.value}`));
  if (p.id === "gravel" && level !== "beginner") {
    const [name, why] = accessoriesFor(p, goal)[0].fr;
    points[2] = `${name} : ${why}`;
  }
  const g = guaranteeInfo(p);
  return {
    headline: t.headline[p.id][level],
    points,
    watchOut: p.id === "gravel" ? t.watchOut.gravel(maxLoad(p)) + (g.details && lang === "fr" ? ` ${g.details}` : "") : t.watchOut.chaussettes,
    sizeTip: p.id === "gravel" ? t.sizeTip.gravel(heightRanges(p)) : t.sizeTip.chaussettes,
    answer: question ? t.noAnswer : "",
    pointsLang: "fr",
  };
}

/** Validates the request; throws a 400-style error for anything unexpected. */
export function parseAdviceRequest(body) {
  const p = productById[body?.product];
  const level = LEVELS.includes(body?.level) ? body.level : null;
  const goal = p && GOALS[p.id].includes(body?.goal) ? body.goal : null;
  if (!p || !level || !goal) return null;
  const question = typeof body.question === "string" ? body.question.trim().slice(0, 200) : "";
  return { p, level, goal, question, lang: body.lang === "en" ? "en" : "fr" };
}

export async function advise({ p, level, goal, question, lang }) {
  const key = JSON.stringify([p.id, level, goal, question.toLowerCase(), lang]);
  if (cache.has(key)) return cache.get(key);
  let result = null;
  if (client) {
    try {
      const out = await aiAdvice(p, { level, goal, question, lang });
      if (out) result = { ...out, source: "ai" };
    } catch (err) {
      console.warn(`[sportlab] AI unavailable (${describeError(err)}), using rules`);
    }
  }
  result ??= { ...ruleAdvice(p, { level, goal, question, lang }), source: "rules" };
  if (result.source === "ai") {
    if (cache.size > 300) cache.delete(cache.keys().next().value);
    cache.set(key, result);
  }
  return result;
}
