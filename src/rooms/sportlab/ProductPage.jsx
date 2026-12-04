// The chameleon product page: hero, personalisation bar, then the blocks in the order layoutFor() gives for this
// product, level and era. Open blocks are full sections; the others fold into one-line rows with a preview.
// "before" shows the same data the 2006 way: every text of the maker, in order, for everyone.
import { useRef, useState } from "react";
import { bikeSizeFor, essentials, keyFacts, layoutFor, money, priceInfo, sockSizeFor } from "../../data/sportlab";
import Advisor from "./Advisor";
import { BLOCKS, Fr, blockPreview } from "./Blocks";
import Icon, { BLOCK_ICON } from "./Icon";
import Personalise from "./Personalise";
import SizeGuide from "./SizeGuide";
import { useSport } from "./SportLab";

const fmt = (v, lang) => new Intl.NumberFormat(lang === "en" ? "en-GB" : "fr-FR", { maximumFractionDigits: 2 }).format(v);

function Stars({ value }) {
  return (
    <span aria-hidden="true" className="tracking-tight text-amber-300">
      {"★★★★★".slice(0, Math.round(value))}
      <span className="text-white/20">{"★★★★★".slice(Math.round(value))}</span>
    </span>
  );
}

function Gallery() {
  const { p, model } = useSport();
  const m = p.models[model];
  const [image, setImage] = useState(0);
  const src = m.images[image] ?? m.images[0];
  return (
    <div className="space-y-3">
      <div className="sl-stage relative grid aspect-[4/3] place-items-center overflow-hidden rounded-3xl">
        <img key={src} src={src} alt={m.label} className="relative z-10 h-[86%] w-[86%] object-contain motion-safe:animate-fadeUp" />
        <span aria-hidden="true" className="sl-floor absolute bottom-[6%] h-8 w-2/3" />
      </div>
      {m.images.length > 1 && (
        <div className="flex gap-2">
          {m.images.map((s, i) => (
            <button key={s} type="button" aria-pressed={image === i} aria-label={`${i + 1} / ${m.images.length}`} onClick={() => setImage(i)} className="sl-stage h-16 w-16 overflow-hidden rounded-xl opacity-70 ring-blue-500 transition hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-2">
              <img src={s} alt="" loading="lazy" className="h-full w-full object-contain p-1" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** The size from the visitor's measurements (size guide), shown next to the price. */
const mySize = (p, body) => (p.kind === "technical" ? bikeSizeFor(p, Number(body.height)) : sockSizeFor(p, Number(body.shoe))).size;

function Hero({ goTo }) {
  const { t, lang, p, model, setModel, headingRef, body } = useSport();
  const price = priceInfo(p);
  const m = p.models[model];
  const size = mySize(p, body);
  return (
    <section className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <Gallery />
      <div className="space-y-5">
        <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]">
          <span className="text-blue-300">{p.brand}</span>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400">{p.kind === "technical" ? t.technical : t.everyday}</span>
        </p>
        <h3 ref={headingRef} id="sl-product" tabIndex={-1} lang="fr" className="font-body text-3xl font-extrabold leading-tight tracking-tight text-white outline-none md:text-4xl">
          {p.name}
        </h3>
        <p className="flex items-center gap-2 text-sm text-slate-300">
          <Stars value={p.rating.notation} />
          <span className="sr-only">{t.ratingLabel(fmt(p.rating.notation, lang), p.rating.count)}</span>
          <span aria-hidden="true">
            <strong className="text-white">{fmt(p.rating.notation, lang)}</strong> / 5 · {p.rating.count.toLocaleString(lang)} {lang === "en" ? "reviews" : "avis"}
          </span>
        </p>
        {p.catchline && (
          <Fr as="p" className="text-lg leading-relaxed text-slate-300">
            {p.catchline.split("\n")[0]}
          </Fr>
        )}
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
          <p className="sl-price rounded-lg px-4 py-1.5 font-body text-4xl font-extrabold">
            <span>{money(price.price, lang)}</span>
          </p>
          {price.initial && (
            <p className="pb-1 text-sm text-slate-400">
              {t.was} <s>{money(price.initial, lang)}</s>
              <span className="ml-2 rounded-md bg-lime-400/15 px-1.5 py-0.5 font-bold text-lime-300">−{price.discount} %</span>
            </p>
          )}
          {price.perUnit && (
            <p className="w-full text-sm text-slate-300">
              {t.pack(price.quantity)} · <strong className="text-white">{money(price.perUnit, lang)}</strong> {t.perPair}
            </p>
          )}
        </div>
        <Fr as="ul" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {keyFacts(p).map((f) => (
            <li key={f} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-100">
              <Icon name="check" className="h-4 w-4 text-lime-300" />
              <span className="first-letter:uppercase">{f}</span>
            </li>
          ))}
        </Fr>
        {p.models.length > 1 && (
          <fieldset>
            <legend className="text-sm text-slate-400">
              {t.colours} : <Fr className="font-semibold text-white">{m.color.label}</Fr>
            </legend>
            <div className="mt-2 flex gap-3">
              {p.models.map((mod, i) => (
                <label key={mod.label} className="cursor-pointer">
                  <input type="radio" name={`colour-${p.id}`} checked={model === i} onChange={() => setModel(i)} className="peer sr-only" />
                  <span className="sr-only">{mod.color.label}</span>
                  <span aria-hidden="true" className="block h-10 w-10 rounded-full border-2 border-white/40 ring-offset-2 ring-offset-night transition peer-checked:ring-2 peer-checked:ring-blue-400 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-cyan-neon" style={{ background: mod.color.hex }} />
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="flex flex-wrap gap-3 pt-1">
          <a href="#sl-sec-size" onClick={(e) => goTo(e, "size")} className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-3 font-semibold text-white shadow-[0_10px_30px_-10px_rgba(47,123,255,.9)] transition hover:bg-blue-400">
            <Icon name="ruler" />
            {size ? t.yourSize(size) : t.blocks.size}
          </a>
          <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 font-semibold text-slate-100 transition hover:bg-white/10">
            {t.onDecathlon} <Icon name="external" className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

function SectionNav({ blocks, goTo }) {
  const { t } = useSport();
  return (
    <nav aria-label={t.onThisPage}>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{t.onThisPage}</p>
      <ol className="flex flex-wrap gap-2">
        {blocks.map((b, i) => (
          <li key={b.id}>
            <a href={`#sl-sec-${b.id}`} onClick={(e) => goTo(e, b.id)} className="sl-chip inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-slate-200 transition hover:border-blue-400/60 hover:text-white">
              <span className="font-display text-[10px] text-blue-300">{String(i + 1).padStart(2, "0")}</span>
              <Icon name={BLOCK_ICON[b.id]} className="h-4 w-4 text-blue-300" />
              {t.blocks[b.id]}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function SectionHead({ id, index, as: Tag = "h4" }) {
  const { t } = useSport();
  return (
    <span className="flex items-center gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-500/15 text-blue-300">
        <Icon name={BLOCK_ICON[id]} />
      </span>
      <span className="font-display text-xs text-slate-500">{String(index + 1).padStart(2, "0")}</span>
      <Tag id={`sl-h-${id}`} tabIndex={-1} className="font-body text-xl font-extrabold text-white outline-none">
        {t.blocks[id]}
      </Tag>
    </span>
  );
}

function Blocks({ blocks, refs }) {
  const { t, lang, p, model, profile } = useSport();
  return (
    <div className="space-y-4">
      {blocks.map(({ id, open }, i) => {
        const Block = BLOCKS[id];
        const cls = "sl-section sl-card rounded-3xl border border-white/10 bg-white/[0.025] motion-safe:animate-fadeUp";
        const style = { animationDelay: `${i * 60}ms` };
        if (open)
          return (
            <section key={`${profile.level}-${id}`} id={`sl-sec-${id}`} aria-labelledby={`sl-h-${id}`} className={`${cls} p-5 md:p-7`} style={style}>
              <SectionHead id={id} index={i} />
              <div className="mt-5">
                <Block />
              </div>
            </section>
          );
        return (
          <details key={`${profile.level}-${id}`} id={`sl-sec-${id}`} ref={(el) => (refs.current[id] = el)} className={`${cls} group`} style={style}>
            <summary className="flex cursor-pointer list-none items-center gap-4 p-5 md:px-7 [&::-webkit-details-marker]:hidden">
              <SectionHead id={id} index={i} as="span" />
              <Fr className="hidden min-w-0 flex-1 truncate text-sm text-slate-400 md:block">{blockPreview(id, p, t, lang, model)}</Fr>
              <Icon name="arrowRight" className="ml-auto h-5 w-5 text-slate-400 transition group-open:rotate-90" />
            </summary>
            <div className="px-5 pb-6 md:px-7">
              <Block />
            </div>
          </details>
        );
      })}
    </div>
  );
}

function Simple() {
  const { t, lang, p } = useSport();
  return (
    <section aria-labelledby="sl-h-simple" className="sl-card space-y-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
      <h4 id="sl-h-simple" className="font-body text-2xl font-extrabold text-white">
        {t.simple}
      </h4>
      <ul className="space-y-4 text-[1.2em] leading-relaxed text-slate-100">
        {essentials(p, lang).map((line) => (
          <li key={line} className="flex gap-3">
            <Icon name="check" className="mt-1 h-6 w-6 text-lime-300" />
            {line}
          </li>
        ))}
      </ul>
      <div id="sl-sec-size" className="sl-section border-t border-white/10 pt-6">
        <SizeGuide />
      </div>
    </section>
  );
}

function Before() {
  const { t, p, headingRef } = useSport();
  return (
    <div className="space-y-3">
      <h3 ref={headingRef} id="sl-product" tabIndex={-1} lang="fr" className="font-body text-2xl font-extrabold text-white outline-none">
        {p.name}
      </h3>
      <p className="text-sm text-slate-400">{t.beforeNote}</p>
      <div className="overflow-hidden rounded-lg border border-slate-400 shadow-2xl">
        <div className="flex items-center gap-2 bg-gradient-to-b from-slate-200 to-slate-400 px-3 py-1.5 text-xs text-slate-800">
          <span className="h-3 w-3 rounded-full bg-slate-500" />
          <span className="h-3 w-3 rounded-full bg-slate-500" />
          <span className="h-3 w-3 rounded-full bg-slate-500" />
          <span className="ml-2 font-sans">{t.browser2006}</span>
        </div>
        <div lang="fr" className="max-h-[70vh] overflow-y-auto bg-white p-5 font-serif text-[15px] leading-snug text-black">
          <p className="font-bold text-[#0000ee] underline">{p.name}</p>
          <p className="mt-2">{p.catchline}</p>
          <p className="mt-2">{p.designedFor}</p>
          {p.benefits.map((b) => (
            <p key={b.label} className="mt-2">
              <b>{b.label.toUpperCase()}</b> : {b.value}
            </p>
          ))}
          {p.features.map((f) => (
            <p key={f.title} className="mt-2 whitespace-pre-line">
              <b>{f.title}</b>
              <br />
              {f.value}
            </p>
          ))}
          <p className="mt-2">{p.attributes.map((a) => `${a.type} : ${a.value}`).join(" / ")}</p>
          <p className="mt-2">{p.care.join(" ")}</p>
          {p.labTests && <p className="mt-2 whitespace-pre-line">{p.labTests}</p>}
        </div>
      </div>
    </div>
  );
}

export default function ProductPage() {
  const { era, p, profile, reading, view } = useSport();
  const refs = useRef({});

  if (view === "before") return <Before />;

  const blocks = layoutFor(p, profile.level, era);

  /** In-page link: open the block if it is folded, scroll to it and move focus to its title. */
  const goTo = (e, id) => {
    e.preventDefault();
    const details = refs.current[id];
    if (details && details.isConnected) details.open = true;
    const target = document.getElementById(`sl-sec-${id}`);
    target?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    (document.getElementById(`sl-h-${id}`) ?? target)?.focus({ preventScroll: true });
  };

  return (
    <div className="space-y-6">
      <Hero goTo={goTo} />
      <Personalise />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {reading.simple ? (
          <Simple />
        ) : (
          <div className="space-y-5">
            <SectionNav blocks={blocks} goTo={goTo} />
            <Blocks blocks={blocks} refs={refs} />
          </div>
        )}
        <Advisor />
      </div>
    </div>
  );
}
