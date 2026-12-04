// One of the two bet slots: amount, auto-exit year, and a single action button whose meaning follows the round
// (board / cancel / exit / board for the next launch). Space = panel 1, Shift+Space = panel 2.
import { useEffect, useRef, useState } from "react";
import { displayYear, multiplierFor, yearTargets } from "../../data/timeRocket";
import { useMuseum } from "../../state/MuseumProvider";
import { floorX, useCasino, useMultiplier } from "./CasinoProvider";

const step = (v) => (v < 10 ? 1 : v < 100 ? 10 : 50);
const storedNumber = (k, d) => {
  const v = Number(localStorage.getItem(k));
  return Number.isFinite(v) && v > 0 ? v : d;
};

function SmallButton({ children, ...props }) {
  return (
    <button type="button" {...props} className="h-10 min-w-10 rounded-lg border border-white/15 bg-white/10 px-2 font-display text-sm font-bold text-white transition hover:bg-white/20 disabled:pointer-events-none disabled:opacity-40">
      {children}
    </button>
  );
}

function ActionButton({ tone, onClick, children, disabled }) {
  const tones = {
    board: "bg-lime-neon text-night shadow-[0_0_18px_#45f88277]",
    cancel: "bg-amber-neon text-night",
    exit: "bg-pink-neon text-white shadow-[0_0_18px_#ff2bd677] motion-safe:animate-pulse",
  };
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`flex h-full min-h-[76px] w-full flex-col items-center justify-center rounded-xl px-2 font-display font-black tracking-widest transition disabled:opacity-40 ${tones[tone]}`}>
      {children}
    </button>
  );
}

export default function BetPanel({ slot }) {
  const { t, era, state, me, actions } = useCasino();
  const { lang } = useMuseum();
  const m = useMultiplier();
  const targets = yearTargets(era);
  const [amount, setAmount] = useState(() => storedNumber(`casino.amount.${slot}`, 10));
  const [targetIdx, setTargetIdx] = useState(() => Math.min(targets.length, storedNumber(`casino.target.${slot}`, 0)));
  const autoYear = targetIdx ? targets[targetIdx - 1] : null; // 0 = manual
  const balance = me?.balance ?? 0;
  const s = me?.slots[slot] ?? { status: "none" };
  const phase = state?.phase;
  const locked = s.status === "placed" || s.status === "queued";
  const wrap = useRef(null);

  useEffect(() => localStorage.setItem(`casino.amount.${slot}`, amount), [slot, amount]);
  useEffect(() => localStorage.setItem(`casino.target.${slot}`, targetIdx), [slot, targetIdx]);

  const clamp = (v) => Math.max(1, Math.min(Math.max(1, balance), Math.floor(v) || 1));
  // round the multiplier up to the cent so the rocket really reaches the chosen year
  const board = () => actions.placeBet(slot, amount, autoYear ? Math.max(1.01, Math.ceil(multiplierFor(autoYear, era) * 100) / 100) : null);

  let button;
  if (s.status === "queued")
    button = (
      <ActionButton tone="cancel" onClick={() => actions.cancelBet(slot)}>
        <span className="text-lg">{t.cancel}</span>
        <span className="text-[10px] font-bold">{t.waitingNext}</span>
      </ActionButton>
    );
  else if (phase === "betting" && s.status === "placed")
    button = (
      <ActionButton tone="cancel" onClick={() => actions.cancelBet(slot)}>
        <span className="text-lg">{t.cancel}</span>
      </ActionButton>
    );
  else if (phase === "flying" && s.status === "placed")
    button = (
      <ActionButton tone="exit" onClick={() => actions.cashOut(slot)}>
        <span className="text-lg">
          {t.exit} · {displayYear(m, era)}
        </span>
        <span className="text-sm tabular-nums">
          {Math.floor(s.amount * floorX(m))} {t.tokens}
        </span>
      </ActionButton>
    );
  else
    button = (
      <ActionButton tone="board" onClick={board} disabled={!me || balance < 1}>
        <span className="text-lg">{t.board}</span>
        <span className="text-[10px] font-bold">{phase === "betting" ? `${amount} ${t.tokens}` : t.forNext}</span>
      </ActionButton>
    );

  // Space = panel 1, Shift+Space = panel 2 (not while a control has focus)
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== "Space" || e.repeat || e.shiftKey !== (slot === 1)) return;
      if (["INPUT", "BUTTON", "SELECT", "TEXTAREA", "A"].includes(document.activeElement?.tagName)) return;
      e.preventDefault();
      wrap.current?.querySelector("button:last-of-type")?.click();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [slot]);

  return (
    <div role="group" aria-label={`${t.betAmount} ${slot + 1}`} className="flex items-stretch gap-2 rounded-xl border-2 border-white/15 bg-night/80 p-2 md:p-3">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-1">
          <div className="flex gap-1">
            <SmallButton disabled={locked} onClick={() => setAmount(1)}>Min</SmallButton>
            <SmallButton disabled={locked} onClick={() => setAmount(clamp(amount - step(amount - 1)))} aria-label="−">−</SmallButton>
          </div>
          <label className="flex min-w-0 flex-col items-center">
            <span className="text-xs text-gray-300">{t.betAmount}</span>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              value={amount}
              disabled={locked}
              onChange={(e) => setAmount(clamp(Number(e.target.value)))}
              className="w-20 bg-transparent text-center font-display text-xl font-bold text-white focus:outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            />
          </label>
          <div className="flex gap-1">
            <SmallButton disabled={locked} onClick={() => setAmount(clamp(amount + step(amount)))} aria-label="+">+</SmallButton>
            <SmallButton disabled={locked} onClick={() => setAmount(clamp(balance))}>Max</SmallButton>
          </div>
        </div>
        <label className="flex flex-col gap-1 text-xs">
          <span className="flex justify-between">
            <span className="text-gray-400">{t.autoExit}</span>
            <span className="font-display font-bold text-white">{autoYear ?? t.off}</span>
          </span>
          <input
            type="range"
            min="0"
            max={targets.length}
            value={targetIdx}
            disabled={locked}
            aria-valuetext={autoYear ? String(autoYear) : t.off}
            onChange={(e) => setTargetIdx(Number(e.target.value))}
            className="w-full accent-lime-500 disabled:opacity-50"
          />
        </label>
        <p className="h-4 text-center text-xs font-semibold" role="status">
          {s.status === "cashed" && (
            <span className="text-lime-neon">
              {t.exited} {displayYear(s.cashedAt, era)} · +{s.payout - s.amount}
            </span>
          )}
          {s.status === "lost" && (
            <span className="text-red-400">
              {t.lostBet} −{s.amount}
            </span>
          )}
        </p>
      </div>
      <div ref={wrap} className="w-[38%]" lang={lang}>
        {button}
      </div>
    </div>
  );
}
