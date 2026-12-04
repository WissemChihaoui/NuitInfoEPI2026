// The personalisation bar (sticky while reading the page): who you are and what for — the page rearranges itself —
// plus the reading-comfort panel. Native radio groups, so arrow keys move the choice.
import { useEffect, useRef, useState } from "react";
import { GOALS, LEVELS, layoutFor } from "../../data/sportlab";
import Icon, { LEVEL_ICON } from "./Icon";
import { SCALES, useSport } from "./SportLab";

function Segmented({ name, legend, values, labels, icons, value, onChange }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{legend}</legend>
      <div className="flex flex-wrap gap-1 rounded-xl bg-white/5 p-1">
        {values.map((v) => (
          <label key={v} className="cursor-pointer">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="peer sr-only" />
            <span className="sl-chip flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white peer-checked:bg-blue-500 peer-checked:font-semibold peer-checked:text-white peer-checked:shadow-[0_4px_14px_-4px_rgba(47,123,255,.8)] peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-cyan-neon">
              {icons && <Icon name={icons[v]} className="h-4 w-4" />}
              {labels[v]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A toggle shown as a switch (button + aria-pressed). */
function Switch({ icon, label, on, onClick }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="sl-chip flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-left text-sm text-slate-200 transition hover:border-white/25">
      <Icon name={icon} className="h-5 w-5 text-blue-300" />
      <span className="flex-1">{label}</span>
      <span aria-hidden="true" className={`relative h-5 w-9 rounded-full transition ${on ? "bg-blue-500" : "bg-white/20"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}

function ReadingPanel() {
  const { t, reading, setReading, speak, speaking, notice } = useSport();
  const flip = (key) => setReading({ ...reading, [key]: !reading[key] });
  return (
    <div id="sl-reading" className="grid gap-2 border-t border-white/10 pt-3 sm:grid-cols-2 lg:grid-cols-3">
      <Switch icon="simple" label={t.simple} on={reading.simple} onClick={() => flip("simple")} />
      <Switch icon="spacing" label={t.spacing} on={reading.spacing} onClick={() => flip("spacing")} />
      <Switch icon="contrast" label={t.contrast} on={reading.contrast} onClick={() => flip("contrast")} />
      <div role="group" aria-label={t.textSize} className="sl-chip flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200">
        <Icon name="text" className="h-5 w-5 text-blue-300" />
        <span className="flex-1">{t.textSize}</span>
        <button type="button" aria-label={t.smaller} disabled={reading.scale === 0} onClick={() => setReading({ ...reading, scale: reading.scale - 1 })} className="h-8 w-8 rounded-lg bg-white/10 font-bold disabled:opacity-30">
          A−
        </button>
        <span className="w-12 text-center tabular-nums" aria-live="polite">
          {Math.round(SCALES[reading.scale] * 100)} %
        </span>
        <button type="button" aria-label={t.bigger} disabled={reading.scale === SCALES.length - 1} onClick={() => setReading({ ...reading, scale: reading.scale + 1 })} className="h-8 w-8 rounded-lg bg-white/10 text-lg font-bold disabled:opacity-30">
          A+
        </button>
      </div>
      <button type="button" onClick={speak} aria-pressed={speaking} className="sl-chip flex items-center gap-3 rounded-xl border border-amber-300/40 bg-amber-300/10 px-3 py-2.5 text-left text-sm font-semibold text-amber-100 transition hover:bg-amber-300/20 aria-pressed:bg-amber-300 aria-pressed:text-night">
        <Icon name={speaking ? "stop" : "sound"} className="h-5 w-5" />
        {speaking ? t.stop : t.listen}
      </button>
      {notice && (
        <p role="status" className="text-sm text-amber-200 sm:col-span-2 lg:col-span-3">
          {notice}
        </p>
      )}
    </div>
  );
}

export default function Personalise() {
  const { t, p, era, profile, setProfile, reading } = useSport();
  const [open, setOpen] = useState(false);
  const [change, setChange] = useState("");
  const shownLevel = useRef(profile.level);
  const active = ["simple", "spacing", "contrast"].filter((k) => reading[k]).length + (reading.scale ? 1 : 0);

  // Say what moved when the level changes (visible + announced): the page's geometry is the point.
  useEffect(() => {
    if (shownLevel.current === profile.level) return;
    shownLevel.current = profile.level;
    const lead = layoutFor(p, profile.level, era)[0].id;
    setChange(t.reorganised(t.levels[profile.level], t.blocks[lead]));
  }, [profile.level, p, era, t]);
  useEffect(() => {
    if (!change) return;
    const id = setTimeout(() => setChange(""), 4000);
    return () => clearTimeout(id);
  }, [change]);

  return (
    <div className="sl-glass sticky top-0 z-30 -mx-2 space-y-3 rounded-2xl border border-white/10 p-3 shadow-[0_12px_40px_-12px_rgba(0,0,0,.8)] md:-mx-3">
      <h4 className="sr-only">{t.personalise}</h4>
      <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
        <Segmented name={`level-${p.id}`} legend={t.you} values={LEVELS} labels={t.levels} icons={LEVEL_ICON} value={profile.level} onChange={(level) => setProfile({ ...profile, level })} />
        <Segmented name={`goal-${p.id}`} legend={t.goal} values={GOALS[p.id]} labels={t.goals} value={profile.goal} onChange={(goal) => setProfile({ ...profile, goal })} />
        <button
          type="button"
          aria-expanded={open}
          aria-controls="sl-reading"
          onClick={() => setOpen(!open)}
          className="sl-chip ml-auto flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10 aria-expanded:border-blue-400"
        >
          <Icon name="eye" className="h-5 w-5 text-blue-300" />
          {t.readingComfort}
          {active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-blue-500 px-1 text-xs">{active}</span>}
        </button>
      </div>
      <p aria-hidden="true" className={`flex items-center gap-2 text-sm ${change ? "text-lime-200" : "text-slate-400"}`}>
        <Icon name={change ? "check" : LEVEL_ICON[profile.level]} className="h-4 w-4" />
        {change || `${t.levels[profile.level]} : ${t.levelHint[profile.level]}`}
      </p>
      <p className="sr-only" aria-live="polite">
        {change}
      </p>
      {open && <ReadingPanel />}
    </div>
  );
}
