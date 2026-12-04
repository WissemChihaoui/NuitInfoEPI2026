// Card for the focused place: description, challenge, and its actions (room link, or time jumps for the tower).
import { byId } from "../data/places";
import { EraLink, PlaceLink, useMuseum } from "../state/MuseumProvider";

function Kbd({ color, children }) {
  return (
    <kbd className="rounded border px-1.5 py-0.5" style={{ borderColor: color }}>
      {children}
    </kbd>
  );
}

export default function InfoPanel() {
  const { t, lang, focused, setFocused, entering, traveling, room, nearDoor, next, prev } = useMuseum();
  const p = focused && byId[focused];
  if (!p || entering || traveling || room) return null;
  const isTower = p.id === "tower";
  const atDoor = nearDoor?.place.id === p.id ? nearDoor : null;
  const doorLabel = atDoor && (atDoor.action.type === "room" ? t.enter : atDoor.action.to === next ? t.travelTo(next) : t.backTo(atDoor.action.to));
  const btn = "flex-1 rounded-md py-2 text-center font-display font-bold tracking-widest text-night";

  return (
    <section
      key={p.id}
      aria-label={p.title[lang]}
      className="pointer-events-auto w-[min(92vw,400px)] animate-fadeUp rounded-xl border-2 bg-night/80 p-4 font-body text-white backdrop-blur-md"
      style={{ borderColor: p.color, boxShadow: `0 0 24px ${p.color}55` }}
    >
      <h2 className="font-display text-lg font-bold tracking-wider" style={{ color: p.color, textShadow: `0 0 8px ${p.color}` }}>
        {p.title[lang]}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-200">{p.blurb[lang]}</p>
      {doorLabel && (
        <p className="mt-3 font-display text-xs tracking-widest" role="status">
          <Kbd color={p.color}>E</Kbd> / <Kbd color={p.color}>{lang === "fr" ? "Entrée" : "Enter"}</Kbd> {t.pressTo} : {doorLabel}
        </p>
      )}
      {p.challenge && (
        <p className="mt-2 text-xs text-gray-400">
          {t.challenge} : <span className="text-white">{p.challenge.name}</span>
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {isTower ? (
          <>
            {next && (
              <EraLink year={next} className={btn} style={{ background: "#00f0ff", boxShadow: "0 0 14px #00f0ff" }}>
                {t.travelTo(next)} ▸
              </EraLink>
            )}
            {prev && (
              <EraLink year={prev} className={btn} style={{ background: "#ffb347", boxShadow: "0 0 14px #ffb347" }}>
                ◂ {t.backTo(prev)}
              </EraLink>
            )}
            <PlaceLink place={p} className="neon-btn">
              {t.collections}
            </PlaceLink>
          </>
        ) : (
          <PlaceLink place={p} className={btn} style={{ background: p.color, boxShadow: `0 0 14px ${p.color}` }}>
            {t.enter} ▸<span className="sr-only"> {p.title[lang]}</span>
          </PlaceLink>
        )}
        <button type="button" onClick={() => setFocused(null)} className="neon-btn">
          {t.close}
        </button>
      </div>
    </section>
  );
}
