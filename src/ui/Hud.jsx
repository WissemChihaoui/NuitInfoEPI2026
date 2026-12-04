// HUD frame: corner brackets, scanlines (2046 only), the clock of the current era and the memory-integrity meter.
import { useEffect, useState } from "react";
import { memoryStore, useMemory } from "../state/memory";
import { useMuseum } from "../state/MuseumProvider";
import { loadWallet, useWallet } from "../state/wallet";

export default function Hud() {
  const { t, lang, reduced, era, theme } = useMuseum();
  const [now, setNow] = useState(() => new Date());
  const { integrity } = useMemory();
  const tokens = useWallet();
  useEffect(() => void loadWallet(), []);
  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
      memoryStore.decay(Math.random() * 0.12); // memories of the future fade slowly; the Arcade repairs them
    }, 1000);
    return () => clearInterval(id);
  }, []);
  const date = new Date(now);
  date.setFullYear(era);
  const stamp = date.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const color = integrity > 85 ? "#45f882" : integrity > 70 ? "#ffb020" : "#ff2bd6";
  return (
    <>
      <div className="hud-corners pointer-events-none fixed inset-3 z-20" style={{ "--hud": theme.accent }} aria-hidden="true" />
      {theme.city.neon === 1 && !reduced && <div className="scanlines pointer-events-none fixed inset-0 z-[21]" aria-hidden="true" />}
      <div className="pointer-events-none fixed bottom-24 right-4 z-20 text-right font-display text-[10px] tracking-widest md:bottom-20 md:text-xs">
        <p style={{ color: theme.accent }}>{stamp}</p>
        {tokens != null && (
          <p className="mt-1 text-white/70">
            {t.tokens} <span className="text-amber-neon" style={{ textShadow: "0 0 8px #ffb020" }}>{tokens}</span>
          </p>
        )}
        <p className="mt-1 text-white/70">
          {t.integrity} <span style={{ color, textShadow: `0 0 8px ${color}` }}>{integrity.toFixed(1)} %</span>
        </p>
        <div className="ml-auto mt-1 h-1 w-32 bg-white/10">
          <div className="h-full" style={{ width: `${integrity}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
        </div>
      </div>
    </>
  );
}
