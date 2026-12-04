// Smart size guide. Bike: rider height → frame size (the data's ranges and its "between two sizes, take the smaller"
// rule), rider + luggage weight against the 110 kg limit, and a to-scale view. Socks: shoe size → pack.
// Measurements live in the page state (and localStorage), so the hero's "Your size" button follows them.
import { bikeSizeFor, heightRanges, maxLoad, shoeRange, sockSizeFor } from "../../data/sportlab";
import { useSport } from "./SportLab";

/** Range slider + exact number field, for one measurement. */
function Measure({ id, label, unit, value, min, max, onChange }) {
  const set = (v) => onChange(v === "" ? "" : Math.max(0, Number(v)));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-slate-300">
          {label}
        </label>
        <span className="flex items-baseline gap-1">
          <input
            type="number"
            inputMode="numeric"
            aria-label={label}
            min={min}
            max={max}
            value={value}
            onChange={(e) => set(e.target.value)}
            className="w-20 rounded-lg border border-white/15 bg-night px-2 py-1 text-right font-body text-xl font-extrabold text-white [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="text-sm text-slate-400">{unit}</span>
        </span>
      </div>
      <input id={id} type="range" min={min} max={max} value={value || min} aria-valuetext={`${value} ${unit}`} onChange={(e) => set(e.target.value)} className="w-full accent-blue-500" />
    </div>
  );
}

