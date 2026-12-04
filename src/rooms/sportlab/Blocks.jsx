// The blocks a product page is made of. Which ones appear, and in which order, is decided by layoutFor().
// Product text from Decathlon's data is French: it is marked lang="fr" so screen readers pronounce it right.
import { accessoriesFor, attribute, benefitsFor, compositionParts, guaranteeInfo, maxLoad } from "../../data/sportlab";
import Icon, { BENEFIT_ICON } from "./Icon";
import SizeGuide from "./SizeGuide";
import { useSport } from "./SportLab";

export const Fr = ({ as: Tag = "span", children, ...props }) => (
  <Tag lang="fr" {...props}>
    {children}
  </Tag>
);

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const SWATCH = ["#2f7bff", "#00c2d1", "#9d5cff", "#ffb020", "#45f882"];

function Benefits() {
  const { t, profile, p } = useSport();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {benefitsFor(p, profile.goal).map((b, i) => (
        <li key={b.label} className={`relative rounded-2xl border p-4 ${i === 0 ? "border-blue-400/60 bg-blue-500/10" : "border-white/10 bg-white/[0.03]"}`}>
          {i === 0 && <span className="absolute -top-2.5 right-3 rounded-full bg-blue-500 px-2 py-0.5 text-[11px] font-semibold text-white">{t.priority(t.goals[profile.goal])}</span>}
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/15 text-blue-300">
            <Icon name={BENEFIT_ICON[b.label] ?? "spark"} />
          </span>
          <Fr as="p" className="mt-3 font-semibold text-white">
            {cap(b.label)}
          </Fr>
          <Fr as="p" className="mt-1 text-[0.92em] leading-relaxed text-slate-300">
            {b.value}
          </Fr>
        </li>
      ))}
    </ul>
  );
}

function Care() {
  const { p } = useSport();
  const lines = [...p.care, ...(p.storage ? p.storage.split("\n") : [])].filter(Boolean);
  return (
    <Fr as="ul" className="grid gap-2 sm:grid-cols-2">
      {lines.map((c) => (
        <li key={c} className="flex gap-3 rounded-xl bg-white/[0.03] p-3 text-slate-200">
          <Icon name="drop" className="mt-0.5 h-5 w-5 text-cyan-300" />
          {c}
        </li>
      ))}
    </Fr>
  );
}

function Composition({ text }) {
  const { t } = useSport();
  const parts = compositionParts(text);
  if (!parts.length) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-slate-300">{t.composition}</p>
      <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        {parts.map((c, i) => (
          <span key={c.label} style={{ width: `${c.pct}%`, background: SWATCH[i % SWATCH.length] }} />
        ))}
      </div>
      <Fr as="ul" className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-300">
        {parts.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: SWATCH[i % SWATCH.length] }} />
            <strong className="text-white">{c.pct} %</strong> {c.label}
          </li>
        ))}
      </Fr>
    </div>
  );
}

function Durability() {
  const { t, p, model } = useSport();
  const reinforced = attribute(p, "zones renforcées");
  return (
    <div className="space-y-5">
      <Composition text={p.models[model].composition} />
      {reinforced.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-slate-300">{t.reinforced}</p>
          <Fr as="ul" className="mt-2 flex flex-wrap gap-2">
            {reinforced.map((r) => (
              <li key={r} className="flex items-center gap-1.5 rounded-full border border-lime-300/40 bg-lime-300/10 px-3 py-1 text-sm text-lime-100">
                <Icon name="shield" className="h-4 w-4" />
                {r}
              </li>
            ))}
          </Fr>
        </div>
      )}
      {p.labTests && (
        <details className="rounded-xl bg-white/[0.03] p-3">
          <summary className="cursor-pointer text-sm font-semibold text-slate-200">{t.labTests}</summary>
          <Fr as="p" className="mt-2 whitespace-pre-line text-sm text-slate-300">
            {p.labTests}
          </Fr>
        </details>
      )}
    </div>
  );
}

