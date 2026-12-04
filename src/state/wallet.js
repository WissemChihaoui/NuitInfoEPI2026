// The visitor's token wallet (fake money). The server is the source of truth; this store mirrors the balance
// for the HUD and announces earnings ("+40 jetons") through a small toast event.
import { useSyncExternalStore } from "react";

let balance = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export const wallet = {
  subscribe: (l) => (listeners.add(l), () => listeners.delete(l)),
  get: () => balance,
  set(value) {
    if (typeof value === "number" && value !== balance) {
      balance = value;
      emit();
    }
  },
};
export const useWallet = () => useSyncExternalStore(wallet.subscribe, wallet.get);

/** Ask the server to credit a museum activity (room visited, tour finished, arcade level cleared). */
export async function earnTokens(kind, id, label) {
  try {
    const res = await fetch("/api/casino/earn", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, id }) });
    if (!res.ok) return;
    const r = await res.json();
    wallet.set(r.balance);
    if (r.amount) window.dispatchEvent(new CustomEvent("museum:toast", { detail: { amount: r.amount, label } }));
  } catch {
    // offline / static hosting without the API: exploring still works, tokens just aren't credited
  }
}

/** Initial balance for the HUD. */
export async function loadWallet() {
  try {
    const res = await fetch("/api/casino/me");
    if (res.ok) wallet.set((await res.json()).balance);
  } catch {
    /* no API available */
  }
}