/** The sizes as one bar (each segment as wide as its height range) with the visitor's marker. */
function SizeScale({ ranges, height, chosen }) {
  const lo = ranges[0].min;
  const hi = ranges.at(-1).max;
  const pos = Math.min(100, Math.max(0, ((height - lo) / (hi - lo)) * 100));
  return (
    <div aria-hidden="true" className="pt-6">
      <div className="relative">
        <span className="absolute -top-6 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-1.5 py-0.5 text-[11px] font-bold text-night" style={{ left: `${pos}%` }}>
          {height} cm
        </span>
        <span className="absolute -top-1 bottom-[-4px] w-0.5 -translate-x-1/2 bg-white" style={{ left: `${pos}%` }} />
        <div className="flex h-9 overflow-hidden rounded-xl">
          {ranges.map((r) => (
            <span key={r.size} style={{ flex: r.max - r.min }} className={`grid place-items-center border-r border-night/60 text-sm font-bold transition ${r.size === chosen ? "bg-blue-500 text-white" : "bg-white/10 text-slate-300"}`}>
              {r.size}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-slate-500">
        <span>{lo} cm</span>
        <span>{hi} cm</span>
      </div>
    </div>
  );
}

/** Rider and bike side by side, 1 unit = 1 cm. The frame grows with the size; the wheel is a 700×45 (≈ 71 cm). */
function ToScale({ height, size, sizes }) {
  const { t } = useSport();
  const k = Math.max(0, sizes.indexOf(size));
  const ground = 215;
  const r = 35.5;
  const s = 0.9 + k * 0.05; // frame scale per size (indicative)
  const bb = [175, ground - r + 6];
  const seat = [bb[0] - 14 * s, bb[1] - 52 * s];
  const head = [bb[0] + 45 * s, bb[1] - 47 * s];
  const h = Math.min(205, Math.max(140, height || 175));
  const top = ground - h;
  const headR = h * 0.065;
  return (
    <figure className="self-start rounded-2xl bg-gradient-to-b from-[#121a33] to-[#0a0f1f] p-4">
      <svg viewBox="0 0 300 225" role="img" aria-label={`${t.inSitu} : ${h} cm, ${size ?? "—"}`} className="w-full">
        <line x1="0" y1={ground} x2="300" y2={ground} stroke="#334155" strokeWidth="2" />
        <g stroke="#8fb4ff" strokeWidth="5" strokeLinecap="round" fill="none">
          <circle cx="50" cy={top + headR} r={headR} fill="#8fb4ff" stroke="none" />
          <line x1="50" y1={top + headR * 2} x2="50" y2={ground - h * 0.47} />
          <line x1="50" y1={ground - h * 0.47} x2="42" y2={ground} />
          <line x1="50" y1={ground - h * 0.47} x2="58" y2={ground} />
          <line x1="50" y1={top + h * 0.2} x2="38" y2={ground - h * 0.5} />
          <line x1="50" y1={top + h * 0.2} x2="62" y2={ground - h * 0.5} />
        </g>
        <g stroke="#decdbb" strokeWidth="3.5" fill="none" strokeLinejoin="round" strokeLinecap="round">
          <circle cx={bb[0] - 52} cy={ground - r} r={r} stroke="#64748b" strokeWidth="5" />
          <circle cx={bb[0] + 58} cy={ground - r} r={r} stroke="#64748b" strokeWidth="5" />
          <polyline points={`${bb[0] - 52},${ground - r} ${seat[0]},${seat[1]} ${bb[0]},${bb[1]} ${bb[0] - 52},${ground - r}`} />
          <polyline points={`${seat[0]},${seat[1]} ${head[0]},${head[1]} ${bb[0]},${bb[1]}`} />
          <line x1={head[0]} y1={head[1]} x2={bb[0] + 58} y2={ground - r} />
          <line x1={seat[0]} y1={seat[1]} x2={seat[0] - 4} y2={seat[1] - 14} />
          <line x1={seat[0] - 12} y1={seat[1] - 15} x2={seat[0] + 6} y2={seat[1] - 15} strokeWidth="5" />
          <path d={`M${head[0]} ${head[1]} l2 -8 l10 0 q6 4 0 12`} />
        </g>
        <text x="50" y={top - 6} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#e2e8f0">
          {h} cm
        </text>
        <text x={bb[0]} y={seat[1] - 26} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#decdbb">
          {size ?? "—"}
        </text>
      </svg>
      <figcaption className="text-xs text-slate-400">{t.inSituNote}</figcaption>
    </figure>
  );
}

function Result({ big, text, tone = "blue" }) {
  const ring = tone === "blue" ? "bg-blue-500 text-white" : "bg-white/10 text-slate-300";
  return (
    <div aria-live="polite" className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-full font-body text-xl font-extrabold ${ring}`}>{big ?? "?"}</span>
      <p className="text-[1.05em] font-semibold leading-snug text-white">{text}</p>
    </div>
  );
}

function BikeSize() {
  const { t, p, body, setBody } = useSport();
  const ranges = heightRanges(p);
  const max = maxLoad(p);
  const fit = bikeSizeFor(p, Number(body.height));
  const sizeText = fit.status === "ok" ? t.sizeResult.ok(fit.size) : fit.status === "between" ? t.sizeResult.between(fit.size, fit.other) : t.sizeResult[fit.status];
  const load = Number(body.load) || 0;
  const over = max && load > max;
  const gaugeMax = 150;
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="space-y-6">
        <Measure id="sl-height" label={t.heightLabel} unit="cm" value={body.height} min={140} max={210} onChange={(height) => setBody({ ...body, height })} />
        <Result big={fit.size} text={sizeText} tone={fit.size ? "blue" : "muted"} />
        <SizeScale ranges={ranges} height={Number(body.height) || ranges[0].min} chosen={fit.size} />
        {max && (
          <div className="space-y-3 border-t border-white/10 pt-5">
            <Measure id="sl-load" label={t.loadLabel} unit="kg" value={body.load} min={30} max={gaugeMax} onChange={(l) => setBody({ ...body, load: l })} />
            <div aria-hidden="true" className="relative h-2.5 rounded-full bg-white/10">
              <span className={`absolute inset-y-0 left-0 rounded-full transition-all ${over ? "bg-red-500" : load > max * 0.9 ? "bg-amber-400" : "bg-lime-400"}`} style={{ width: `${Math.min(100, (load / gaugeMax) * 100)}%` }} />
              <span className="absolute -top-1 bottom-[-4px] w-0.5 bg-white" style={{ left: `${(max / gaugeMax) * 100}%` }} />
              <span className="absolute -bottom-5 -translate-x-1/2 text-[11px] text-slate-400" style={{ left: `${(max / gaugeMax) * 100}%` }}>
                {max} kg
              </span>
            </div>
            <p aria-live="polite" className={`pt-3 text-sm ${over ? "font-semibold text-red-300" : "text-lime-200"}`}>
              {over ? `⚠ ${t.overload(max)}` : t.loadOk(max)}
            </p>
          </div>
        )}
      </div>
      <ToScale height={Number(body.height)} size={fit.size} sizes={ranges.map((r) => r.size)} />
    </div>
  );
}

function SockSize() {
  const { t, p, model, body, setBody } = useSport();
  const [min, max] = shoeRange(p);
  const fit = sockSizeFor(p, body.shoe);
  const skus = p.models[model].skus;
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-slate-300">{t.shoeLabel}</legend>
        <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
          {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
            <label key={n} className="cursor-pointer">
              <input type="radio" name="sl-shoe" value={n} checked={Number(body.shoe) === n} onChange={() => setBody({ ...body, shoe: n })} className="peer sr-only" />
              <span className="sl-chip grid h-11 place-items-center rounded-xl border border-white/10 bg-white/5 font-semibold text-slate-200 transition hover:border-white/30 peer-checked:border-blue-400 peer-checked:bg-blue-500 peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-cyan-neon">
                {n}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Result big={fit.size} text={fit.status === "ok" ? t.sizeResult.sock(fit.size) : t.sizeResult.noSock} tone={fit.size ? "blue" : "muted"} />
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-300">{t.packs}</p>
        <ul className="grid gap-2 sm:grid-cols-3">
          {skus.map((s) => {
            const mine = s.size === fit.size;
            return (
              <li key={s.size} aria-current={mine ? "true" : undefined} className={`rounded-xl border p-3 ${mine ? "border-blue-400 bg-blue-500/15" : "border-white/10 bg-white/[0.03]"}`}>
                <p className="font-body text-lg font-extrabold text-white">{s.size}</p>
                <p className="text-sm text-slate-400">
                  {t.shoe} {s.sizeGroups.flatMap((g) => g.items).join(", ")}
                </p>
                {!s.available && <p className="mt-1 text-xs text-amber-200">{t.unavailable}</p>}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function SizeGuide() {
  const { p } = useSport();
  return p.kind === "technical" ? <BikeSize /> : <SockSize />;
}
