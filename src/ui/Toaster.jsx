// Small notifications for tokens earned while exploring ("+40 jetons · Les Archives du Futur").
import { useEffect, useState } from "react";
import { useMuseum } from "../state/MuseumProvider";

export default function Toaster() {
  const { t } = useMuseum();
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    const on = (e) => {
      const id = Math.random();
      setToasts((list) => [...list, { id, ...e.detail }]);
      setTimeout(() => setToasts((list) => list.filter((x) => x.id !== id)), 3200);
    };
    window.addEventListener("museum:toast", on);
    return () => window.removeEventListener("museum:toast", on);
  }, []);
  return (
    <div className="pointer-events-none fixed left-1/2 top-20 z-[65] flex -translate-x-1/2 flex-col items-center gap-2" role="status" aria-live="polite">
      {toasts.map((x) => (
        <p key={x.id} className="animate-fadeUp rounded-full border-2 border-amber-neon bg-night/90 px-4 py-1.5 font-display text-sm tracking-widest text-amber-neon shadow-[0_0_18px_#ffb02077]">
          🪙 {t.earned(x.amount, x.label)}
        </p>
      ))}
    </div>
  );
}
