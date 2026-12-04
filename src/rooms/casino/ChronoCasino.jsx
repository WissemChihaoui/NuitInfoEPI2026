// Chrono Casino room (CGI challenge): the shared time-rocket rounds, two bet slots, real odds, provable fairness
// and the Croupier. Loaded lazily when the room opens.
import { useEffect } from "react";
import { CasinoProvider, useCasino } from "./CasinoProvider";
import BetPanel from "./BetPanel";
import RocketScene from "./RocketScene";
import { CroupierCard, FairnessCard, LiveBets, MemoryBanner, OddsCard, Ribbon } from "./Panels";

function Casino() {
  const { t, connected, me, announce, error, setError } = useCasino();

  useEffect(() => {
    if (!error) return;
    const id = setTimeout(() => setError(""), 3500);
    return () => clearTimeout(id);
  }, [error, setError]);

  if (connected === false && !me) return <p className="rounded-lg border border-amber-neon/50 bg-amber-neon/10 p-3 text-amber-100">{t.offline}</p>;

  return (
    <div className="space-y-3">
      <p className="sr-only" aria-live="assertive">
        {announce}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Ribbon />
        <p className="font-display text-sm tracking-widest text-amber-neon">
          🪙 {me?.balance ?? "—"} {t.tokens}
        </p>
      </div>
      <div className="grid gap-3 lg:grid-cols-[1fr_300px]">
        <div className="space-y-3">
          <RocketScene />
          <MemoryBanner />
          <div className="grid gap-2 xl:grid-cols-2">
            <BetPanel slot={0} />
            <BetPanel slot={1} />
          </div>
          <p className="text-center text-xs text-gray-400">{t.keys}</p>
        </div>
        <div className="space-y-3">
          <CroupierCard />
          <OddsCard />
          <LiveBets />
          <FairnessCard />
        </div>
      </div>
      {error && (
        <p role="alert" className="fixed left-1/2 top-4 z-[80] -translate-x-1/2 rounded-lg bg-red-600 px-4 py-2 font-semibold shadow-xl">
          {t.error} : {error}
        </p>
      )}
    </div>
  );
}

export default function ChronoCasino() {
  return (
    <CasinoProvider>
      <Casino />
    </CasinoProvider>
  );
}
