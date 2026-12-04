// 2D / accessible version of the avenue: the same places as plain cards, plus the time doors.
import { PLACES } from "../data/places";
import { EraLink, PlaceLink, useMuseum } from "../state/MuseumProvider";

export default function Map2D() {
  const { t, lang, webgl, theme, next, prev } = useMuseum();
  return (
    <nav id="places" tabIndex={-1} aria-label={t.places} className="relative z-10 mx-auto max-w-5xl px-4 pb-10 font-body outline-none">
      {!webgl && <p className="mb-4 rounded-md border border-amber-neon/50 bg-amber-neon/10 p-3 text-amber-100">{t.noWebgl}</p>}
      <p className="mb-4 text-white/80">{theme.mood[lang]}</p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PLACES.map((p, i) => (
          <li key={p.id} className={i === 0 ? "sm:col-span-2 lg:col-span-3" : ""}>
            <div className="h-full rounded-xl border-2 bg-night/80 p-5" style={{ borderColor: p.color, boxShadow: `0 0 16px ${p.color}44` }}>
              <span className="font-display text-xs tracking-[0.3em]" style={{ color: p.color }}>
                {p.sign[lang]}
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-white">{p.title[lang]}</h2>
              <p className="mt-2 text-sm text-gray-300">{p.blurb[lang]}</p>
              {p.challenge && <p className="mt-3 text-xs text-gray-400">{t.challenge} : {p.challenge.short}</p>}
              <div className="mt-3 flex flex-wrap gap-3 font-display text-sm tracking-widest">
                <PlaceLink place={p} style={{ color: p.color }}>
                  {p.id === "tower" ? t.collections : t.enter} ▸<span className="sr-only"> {p.title[lang]}</span>
                </PlaceLink>
                {p.id === "tower" && next && (
                  <EraLink year={next} className="text-cyan-neon">
                    {t.travelTo(next)} ▸
                  </EraLink>
                )}
                {p.id === "tower" && prev && (
                  <EraLink year={prev} className="text-amber-neon">
                    ◂ {t.backTo(prev)}
                  </EraLink>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </nav>
  );
}
