// Top bar: title (link to the avenue), the time selector (one link per era), view / effects / language toggles.
import { ERAS, ERA_YEARS } from "../data/eras";
import { EraLink, useMuseum } from "../state/MuseumProvider";
import { isModifiedClick } from "../state/router";

function TimeSelector() {
  const { t, era, lang } = useMuseum();
  return (
    <nav aria-label={t.era} className="flex items-center gap-1 rounded-lg border border-white/15 bg-night/70 p-1 backdrop-blur">
      {ERA_YEARS.map((year) => {
        const on = year === era;
        const accent = ERAS[year].accent;
        return (
          <EraLink
            key={year}
            year={year}
            aria-current={on ? "page" : undefined}
            title={ERAS[year].name[lang]}
            className="rounded-md px-2.5 py-1 font-display text-xs font-bold tracking-widest transition"
            style={{ background: on ? accent : "transparent", color: on ? "#05060f" : accent, boxShadow: on ? `0 0 14px ${accent}` : "none" }}
          >
            {year}
          </EraLink>
        );
      })}
    </nav>
  );
}

export default function TopBar() {
  const { t, lang, setLang, era, theme, mode3d, setMode3d, webgl, effects, setEffects, explore, setExplore, setHelp, navigate } = useMuseum();
  return (
    <header className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <div>
        <a
          href={`/${era}`}
          onClick={(e) => {
            if (isModifiedClick(e)) return;
            e.preventDefault();
            navigate(`/${era}`);
          }}
          className="font-display text-xl font-black tracking-[0.2em] text-white md:text-2xl"
          style={{ textShadow: `0 0 10px ${theme.accent}, 0 0 24px ${theme.accent}` }}
        >
          MUSÉE<span style={{ color: theme.accent }}>2046</span>
        </a>
        <p className="font-body text-xs text-white/70 md:text-sm">{theme.name[lang]}</p>
      </div>
      <TimeSelector />
      <div className="flex flex-wrap items-center gap-2 font-body text-sm">
        <button type="button" onClick={() => setHelp(true)} className="neon-btn" aria-haspopup="dialog" aria-keyshortcuts="?">
          ⌨ {t.shortcuts}
        </button>
        {mode3d && (
          <button type="button" onClick={() => setExplore(!explore)} aria-pressed={explore} className="neon-btn">
            {explore ? `🎥 ${t.viewGuided}` : `🚶 ${t.viewExplore}`}
          </button>
        )}
        {webgl && (
          <button type="button" onClick={() => setMode3d(!mode3d)} className="neon-btn">
            {mode3d ? t.mode2d : t.mode3d}
          </button>
        )}
        {mode3d && (
          <button type="button" onClick={() => setEffects(!effects)} aria-pressed={effects} className="neon-btn">
            {effects ? t.effectsHigh : t.effectsLow}
          </button>
        )}
        <button type="button" onClick={() => setLang(lang === "fr" ? "en" : "fr")} className="neon-btn" lang={lang === "fr" ? "en" : "fr"}>
          {lang === "fr" ? "EN" : "FR"}
        </button>
      </div>
    </header>
  );
}
