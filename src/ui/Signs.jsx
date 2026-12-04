// Building signs (DOM layer positioned by scene/signs/SignProjector): painted (2006), LED (2026), neon (2046).
import { PLACES } from "../data/places";
import { signEls } from "../scene/signs/signRegistry";
import { useMuseum } from "../state/MuseumProvider";

const STYLE = {
  painted: (c) => ({ color: "#1d1d1d", background: "#efe6d0", borderColor: c, textShadow: "none", boxShadow: "0 2px 0 rgba(0,0,0,.4)" }),
  led: (c) => ({ color: "#fff", background: "rgba(5,6,15,.8)", borderColor: c, textShadow: `0 0 6px ${c}`, boxShadow: `0 0 8px ${c}88` }),
  neon: (c) => ({ color: "#fff", background: "rgba(5,6,15,.55)", borderColor: c, textShadow: `0 0 6px ${c}, 0 0 14px ${c}, 0 0 28px ${c}`, boxShadow: `0 0 12px ${c}, inset 0 0 12px ${c}` }),
};

export default function Signs() {
  const { lang, focused, hovered, theme } = useMuseum();
  const look = STYLE[theme.city.sign];
  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
      {PLACES.map((p) => {
        const active = focused === p.id || hovered === p.id;
        return (
          <div key={p.id} ref={(el) => (signEls[p.id] = el)} className="absolute left-0 top-0 will-change-transform" style={{ visibility: "hidden" }}>
            <div
              className="select-none whitespace-nowrap rounded border-2 px-3 py-1 font-display text-[22px] font-black tracking-widest transition duration-200"
              style={{ ...look(p.color), transform: `scale(${active ? 1.15 : 1})`, opacity: focused && !active ? 0.3 : 1 }}
            >
              {p.sign[lang]}
            </div>
          </div>
        );
      })}
    </div>
  );
}
