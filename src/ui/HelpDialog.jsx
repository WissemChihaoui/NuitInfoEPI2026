// Keyboard shortcuts dialog (opened with "?" or the top-bar button). Focus stays inside; Escape closes it.
import { useEffect, useRef } from "react";
import { useMuseum } from "../state/MuseumProvider";

export default function HelpDialog() {
  const { t, help, setHelp } = useMuseum();
  const closeRef = useRef(null);
  useEffect(() => {
    if (!help) return;
    const opener = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape" || e.key === "?" || (e.key === "/" && e.shiftKey)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setHelp(false);
      } else if (e.key === "Tab") {
        e.preventDefault(); // single control: keep focus inside
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      opener?.focus?.();
    };
  }, [help, setHelp]);
  if (!help) return null;
  return (
    <div className="fixed inset-0 z-[70] grid place-content-center bg-night/80 p-4 backdrop-blur-sm" onClick={() => setHelp(false)}>
      <div role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={(e) => e.stopPropagation()} className="w-[min(92vw,560px)] rounded-xl border-2 border-cyan-neon bg-night p-5 font-body text-white shadow-[0_0_30px_#00f0ff55]">
        <h2 id="help-title" className="font-display font-bold tracking-widest text-cyan-neon">
          ⌨ {t.shortcuts}
        </h2>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {t.keys.map(([k, v]) => (
            <div key={k} className="contents">
              <dt>
                <kbd className="rounded border border-white/30 bg-white/10 px-2 py-0.5 font-display text-xs">{k}</kbd>
              </dt>
              <dd className="text-gray-200">{v}</dd>
            </div>
          ))}
        </dl>
        <button ref={closeRef} type="button" onClick={() => setHelp(false)} className="neon-btn mt-5">
          {t.close}
        </button>
      </div>
    </div>
  );
}
