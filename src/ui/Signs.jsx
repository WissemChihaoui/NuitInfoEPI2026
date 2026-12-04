// Neon signs above the buildings (DOM layer positioned by scene/SignProjector).
import { PLACES } from "../data/places";
import { signEls } from "../scene/signRegistry";
import { useMuseum } from "../state";

export default function Signs() {
  const { lang, focused, hovered } = useMuseum();
  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      {PLACES.map((p) => {
        const active = focused === p.id || hovered === p.id;
        const dimmed = focused && !active;
        return (
          <div key={p.id} ref={(el) => (signEls[p.id] = el)} className="absolute left-0 top-0 will-change-transform" style={{ visibility: "hidden" }}>
            <div
              className="font-display font-black whitespace-nowrap select-none px-3 py-1 rounded border-2 text-[22px] tracking-widest transition duration-200"
              style={{
                color: "#fff",
                borderColor: p.color,
                background: "rgba(5,6,15,.55)",
                textShadow: `0 0 6px ${p.color}, 0 0 14px ${p.color}, 0 0 28px ${p.color}`,
                boxShadow: `0 0 12px ${p.color}, inset 0 0 12px ${p.color}`,
                transform: `scale(${active ? 1.15 : 1})`,
                opacity: dimmed ? 0.3 : 1,
              }}
            >
              {p.sign[lang]}
            </div>
          </div>
        );
      })}
    </div>
  );
}
