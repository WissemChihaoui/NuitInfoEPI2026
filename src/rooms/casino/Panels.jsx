// Side panels of the Chrono Casino: recent launches, real odds (RTP), provable fairness, the Croupier, who is on board,
// and the banner for the memory just unlocked.
import { useState } from "react";
import { byId } from "../../data/places";
import { displayYear, multiplierFor } from "../../data/timeRocket";
import { PlaceLink, useMuseum } from "../../state/MuseumProvider";
import { floorX, useCasino, useMultiplier } from "./CasinoProvider";
import { HOUSE_EDGE, crashFromSeed, probReach, probReachFrom, sha256 } from "./fair";

const pct = (p) => `${(p * 100).toFixed(1)} %`;
const crashColor = (m) => (m >= 10 ? "#ffb020" : m >= 2 ? "#45f882" : m >= 1.3 ? "#2f7bff" : "#6b7280");

function Card({ title, right, children, className = "" }) {
  return (
    <section className={`rounded-xl border border-white/10 bg-night/70 p-3 ${className}`}>
      <h3 className="mb-2 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-neon">
        {title}
        {right && <span className="ml-auto normal-case">{right}</span>}
      </h3>
      {children}
    </section>
  );
}

function Bar({ value, color }) {
  return (
    <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
      <span className="block h-full" style={{ width: `${value * 100}%`, background: color }} />
    </span>
  );
}

/** Recent launches, as crash years. */
export function Ribbon() {
  const { era, ribbon } = useCasino();
  return (
    <ol className="flex gap-1 overflow-hidden" aria-label="history">
      {ribbon
        .slice()
        .reverse()
        .slice(0, 14)
        .map((r) => (
          <li key={r.id} className="shrink-0 rounded-md px-2 py-0.5 font-display text-xs font-bold tabular-nums text-white" style={{ background: crashColor(r.crash) }} title={`${r.crash.toFixed(2)}x`}>
            {displayYear(r.crash, era)}
          </li>
        ))}
    </ol>
  );
}

