// On-screen controls for touch screens (explore mode): they send the same keys as a keyboard.
import { useState } from "react";
import { useMuseum } from "../state/MuseumProvider";

const send = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));

function PadButton({ code, label }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="h-14 w-14 rounded-xl border-2 border-cyan-neon/70 bg-night/70 text-2xl text-cyan-neon active:bg-cyan-neon/30"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        send("keydown", code);
      }}
      onPointerUp={() => send("keyup", code)}
      onPointerCancel={() => send("keyup", code)}
    >
      {label}
    </button>
  );
}

export default function TouchPad() {
  const { t, nearDoor } = useMuseum();
  const [coarse] = useState(() => matchMedia("(pointer: coarse)").matches);
  if (!coarse) return null;
  return (
    <div className="pointer-events-auto fixed bottom-28 left-4 z-30 grid touch-none select-none grid-cols-3 gap-1">
      <span />
      <PadButton code="KeyW" label="▲" />
      <span />
      <PadButton code="KeyA" label="◀" />
      <PadButton code="KeyS" label="▼" />
      <PadButton code="KeyD" label="▶" />
      {nearDoor && (
        <button type="button" className="col-span-3 mt-1 h-12 rounded-xl bg-cyan-neon font-display font-bold text-night" onClick={() => send("keydown", "KeyE")}>
          {t.enter} ▸
        </button>
      )}
    </div>
  );
}
