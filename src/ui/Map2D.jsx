// 2D / accessible version of the plaza: same places, plain cards.
import { PLACES } from "../data/places";
import { PlaceLink, useMuseum } from "../state";

export default function Map2D() {
  const { t, lang, webgl } = useMuseum();
  return (
    <nav id="places" tabIndex={-1} aria-label={t.places} className="relative z-10 mx-auto max-w-5xl px-4 pb-10 font-body outline-none">
      {!webgl && <p className="mb-4 rounded-md border border-amber-neon/50 bg-amber-neon/10 p-3 text-amber-100">{t.noWebgl}</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PLACES.map((p, i) => (
          <li key={p.id} className={i === 0 ? "sm:col-span-2 lg:col-span-3" : ""}>
            <PlaceLink
              place={p}
              className="group block w-full h-full text-left rounded-xl border-2 bg-night/80 p-5 transition hover:-translate-y-0.5"
              style={{ borderColor: p.color, boxShadow: `0 0 16px ${p.color}44` }}
            >
              <span className="font-display text-xs tracking-[0.3em]" style={{ color: p.color }}>
                {p.sign[lang]}
              </span>
              <span className="mt-1 block font-display font-bold text-xl text-white">{p.title[lang]}</span>
              <span className="mt-2 block text-sm text-gray-300">{p.blurb[lang]}</span>
              {p.challenge && <span className="mt-3 inline-block text-xs text-gray-400">{t.challenge} : {p.challenge.short}</span>}
              <span className="mt-3 block font-display text-sm tracking-widest" style={{ color: p.color }}>
                {t.enter} ▸
              </span>
            </PlaceLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
