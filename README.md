# MUSÉE 2046 — Les réussites de l'Humanité

Nuit de l'Info 2026 · national subject: *le musée des réussites de l'Humanité (2006 → 2046)*.
A rainy cyberpunk avenue, "Tunis 2046": museum buildings line both sides of the street and the Museum Tower closes it,
with a hologram roundabout in front. Flying yellow **taxis** and white **louages** (red stripe, "لواج") hover along the
avenue on thrusters instead of wheels. Medina-style houses (white plaster, blue Sidi Bou Said arched doors, mashrabiya,
neon string lights) and modern towers fill the street walls. The explorer wears a jebba, a red chéchia and balgha slippers.

| Building | URL | Area | Challenge |
|---|---|---|---|
| MUSÉE 2046 (tower) | `/musee` | Permanent collection: real achievements 2006 → 2026 | — |
| CHRONO CASINO | `/chrono-casino` | Time-rocket crash game (Crash Lab module) | CGI |
| SPORT LAB 2046 | `/sport-lab` | Museum shop, chameleon product pages | Decathlon |
| ARCHIVES DU FUTUR | `/archives` | "Memories of the future" 2026 → 2046 (fiction, labelled), visibly fading | — |
| HOLO-THÉÂTRE | `/holo-theatre` | Guided tours by theme (space, health, climate, digital), step by step | — |
| ARCADE // BREACH | `/arcade` | "Firewall Breach" Breakout: memory bricks unlock the Archives; final level demolishes the page itself | Capgemini (Casse-site) |

Every place is a real link (`<a href>`): the plaza is `/`, each room has its own URL, rooms link to each other
("Autres salles"), and browser Back / Forward, deep links, bookmarks and "open in new tab" all work.
A normal click plays the in-world transition (camera dive + memory-sync loader) before the URL changes.

Atmosphere: neon rain, wet reflective road with lane markings and crosswalks, neon curbs, street lamps, holographic billboards
(incl. "TUNIS 2046 · تونس"), flying taxis and louages, hologram,
bloom + chromatic aberration, glitch when diving into a building, HUD (2046 clock, fading "memory integrity").

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview
```

Optional: `VITE_CASINO_URL` = URL of the Crash Lab game (default `http://localhost:3000`).

## How it works

- `src/scene/` — React Three Fiber scene, all geometry procedural (no external models):
  `Plaza.jsx` (canvas, lights, fog, grid, post-processing, camera rig), `Building.jsx`, `Environment.jsx` (skyline, flying traffic, rocket, hologram),
  `Street.jsx` (road, sidewalks, markings, lamps), `Fillers.jsx` (medina houses, modern towers), `Traffic.jsx` (taxis, louages, rocket),
  `Atmosphere.jsx` (rain, billboards),
  `SignProjector.jsx` (projects sign anchors to screen each frame).
- `src/ui/` — DOM overlay: top bar, dock (keyboard navigation), info panel, memory-sync loader, HUD, neon signs, 2D map.
- `src/rooms/` — room pages: timelines (tower, archives), guided tours (theatre); CGI and Decathlon rooms are placeholders.
- `src/data/places.js` — the five places (position, size, colour, texts FR/EN, challenge); `src/data/exhibits.js` — exhibits and tours.
- Buildings face the plaza entrance; the camera glides to the open side in front of the door, then dives in on "Enter".

## Arcade — "Firewall Breach" (Capgemini Casse-site)

- **Levels 1–2 (canvas)**: firewall bricks (1 hit), corrupted bricks (2 hits, glitching), **memory bricks** labelled with a year.
  Breaking a memory brick unlocks that "memory of the future" in the Archives (stored in `localStorage`); locked ones show as corrupted there,
  with a link back to the Arcade. Clearing a level repairs the HUD's memory integrity. Power-ups: ×3 balls, wide paddle, slow motion.
- **Level 3 "CASSE LE SITE"**: the bricks are the real elements of the room page (`[data-demolish]`: title and text split into words, links).
  The ball demolishes the page; when everything is down — or when you quit — the page rebuilds itself. Jump straight to it from the intro (handy for the 5-minute pitch).
- Keyboard: ← → / A D (Q D on AZERTY) paddle, Space launch / resume, P pause, Escape pause then quit (never closes the room mid-game).
  "Mode assisté": slower ball, wider paddle. Score, lives and freed memories announced to screen readers.
- Code: `src/rooms/Breakout.jsx`, shared state in `src/memory.js`.

## Two ways to move

- **Explorer à pied (default)** — third-person: a neon avatar walks the plaza (WASD / ZQSD / arrows, Shift to run).
  Buildings and the hologram block the way; at a door, a prompt appears and **E / Entrée** goes in. Radar minimap top-right.
  On touch screens an on-screen pad appears. Code: `src/scene/Player.jsx` (controller, collisions, follow camera), `src/ui/Chrome.jsx` (Minimap, TouchPad).
- **Vue guidée** — no avatar: ← → / 1–5 select a place and the camera glides to it.

Both modes keep the dock links, so every place is always one Tab + Enter away.

## Keyboard & accessibility

| Key | Action |
|---|---|
| Tab / Shift+Tab | Move between links (first Tab shows "Aller aux lieux du musée" skip link) |
| WASD / ZQSD / arrows, Shift | Walk / run (explore mode) |
| E / Enter | Go through the door you stand at (explore mode) |
| ← → (↑ ↓, Home, End) | Guided view: previous / next place — focus moves to its link and the camera follows |
| 1 – 6 | Jump to a place |
| Enter | Go into the focused place |
| Escape | Leave a room (focus returns to that place's link) / deselect |
| ← → in a guided tour | Previous / next stop |
| ? | Keyboard shortcuts dialog |

- Rooms are modal dialogs: focus moves to the room title, Tab stays inside the room, Escape or "Retour à la place" goes back to `/`.
- Page title changes per room and a live region announces "Vous êtes dans : …".
- "Mode 2D / accessible": same places as plain cards; automatic when WebGL is unavailable; three.js is not even downloaded in 2D mode.
- `prefers-reduced-motion`: no camera transitions, rain, traffic, glitch, scanlines or flicker.
- "Effets : réduits" turns off bloom, reflections and most rain for weaker devices.
- FR / EN toggle; all choices are remembered.

## To do

1. CGI: plug the Crash Lab time rocket into the casino (multiplier = year, cash-out unlocks exhibits, AI croupier).
2. Decathlon: chameleon product page in the Sport Lab (provided JSON: socks vs Gravel bike).
3. More exhibits, ambient sound (optional), deploy online.
