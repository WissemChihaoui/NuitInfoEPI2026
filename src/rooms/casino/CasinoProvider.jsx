// Live state of the Chrono Casino: one Server-Sent Events stream (/api/casino/stream) for the shared rounds,
// the visitor's two bet slots and balance; actions go through small POST calls. Cashing out unlocks a memory.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { displayYear, memoryForYear } from "../../data/timeRocket";
import { memoryStore } from "../../state/memory";
import { useMuseum } from "../../state/MuseumProvider";
import { wallet } from "../../state/wallet";
import { GROWTH } from "./fair";
import { CASINO_STRINGS } from "./strings";

const Ctx = createContext(null);
export const useCasino = () => useContext(Ctx);

async function call(path, body) {
  const res = await fetch(`/api/casino${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || data.error || res.statusText);
  return data;
}

export function CasinoProvider({ children }) {
  const { lang, era } = useMuseum();
  const t = CASINO_STRINGS[lang];
  const [connected, setConnected] = useState(null); // null = connecting, false = offline
  const [state, setState] = useState(null); // { round, phase, phaseEndsAt, flightStart, crash, seed }
  const [bets, setBets] = useState([]);
  const [ribbon, setRibbon] = useState([]);
  const [me, setMe] = useState(null);
  const [online, setOnline] = useState(0);
  const [commitment, setCommitment] = useState("");
  const [coach, setCoach] = useState({ message: "", source: null, loading: false, profile: null });
  const [memory, setMemory] = useState(null); // last memory unlocked here
  const [announce, setAnnounce] = useState("");
  const [error, setError] = useState("");
  const offset = useRef(0);
  const meRef = useRef(null);
  const ctx = useRef({ lang, era });
  ctx.current = { lang, era };
  const playedRound = useRef(null);
  const pendingMemory = useRef(null);

  const askCoach = useCallback(async () => {
    setCoach((c) => ({ ...c, loading: true }));
    try {
      const r = await call("/coach", { lang: ctx.current.lang, era: ctx.current.era, memoryId: pendingMemory.current });
      setCoach({ message: r.message, source: r.source, loading: false, profile: r.profile });
    } catch {
      setCoach((c) => ({ ...c, loading: false }));
    }
    pendingMemory.current = null;
  }, []);

  const applyMe = useCallback(
    (next) => {
      const prev = meRef.current;
      next.slots.forEach((s, i) => {
        if (!prev || s.status !== "cashed" || prev.slots[i]?.status === "cashed") return; // only fresh cash-outs
        const year = displayYear(s.cashedAt, ctx.current.era);
        setAnnounce(CASINO_STRINGS[ctx.current.lang].announceExit(year, s.payout));
        // cashing out = travelling to that year: unlock the farthest memory reachable
        const m = memoryForYear(year, ctx.current.era, (id) => memoryStore.get().unlocked.has(id));
        if (m && memoryStore.unlock(m.id)) {
          setMemory(m);
          pendingMemory.current = m.id;
        }
      });
      meRef.current = next;
      setMe(next);
      wallet.set(next.balance);
    },
    [],
  );

  // live stream
  useEffect(() => {
    let es;
    let retry;
    const sync = (serverNow) => serverNow && (offset.current = serverNow - Date.now());
    const connect = () => {
      es = new EventSource("/api/casino/stream");
      es.addEventListener("hello", (e) => {
        const d = JSON.parse(e.data);
        sync(d.state.serverNow);
        setState(d.state);
        setBets(d.bets);
        setRibbon(d.ribbon);
        setCommitment(d.commitment);
        applyMe(d.me);
        setConnected(true);
      });
      es.addEventListener("state", (e) => {
        const d = JSON.parse(e.data);
        sync(d.serverNow);
        setState(d);
        const tt = CASINO_STRINGS[ctx.current.lang];
        if (d.phase === "flying") setAnnounce(tt.announceLaunch);
        if (d.phase === "crashed") {
          setAnnounce(tt.announceCrash(displayYear(d.crash, ctx.current.era)));
          setRibbon((r) => [...r.slice(-39), { id: d.round, crash: d.crash, seed: d.seed }]);
          if (playedRound.current === d.round) askCoach();
        }
      });
      es.addEventListener("bets", (e) => setBets(JSON.parse(e.data).bets));
      es.addEventListener("me", (e) => applyMe(JSON.parse(e.data)));
      es.addEventListener("online", (e) => setOnline(JSON.parse(e.data).count));
      es.addEventListener("commitment", (e) => setCommitment(JSON.parse(e.data).commitment));
      es.onerror = () => {
        setConnected(false);
        es.close();
        retry = setTimeout(connect, 2000);
      };
    };
    connect();
    return () => {
      clearTimeout(retry);
      es?.close();
    };
  }, [applyMe, askCoach]);

  // remember the round we play in, so the croupier debriefs it when it crashes
  useEffect(() => {
    if (state && me?.slots.some((s) => ["placed", "cashed"].includes(s.status))) playedRound.current = state.round;
  }, [me, state]);

  const run = useCallback(
    async (fn) => {
      try {
        setError("");
        const m = await fn();
        if (m?.slots) applyMe(m);
        return m;
      } catch (e) {
        setError(e.message);
        return null;
      }
    },
    [applyMe],
  );

  const actions = useMemo(
    () => ({
      placeBet: (slot, amount, auto) => run(() => call("/bet", { slot, amount, auto: auto || null })),
      cancelBet: (slot) => run(() => call("/bet/cancel", { slot })),
      cashOut: (slot) => run(() => call("/cashout", { slot })),
      refill: () => run(() => call("/refill", {})),
    }),
    [run],
  );

  const now = useCallback(() => Date.now() + offset.current, []);
  const value = { t, era, connected, state, bets, ribbon, me, online, commitment, coach, memory, announce, error, setError, now, actions };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Live (unrounded) multiplier, recomputed every animation frame during the flight. */
export function useMultiplier() {
  const { state, now } = useCasino();
  const [m, setM] = useState(1);
  useEffect(() => {
    if (!state) return;
    if (state.phase === "crashed") return setM(state.crash);
    if (state.phase !== "flying") return setM(1);
    let raf;
    const loop = () => {
      setM(Math.exp((GROWTH * Math.max(0, now() - state.flightStart)) / 1000));
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [state, now]);
  return m;
}

/** Seconds left before the launch. */
export function useCountdown() {
  const { state, now } = useCasino();
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (state?.phase !== "betting") return setLeft(0);
    const id = setInterval(() => setLeft(Math.max(0, (state.phaseEndsAt - now()) / 1000)), 100);
    return () => clearInterval(id);
  }, [state, now]);
  return left;
}

export const floorX = (m) => Math.floor(m * 100) / 100;
