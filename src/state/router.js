// URLs: /<era> is the avenue in that era, /<era>/<room> a room, /<era>/<room>/<item> a page inside a room
// (a Sport Lab product). "/" and legacy room URLs redirect to the present.
import { DEFAULT_ERA, isEra } from "../data/eras";
import { PLACES } from "../data/places";

export const eraPath = (era) => `/${era}`;
export const roomPath = (era, place, item = null) => `/${era}${place.path}${item ? `/${item}` : ""}`;

/** { era, room, item } for a pathname; `canonical` is the URL to show when it differs (redirects). */
export function parsePath(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const m = /^\/(\d{4})(\/[\w-]+)?(?:\/([\w-]+))?$/.exec(clean);
  if (m && isEra(Number(m[1]))) {
    const era = Number(m[1]);
    const place = m[2] ? PLACES.find((p) => p.path === m[2]) : null;
    if (m[2] && !place) return { era, room: null, item: null, canonical: eraPath(era) };
    const item = m[3] ? place.items?.find((i) => i.id === m[3]) : null;
    if (m[3] && !item) return { era, room: place.id, item: null, canonical: roomPath(era, place) };
    return { era, room: place?.id ?? null, item: item?.id ?? null, canonical: null };
  }
  const legacy = PLACES.find((p) => p.path === clean); // e.g. /archives → /2026/archives
  if (legacy) return { era: DEFAULT_ERA, room: legacy.id, item: null, canonical: roomPath(DEFAULT_ERA, legacy) };
  return { era: DEFAULT_ERA, room: null, item: null, canonical: eraPath(DEFAULT_ERA) };
}

/** True for clicks the browser should handle itself (new tab, new window, download…). */
export const isModifiedClick = (e) => e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