function Specs() {
  const { t, p, profile } = useSport();
  const rows = p.attributes.filter((a) => !/non concerné/i.test(a.value));
  if (p.weight) rows.push({ type: t.weight, value: p.weight });
  return (
    <div className="space-y-5">
      <Fr as="dl" className="overflow-hidden rounded-xl border border-white/10 text-[0.92em]">
        {rows.map((a, i) => (
          <div key={i} className={`grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-4 px-4 py-2 ${i % 2 ? "" : "bg-white/[0.04]"}`}>
            <dt className="text-slate-400">{cap(a.type)}</dt>
            <dd className="font-semibold text-white">{a.value}</dd>
          </div>
        ))}
      </Fr>
      {p.kind === "technical" && (
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-300">{t.features}</p>
          <div className="divide-y divide-white/10 rounded-xl border border-white/10">
            {p.features.map((f) => (
              <details key={f.title} open={profile.level === "expert" && /TRANSMISSION|FREINAGE|ROUES/.test(f.title)} className="group px-4 py-2.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-slate-100 [&::-webkit-details-marker]:hidden">
                  <Fr>{cap(f.title.toLowerCase())}</Fr>
                  <Icon name="arrowRight" className="h-4 w-4 text-slate-400 transition group-open:rotate-90" />
                </summary>
                <Fr as="p" className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                  {f.value}
                </Fr>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Limits() {
  const { t, p } = useSport();
  const max = maxLoad(p);
  const sports = p.sports.slice(0, 8);
  return (
    <div className="space-y-4">
      {max && (
        <div className="flex items-center gap-4 rounded-2xl border border-amber-300/40 bg-amber-300/10 p-4">
          <Icon name="alert" className="h-8 w-8 text-amber-300" />
          <p>
            <span className="block text-sm text-amber-100">{t.maxLoadTitle}</span>
            <span className="font-body text-3xl font-extrabold text-white">{max} kg</span>
            <span className="ml-2 text-sm text-amber-100">{t.riderAndBags}</span>
          </p>
        </div>
      )}
      <dl className="grid gap-3 sm:grid-cols-[max-content_1fr] sm:gap-x-6">
        <dt className="text-sm text-slate-400">{t.level}</dt>
        <Fr as="dd" className="flex flex-wrap gap-2">
          {p.levels.map((l) => (
            <span key={l} className="rounded-full bg-white/10 px-3 py-0.5 text-sm text-white">
              {l}
            </span>
          ))}
        </Fr>
        <dt className="text-sm text-slate-400">{t.designedForShort}</dt>
        <Fr as="dd" className="text-slate-200">
          {p.designedFor}
        </Fr>
        <dt className="text-sm text-slate-400">{t.sports}</dt>
        <Fr as="dd" className="text-slate-200">
          {sports.join(" · ")}
          {p.sports.length > sports.length && <span className="text-slate-400"> · {t.more(p.sports.length - sports.length)}</span>}
        </Fr>
      </dl>
    </div>
  );
}

function SecondLife() {
  const { t, p, era, model } = useSport();
  const g = guaranteeInfo(p);
  const spare = p.models[model].sparePartsUrl;
  const steps = [
    { key: "warranty", icon: "shield", big: g.years ? t.years(g.years) : "—", text: g.details },
    { key: "repair", icon: "tool", text: p.kind === "technical" ? t.repairBike : t.repairSocks },
    { key: "parts", icon: "tag", link: spare },
    { key: "resell", icon: "cycle", text: t.resell },
  ];
  return (
    <div className="space-y-4">
      {era >= 2046 && <p className="rounded-xl border border-pink-300/30 bg-pink-500/10 px-4 py-2 text-sm text-pink-100">{t.era[2046]} ({t.fiction})</p>}
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.key} className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <span className="flex items-center gap-2 text-sm font-semibold text-lime-200">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-lime-300/15">
                <Icon name={s.icon} className="h-4 w-4" />
              </span>
              <span className="font-display text-[10px] text-slate-400">0{i + 1}</span>
              {t.steps[s.key]}
            </span>
            {s.big && <p className="mt-2 font-body text-2xl font-extrabold text-white">{s.big}</p>}
            {s.text && (
              <p className="mt-2 text-sm text-slate-300" lang={s.key === "warranty" ? "fr" : undefined}>
                {s.text}
              </p>
            )}
            {s.link && (
              <a href={s.link} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blue-300 underline-offset-2 hover:underline">
                {t.spareParts} <Icon name="external" className="h-3.5 w-3.5" />
              </a>
            )}
          </li>
        ))}
      </ol>
      {p.climate?.total != null && (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white/[0.03] p-4">
          <Icon name="leaf" className="h-8 w-8 text-lime-300" />
          <p className="flex-1 text-sm text-slate-300">
            <span className="block font-body text-2xl font-extrabold text-white">{String(p.climate.total).replace(".", ",")} kg CO₂e</span>
            {t.climateTitle}
            {p.climate.use ? ` — ${t.climateUse(String(p.climate.use).replace(".", ","))}` : ""}
          </p>
        </div>
      )}
    </div>
  );
}

function Accessories() {
  const { lang, p, profile, t } = useSport();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {accessoriesFor(p, profile.goal).map((a) => {
        const [name, why] = a[lang] ?? a.fr;
        const forYou = a.goals.includes(profile.goal);
        return (
          <li key={a.id} className={`flex gap-3 rounded-2xl border p-4 ${forYou ? "border-blue-400/50 bg-blue-500/10" : "border-white/10 bg-white/[0.03] opacity-80"}`}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-blue-200">
              <Icon name="bag" />
            </span>
            <span>
              <span className="flex flex-wrap items-center gap-2 font-semibold text-white">
                {name}
                {forYou && <span className="rounded-full bg-blue-500 px-2 py-0.5 text-[11px] font-semibold">{t.forYou}</span>}
              </span>
              <span className="mt-1 block text-sm text-slate-300">{why}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export const BLOCKS = { size: SizeGuide, benefits: Benefits, care: Care, durability: Durability, specs: Specs, limits: Limits, secondLife: SecondLife, accessories: Accessories };

/** One-line preview of a block, shown when it is collapsed (from the data). */
export function blockPreview(id, p, t, lang, model) {
  switch (id) {
    case "size":
      return p.models[model].skus.map((s) => s.size).join(" · ");
    case "benefits":
      return p.benefits.map((b) => b.label).join(" · ");
    case "care":
      return p.care[0];
    case "durability":
      return compositionParts(p.models[model].composition)
        .slice(0, 2)
        .map((c) => `${c.pct} % ${c.label}`)
        .join(" · ");
    case "specs":
      return t.specsPreview(p.attributes.filter((a) => !/non concerné/i.test(a.value)).length, p.kind === "technical" ? p.features.length : 0);
    case "limits":
      return p.usageRestriction ?? p.levels.join(", ");
    case "secondLife":
      return guaranteeInfo(p).years ? t.guarantee(guaranteeInfo(p).years) : t.resell;
    case "accessories":
      return accessoriesFor(p, null)
        .map((a) => (a[lang] ?? a.fr)[0])
        .join(" · ");
    default:
      return "";
  }
}
