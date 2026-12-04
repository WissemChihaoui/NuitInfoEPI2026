// Sport Lab (Decathlon challenge — "chameleon product page"). One page engine, two very different products:
// the layout comes from the product's kind and the visitor's profile (data/sportlab.js), the reading tools adapt
// how it is read, and the advisor rewrites it for the visitor. Each product has its own URL: /<era>/sport-lab/<id>.
import "@fontsource/barlow/800.css";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { PRODUCTS, defaultProfile, essentials, layoutFor, money, priceInfo, productById } from "../../data/sportlab";
import { byId } from "../../data/places";
import { useMuseum } from "../../state/MuseumProvider";
import { isModifiedClick, roomPath } from "../../state/router";
import Icon, { BLOCK_ICON } from "./Icon";
import ProductPage from "./ProductPage";
import { SPORT_STRINGS } from "./strings";

const Ctx = createContext(null);
export const useSport = () => useContext(Ctx);

export const SCALES = [1, 1.15, 1.3, 1.5];

/** A JSON object persisted in localStorage. */
function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return { ...initial, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
    } catch {
      return initial;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
}

/** Link to a Sport Lab page (a product, or the lobby when `id` is null). */
export function ItemLink({ id, children, ...props }) {
  const { era, navigate } = useMuseum();
  const path = roomPath(era, byId.sport, id);
  return (
    <a
      href={path}
      onClick={(e) => {
        if (isModifiedClick(e)) return;
        e.preventDefault();
        navigate(path);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

/** What this era means for the product page (2006: catalogue, 2026: chameleon, 2046: second life). */
export function EraNote({ className = "" }) {
  const { era } = useMuseum();
  const { t } = useSport();
  const [year, ...rest] = t.era[era].split(" · ");
  return (
    <p className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-blue-400/30 bg-blue-500/10 py-1 pl-1 pr-4 text-sm text-blue-100 ${className}`}>
      <span className="rounded-full bg-blue-500 px-2.5 py-0.5 font-display text-xs font-bold text-white">{year}</span>
      <span>{rest.join(" · ")}</span>
      {era >= 2046 && <span className="text-xs text-pink-200/80">({t.fiction})</span>}
    </p>
  );
}

function ProductCard({ p }) {
  const { t, lang } = useSport();
  const { era } = useMuseum();
  const price = priceInfo(p);
  const first = layoutFor(p, "beginner", era).slice(0, 3);
  return (
    <ItemLink
      id={p.id}
      className="sl-card group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0a1020] transition duration-300 hover:-translate-y-1 hover:border-blue-400/60 hover:shadow-[0_24px_60px_-24px_rgba(47,123,255,.6)]"
    >
      <span className="sl-stage relative grid h-60 place-items-center">
        <span className="absolute left-4 top-4 z-20 rounded-full bg-night/85 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
          {p.kind === "technical" ? t.technical : t.everyday}
        </span>
        <img src={p.models[0].images[0]} alt="" loading="lazy" className="relative z-10 h-48 w-4/5 object-contain transition duration-500 group-hover:scale-105" />
        <span aria-hidden="true" className="sl-floor absolute bottom-4 h-6 w-2/3" />
      </span>
      <span className="flex flex-1 flex-col gap-4 p-6">
        <span className="flex items-start justify-between gap-4">
          <span lang="fr" className="text-xl font-bold leading-snug text-white">
            {p.name}
          </span>
          <span className="sl-price shrink-0 rounded-md px-2.5 py-1 font-body text-lg font-extrabold">
            <span>{money(price.price, lang)}</span>
          </span>
        </span>
        <span className="block">
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">{t.startsWith}</span>
          <span className="mt-2 flex flex-wrap gap-2">
            {first.map((b, i) => (
              <span key={b.id} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-200">
                <span className="font-display text-[10px] text-blue-300">{i + 1}</span>
                <Icon name={BLOCK_ICON[b.id]} className="h-4 w-4 text-blue-300" />
                {t.blocks[b.id]}
              </span>
            ))}
          </span>
        </span>
        <span className="mt-auto inline-flex items-center gap-2 font-semibold text-blue-300 transition group-hover:gap-3 group-hover:text-white">
          {t.open} <Icon name="arrowRight" className="h-4 w-4" />
        </span>
      </span>
    </ItemLink>
  );
}

function Lobby() {
  const { t } = useSport();
  return (
    <section aria-labelledby="sl-lobby" className="space-y-8">
      <header className="space-y-4">
        <EraNote />
        <h3 id="sl-lobby" className="font-body text-4xl font-extrabold tracking-tight text-white md:text-5xl">
          {t.lobbyTitle}
        </h3>
        <p className="max-w-2xl text-lg text-slate-300">{t.intro}</p>
      </header>
      {/* the two products sit at both ends of one scale: same engine, opposite shapes */}
      <div aria-hidden="true" className="hidden items-center gap-4 sm:flex">
        <span className="text-sm font-semibold uppercase tracking-widest text-lime-300">{t.spectrum[0]}</span>
        <span className="h-1 flex-1 rounded-full bg-gradient-to-r from-lime-400 via-cyan-400 to-blue-500" />
        <span className="text-sm font-semibold uppercase tracking-widest text-blue-300">{t.spectrum[1]}</span>
      </div>
      <ul className="grid gap-6 md:grid-cols-2">
        {PRODUCTS.map((p) => (
          <li key={p.id}>
            <ProductCard p={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Speech synthesis of the product essentials (stops when leaving the page). */
function useSpeech(lang) {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const toggle = (lines) => {
    const synth = window.speechSynthesis;
    if (!synth) return false;
    synth.cancel();
    if (speaking) {
      setSpeaking(false);
      return true;
    }
    const u = new SpeechSynthesisUtterance(lines.join(" "));
    u.lang = lang === "en" ? "en-GB" : "fr-FR";
    u.onend = u.onerror = () => setSpeaking(false);
    synth.speak(u);
    setSpeaking(true);
    return true;
  };
  return [speaking, toggle];
}

function Product({ p }) {
  const { era, lang } = useMuseum();
  const t = SPORT_STRINGS[lang];
  const [profile, setProfile] = useStored(`sportlab.profile.${p.id}`, defaultProfile(p));
  const [reading, setReading] = useStored("sportlab.reading", { simple: false, scale: 0, spacing: false, contrast: false });
  const [view, setView] = useState(era <= 2006 ? "before" : "after"); // 2006 shows the old catalogue page first
  const [model, setModel] = useState(0);
  const [body, setBody] = useStored("sportlab.body", { height: 175, load: 75, shoe: 40 }); // size-guide measurements
  const [speaking, toggleSpeech] = useSpeech(lang);
  const [notice, setNotice] = useState("");
  const headingRef = useRef(null);

  useEffect(() => headingRef.current?.focus(), []);

  const speak = () => {
    if (!toggleSpeech(essentials(p, lang))) setNotice(t.noSpeech);
  };

  const style = {
    fontSize: `${SCALES[reading.scale] ?? 1}rem`,
    ...(reading.spacing && { letterSpacing: "0.05em", wordSpacing: "0.16em", lineHeight: 1.85 }),
  };
  const value = { t, lang, era, p, profile, setProfile, reading, setReading, speak, speaking, notice, model, setModel, body, setBody, headingRef, view, setView };
  const item = byId.sport.items.find((i) => i.id === p.id);

  return (
    <Ctx.Provider value={value}>
      <article aria-labelledby="sl-product" className={`space-y-6 ${reading.contrast ? "sl-contrast" : ""}`} style={style}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label={t.allProducts}>
            <ol className="flex items-center gap-2 text-sm text-slate-400">
              <li>
                <ItemLink id={null} className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition hover:bg-white/10 hover:text-white">
                  <Icon name="arrowLeft" className="h-4 w-4" />
                  Sport Lab
                </ItemLink>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-slate-100">
                {item[lang]}
              </li>
            </ol>
          </nav>
          <div role="group" aria-label={`${t.before} / ${t.after}`} className="inline-flex rounded-full border border-white/10 bg-white/5 p-1 text-sm">
            {["before", "after"].map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className="sl-chip rounded-full px-4 py-1.5 text-slate-300 transition aria-pressed:bg-blue-500 aria-pressed:font-semibold aria-pressed:text-white">
                {t[v]}
              </button>
            ))}
          </div>
        </div>
        <EraNote />
        <ProductPage />
      </article>
    </Ctx.Provider>
  );
}

export default function SportLab() {
  const { item, lang } = useMuseum();
  const p = item ? productById[item] : null;
  const t = SPORT_STRINGS[lang];
  return (
    <Ctx.Provider value={{ t, lang }}>
      <div className="space-y-8">
        {p ? <Product key={p.id} p={p} /> : <Lobby />}
        <p className="text-xs text-slate-500">{t.source}</p>
      </div>
    </Ctx.Provider>
  );
}
