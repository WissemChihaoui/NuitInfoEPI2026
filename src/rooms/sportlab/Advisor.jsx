// The advisor (level 4): sends the visitor's profile and optional question to /api/sportlab/advise and shows the page
// rewritten for them. The server only uses the product's data; without an API key it assembles the same card by rules.
import { useEffect, useRef, useState } from "react";
import Icon, { LEVEL_ICON } from "./Icon";
import { useSport } from "./SportLab";

function Skeleton() {
  return (
    <div aria-hidden="true" className="space-y-2 motion-safe:animate-pulse">
      <div className="h-4 w-11/12 rounded bg-white/15" />
      <div className="h-4 w-3/4 rounded bg-white/15" />
      <div className="mt-3 h-3 w-full rounded bg-white/10" />
      <div className="h-3 w-5/6 rounded bg-white/10" />
      <div className="h-3 w-2/3 rounded bg-white/10" />
    </div>
  );
}

export default function Advisor() {
  const { t, lang, p, profile } = useSport();
  const [question, setQuestion] = useState("");
  const [state, setState] = useState({ status: "idle" }); // idle | loading | done | error
  const resultRef = useRef(null);
  const abort = useRef(null);

  // A new profile makes the previous advice stale.
  useEffect(() => setState({ status: "idle" }), [profile.level, profile.goal, lang]);
  useEffect(() => () => abort.current?.abort(), []);

  const ask = async (e) => {
    e.preventDefault();
    abort.current?.abort();
    abort.current = new AbortController();
    setState({ status: "loading" });
    try {
      const res = await fetch("/api/sportlab/advise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: p.id, level: profile.level, goal: profile.goal, question, lang }),
        signal: abort.current.signal,
      });
      if (!res.ok) throw new Error(String(res.status));
      setState({ status: "done", advice: await res.json() });
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch (err) {
      if (err.name !== "AbortError") setState({ status: "error" });
    }
  };

  const a = state.advice;
  return (
    <aside aria-labelledby="sl-advisor" className="sl-advisor h-max space-y-4 rounded-3xl p-5 shadow-[0_20px_60px_-25px_rgba(157,92,255,.7)] lg:sticky lg:top-36">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-500 text-white">
          <Icon name="bot" className="h-6 w-6" />
        </span>
        <div>
          <h4 id="sl-advisor" className="font-body text-lg font-extrabold text-white">
            {t.advisor}
          </h4>
          <p className="text-xs text-violet-200">IA · Claude</p>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-slate-300">{t.advisorIntro}</p>
      <p className="flex flex-wrap gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-white">
          <Icon name={LEVEL_ICON[profile.level]} className="h-4 w-4 text-blue-300" />
          {t.levels[profile.level]}
        </span>
        <span className="rounded-full bg-white/10 px-3 py-1 text-white">{t.goals[profile.goal]}</span>
      </p>
      <form onSubmit={ask} className="space-y-3">
        <label htmlFor="sl-question" className="block text-sm text-slate-300">
          {t.question}
        </label>
        <textarea id="sl-question" rows={2} maxLength={200} value={question} onChange={(e) => setQuestion(e.target.value)} className="w-full resize-none rounded-xl border border-white/15 bg-night/70 px-3 py-2 text-white placeholder:text-slate-500 focus:border-violet-400" />
        <button type="submit" disabled={state.status === "loading"} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-violet-500 px-4 py-3 font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
          <Icon name="spark" className="h-5 w-5" />
          {state.status === "loading" ? t.asking : t.ask}
        </button>
      </form>
      <div aria-live="polite">
        {state.status === "loading" && <Skeleton />}
        {state.status === "error" && <p className="text-sm text-amber-200">{t.error}</p>}
        {state.status === "done" && (
          <div ref={resultRef} tabIndex={-1} className="space-y-3 border-t border-white/10 pt-4 outline-none motion-safe:animate-fadeUp">
            <p className="text-[1.05em] font-semibold leading-snug text-white">{a.headline}</p>
            <ul className="space-y-2 text-sm text-slate-100" lang={a.source === "ai" ? lang : a.pointsLang}>
              {a.points.map((pt) => (
                <li key={pt} className="flex gap-2">
                  <Icon name="check" className="mt-0.5 h-4 w-4 text-lime-300" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <p className="rounded-xl bg-amber-300/10 p-3 text-sm text-amber-50">
              <strong className="text-amber-200">{t.watchOut} · </strong>
              {a.watchOut}
            </p>
            <p className="rounded-xl bg-blue-400/10 p-3 text-sm text-blue-50">
              <strong className="text-blue-200">{t.sizeTip} · </strong>
              {a.sizeTip}
            </p>
            {a.answer && (
              <p className="rounded-xl bg-lime-300/10 p-3 text-sm text-lime-50">
                <strong className="text-lime-200">{t.answer} · </strong>
                {a.answer}
              </p>
            )}
            <p className="text-xs text-slate-400">{a.source === "ai" ? t.byAi : t.byRules}</p>
          </div>
        )}
      </div>
    </aside>
  );
}