/** Chance to reach the next milestones (before the launch, and from the current year during the flight). */
export function OddsCard() {
  const { t, era, state } = useCasino();
  const m = floorX(useMultiplier());
  const flying = state?.phase === "flying";
  const milestones = [6, 10, 14, 20].map((d) => era + d);
  const now = displayYear(m, era);
  return (
    <Card title={t.odds}>
      <ul className="space-y-1.5 text-sm">
        {milestones.map((y) => {
          const target = multiplierFor(y, era);
          const p = flying ? probReachFrom(m, target) : probReach(target);
          return (
            <li key={y} className="grid grid-cols-[3.2rem_1fr_3.6rem] items-center gap-2 tabular-nums">
              <span className="font-display font-bold">{y}</span>
              <Bar value={p} color={flying ? "#ffb020" : "#45f882"} />
              <strong className="text-right">{y <= now && flying ? "✓" : pct(p)}</strong>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-gray-400">{flying ? t.fromNow(now) : t.beforeLaunch}</p>
      <dl className="mt-2 grid grid-cols-2 gap-1 border-t border-white/10 pt-2 text-xs">
        <dt className="text-gray-400">{t.rtp}</dt>
        <dd className="text-right font-bold text-lime-neon">{100 - HOUSE_EDGE * 100} %</dd>
        <dt className="text-gray-400">{t.edge}</dt>
        <dd className="text-right font-bold text-red-400">{HOUSE_EDGE * 100} %</dd>
      </dl>
      <p className="mt-1 text-xs text-gray-400">{t.ev}</p>
    </Card>
  );
}

/** Published commitment + in-browser check of the last launch (hash chain + crash point). */
export function FairnessCard() {
  const { t, era, ribbon, commitment } = useCasino();
  const [result, setResult] = useState("");
  const verify = async () => {
    const last = ribbon.at(-1);
    if (!last) return;
    const prev = ribbon.at(-2)?.seed;
    const linked = !prev || (await sha256(last.seed)) === prev; // each seed hashes to the previous round's seed
    const crash = await crashFromSeed(last.seed);
    setResult(linked && crash === last.crash ? t.verifyOk(displayYear(crash, era), `${crash.toFixed(2)}x`) : t.verifyBad);
  };
  return (
    <Card title={t.fair}>
      <p className="text-xs text-gray-400">{t.commitment}</p>
      <code className="block truncate text-xs text-cyan-neon" title={commitment}>
        {commitment}
      </code>
      <button type="button" onClick={verify} className="neon-btn mt-2 text-xs" disabled={!ribbon.length}>
        {t.verifyLast}
      </button>
      {result && (
        <p className="mt-1 text-xs" role="status">
          {result}
        </p>
      )}
    </Card>
  );
}

export function CroupierCard() {
  const { t, coach, me, actions } = useCasino();
  const badge = coach.source && (
    <span className={`rounded-full border px-2 py-px text-[10px] ${coach.source === "ai" ? "border-amber-neon text-amber-neon" : "border-white/20 text-gray-400"}`}>{coach.source === "ai" ? t.ai : t.rules}</span>
  );
  return (
    <Card
      title={
        <span className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-content-center rounded-full bg-white text-sm text-black" aria-hidden="true">
            ♠
          </span>
          {t.croupier}
        </span>
      }
      right={badge}
      className={coach.profile === "chaser" ? "border-red-400/60" : ""}
    >
      <p className={`min-h-[4.5em] text-sm leading-relaxed ${coach.loading ? "italic text-gray-400" : "text-gray-100"}`} aria-live="polite">
        {coach.loading ? t.thinking : coach.message || t.welcome}
      </p>
      {me && me.balance < 10 && (
        <button type="button" onClick={actions.refill} className="mt-2 w-full rounded-lg bg-amber-neon py-2 font-bold text-night">
          {t.refill}
        </button>
      )}
      <p className="mt-2 text-xs text-gray-400">{t.earnHint}</p>
    </Card>
  );
}

export function LiveBets() {
  const { t, era, bets, me, online } = useCasino();
  return (
    <Card title={t.liveBets} right={<span className="text-gray-400">👥 {online}</span>}>
      {bets.length === 0 ? (
        <p className="text-sm text-gray-400">{t.nobody}</p>
      ) : (
        <ul className="max-h-40 space-y-1 overflow-y-auto text-sm">
          {bets.map((b, i) => (
            <li key={i} className={`grid grid-cols-[1fr_auto_3.5rem] items-center gap-2 rounded px-2 py-0.5 ${me && b.nickname === me.nickname ? "ring-1 ring-cyan-neon" : ""}`}>
              <span className="truncate">
                {b.nickname}
                {me && b.nickname === me.nickname && <span className="text-cyan-neon"> ({t.you})</span>}
              </span>
              <span className="tabular-nums text-gray-300">{b.amount}</span>
              <span className={`text-right font-display font-bold tabular-nums ${b.status === "cashed" ? "text-lime-neon" : b.status === "lost" ? "text-red-400" : "text-gray-500"}`}>
                {b.status === "cashed" ? displayYear(b.cashedAt, era) : b.status === "lost" ? "✕" : "…"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** "Memory unlocked" banner with a link to the Archives. */
export function MemoryBanner() {
  const { t, memory, era } = useCasino();
  const { lang } = useMuseum();
  if (era >= 2046) return <p className="rounded-lg border border-white/10 bg-white/5 p-2 text-sm text-gray-300">{t.nothingAhead}</p>;
  if (!memory) return null;
  return (
    <div className="animate-fadeUp rounded-xl border-2 border-pink-neon bg-night/80 p-3 shadow-[0_0_20px_#ff2bd655]" role="status">
      <p className="font-display text-sm font-bold tracking-widest text-pink-neon">{t.unlocked(memory.year)}</p>
      <p className="future-memory mt-1 text-gray-100">{memory[lang]}</p>
      <PlaceLink place={byId.archives} className="mt-1 inline-block text-sm text-pink-200 underline">
        {t.seeArchives} ▸
      </PlaceLink>
    </div>
  );
}
