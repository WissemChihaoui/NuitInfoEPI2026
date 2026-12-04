# MUSÉE 2046 — Les réussites de l'Humanité

Nuit de l'Info 2026 · national subject: *le musée des réussites de l'Humanité (2006 → 2046)*.

**Live: https://epi.wisecode.tn** · code under the [MIT licence](LICENSE).

| Challenge | Where to look | Link |
|---|---|---|
| National subject — museum 2006 → 2046 | the whole 3D avenue, three eras, time doors | https://epi.wisecode.tn |
| **CGI** — All in sur l'expérience utilisateur | Chrono Casino: time-rocket game, provably fair RNG, real odds (RTP 97 %), AI croupier, tokens earned in the museum unlock exhibits | https://epi.wisecode.tn/2026/chrono-casino |
| **Decathlon** — Description Produit Caméléon | Sport Lab: one product page that changes shape (socks vs gravel bike), smart size guide, reading modes, AI advisor | https://epi.wisecode.tn/2026/sport-lab |
| Litha — Coffee Loading | our npm package [`litha-loader`](https://www.npmjs.com/package/litha-loader), used while the museum loads | [repo](https://github.com/menyargouhiz/coffee-loader) |

Run it: `npm install && npm run build && npm start` (Node 22), then open http://localhost:3046. Details below.

**One avenue, three eras.** The same street in Tunis exists in **2006**, **2026** (the present, default) and **2046**.
Everything is in the same place, but the city looks like its time and evolves from one era to the next.
The **Tower of Achievements is the time machine**: its main door leads 20 years later, its back door 20 years earlier.

| | 2006 · Les débuts | 2026 · Le présent | 2046 · Le futur |
|---|---|---|---|
| Weather | dry night, moon | light drizzle | neon rain |
| Street | matte asphalt, red & white painted curbs, sodium lamps | glossy road, LED curbs, white LED lamps | wet reflective road, neon curbs |
| Buildings | fewer floors, warm windows, fabric awnings, painted signs, satellite dishes; museum tower under construction (crane) | taller, LED strips, metal awnings, LED signs, solar panels | tallest, neon everywhere, holographic signs, rooftop tech |
| Roundabout | fountain + palm trees | LED fountain + palm trees | hologram |
| Traffic | taxis, louages, cars **on wheels** | taxis, louages, electric cars **on wheels** | Cybertruck- and Taycan-style cars **flying** on thrusters |
| Billboards | paper posters (Publinet, ADSL…) | LED screens (Nuit de l'Info 20e édition…) | holograms (Mars 2041…) |
| Explorer | jebba + chéchia | + earbuds, smartwatch | + neon trim, cyber visor |
| Collections (tower) | achievements ≤ 2006 | ≤ 2026 | all real achievements |

On the ground, vehicles drive a loop (right lane → around the roundabout → back), keep their distance and **stop for the explorer**.

| Building | URL (per era) | Area | Challenge |
|---|---|---|---|
| MUSÉE 2046 (tower) | `/<era>/musee` | Collections up to the era + time doors | — |
| CHRONO CASINO | `/<era>/chrono-casino` | Time rocket: cash out at a year to unlock a memory of the future | CGI |
| SPORT LAB 2046 | `/<era>/sport-lab`, `/<era>/sport-lab/<product>` | Museum shop: chameleon product pages (socks, gravel bike) | Decathlon |
| ARCHIVES DU FUTUR | `/<era>/archives` | "Memories of the future" (fiction, labelled), unlocked in the Arcade | — |
| HOLO-THÉÂTRE | `/<era>/holo-theatre` | Guided tours by theme | — |
| ARCADE // BREACH | `/<era>/arcade` | "Firewall Breach" Breakout; final level demolishes the page | Capgemini (Casse-site) |

URLs: `/2006`, `/2026`, `/2046` are the avenue of each era; `/` and old room URLs (e.g. `/archives`) redirect to 2026.
Every place and every era is a real link (back / forward, deep links, new tab all work).

## Run

```bash
npm install
npm test                 # 16 tests: provable fairness, RTP, payouts, time-rocket years, museum rewards

# development (two terminals)
npm run server           # museum API on http://localhost:3046 (Chrono Casino, tokens, AI croupier)
npm run dev              # Vite on http://localhost:5173 (proxies /api to 3046)

# production (one process)
npm run build && npm start   # http://localhost:3046 serves the museum + the API
```

Optional: copy `.env.example` to `.env` and set `ANTHROPIC_API_KEY` to let Claude play the Croupier
(otherwise rule-based messages). The 3D museum works without the server; only the casino and tokens need it.

## Chrono Casino — CGI challenge "All in sur l'expérience utilisateur"

A shared, live **time rocket** (a crash game) inside the museum, played with fake tokens only.

- **Mechanic**: the rocket launches from the visitor's era; the multiplier is read as a **year**
  (`year = era + 20 × log10(multiplier)`: 2× ≈ +6 years, 10× = +20 years). Get out before the crash.
- **Real value**: cashing out at a year **unlocks a memory of the future** in the Archives; the odds panel shows the real
  chance of reaching each year, live during the flight, with **RTP 97 % / house edge 3 %** — every strategy loses 3 % on average.
- **Integration**: tokens are earned by **exploring the museum** (first visit of a room +40, finished guided tour +120,
  Arcade level +80 — validated server-side, once each); unlocked memories feed the Archives; the Croupier talks in years.
- **AI**: the Croupier (Claude when configured, rules otherwise) debriefs each round with the real numbers, spots risky
  patterns (chasing losses…), narrates the memory just unlocked, and never encourages playing more.
- **RNG**: provably fair hash chain (commitment published before any round, seed revealed after each crash,
  "Vérifier le dernier départ" re-checks it in the browser). Bets, crash points and payouts are decided by the server.
- **Accessibility**: keyboard play (Space / Shift+Space for the two slots), screen-reader announcements, reduced motion.
- Code: `server/` (engine, fair, sessions + rewards, coach) · `src/rooms/casino/` · `src/data/timeRocket.js` (shared rules).

## Sport Lab — Decathlon challenge "Description Produit Caméléon"

One page engine, two very different products from Decathlon's data (`src/data/decathlon.json`, reduced from the provided JSON):
`/<era>/sport-lab/chaussettes` (3 € pack of socks) and `/<era>/sport-lab/gravel` (1 149,99 € gravel bike).

- **Level 1, variable geometry**: `layoutFor(product, level, era)` in `src/data/sportlab.js` picks the blocks and their order.
  For the socks: price per pair, shoe size, comfort and care, with no spec sheet for beginners. For the bike: size first,
  then specs, limits (110 kg), warranty and accessories. Experts get the spec sheet first and open. The key facts next to the price change too.
- **Level 2, UX**:
  - Smart size guide: height to frame size from the bike's own ranges, using the data's rule "between two sizes, take the smaller".
    It also checks rider + luggage weight against the 110 kg limit and shows a to-scale view. For the socks, shoe size to pack.
  - Accessories ranked by goal; each one comes from the product's own text (pedals, fork mounts, frame stickers, tubeless kit).
  - Second life: warranty, repair, spare-parts link and climate impact.
- **Level 3, accessibility**:
  - Simplified reading (plain-language summary plus the size guide), A−/A+ text size, dyslexia spacing, high contrast, and read aloud (speech synthesis).
  - Native radio groups (arrow keys), `<details>` blocks, tables with captions, `lang="fr"` on product text in English mode, and live regions for results.
- **Level 4, AI**: the advisor (`POST /api/sportlab/advise`, `server/sportlab.js`) rewrites the page for the visitor's level and goal and answers a question.
  It uses Claude with a JSON schema and is given only the product's facts; answers are cached. Without a key, rules build the same card from the data.
- **Museum theme**:
  - In 2006 the page opens as the old "catalogue page" (all of the maker's text, the same for everyone), with a before/after toggle.
  - In 2026 it is the chameleon page.
  - In 2046 second life comes first (labelled fiction).
- Limit: the provided data has no review texts (only the average and count), so there is no review sorting.

## Litha Coffee Loading — package [`litha-loader`](https://www.npmjs.com/package/litha-loader)

The loader is our own npm package ([repo](https://github.com/menyargouhiz/coffee-loader)): a Litha Espresso machine fills a glass in a modal.
The museum uses it through `src/ui/LithaLoader.jsx` as the Suspense fallback while a big bundle downloads:
the 3D city (espresso), the Chrono Casino (long coffee), the Sport Lab (cappuccino). Cached loads show nothing,
because the loader waits 200 ms before showing; once shown, it stays at least 800 ms and serves the coffee before closing.

## Deploy — https://epi.wisecode.tn

Live since 4 Dec 2026. HTTPS by Let's Encrypt (Certbot, renews automatically).

Hosted on the rezervy VPS (`rezervy-vps` in `~/.ssh/config`) as the Docker container `epi-musee`, bound to `127.0.0.1:3046`,
behind nginx (`deploy/epi.wisecode.tn.conf`, live casino stream unbuffered).

```bash
deploy/deploy.sh          # tests, build here, upload, rebuild and restart the container, health check
```

- The image (`Dockerfile`) only installs the server's two packages; the site is built before upload.
  Everything else is a dev dependency, bundled into `dist/` by Vite.
- Server settings live on the VPS in `~/apps/epi-musee/.env` (e.g. `ANTHROPIC_API_KEY`); they are never uploaded.
- Behind the proxy, `TRUST_PROXY=1` gives the visitor's real address and HTTPS state (secure session cookie).
- `/healthz` answers `ok`; `docker logs epi-musee` shows the server log.
- Sessions and casino balances are in memory: a redeploy resets them.

## Code map

```
src/
  data/        eras.js (every visual difference between eras, as data) · places.js (layout, doors) · exhibits.js · timeRocket.js · sportlab.js + decathlon.json
server/        index.js (serves dist/ + /api/casino + /api/sportlab) · ai.js (Claude client) · engine.js · fair.js (hash chain, RTP) · sessions.js (tokens, rewards) · coach.js (Croupier) · sportlab.js (advisor)
  state/       MuseumProvider.jsx (prefs, route, focus, transitions, PlaceLink / EraLink) · router.js · i18n.js · memory.js
  scene/       World.jsx (canvas; the era layer is keyed by year) · GuidedCamera.jsx · Effects.jsx
    world/     Street · Building · Fillers · Roundabout · Sky · Skyline · Billboards · parts (tiers, rooftops, doors) · textures
    vehicles/  models.jsx (taxi, louage, car, EV, Cybertruck, Taycan — wheels or thrusters) · paths.js (ground loop, flying lanes) · Traffic.jsx
    player/    Player.jsx (controls, doors, follow camera) · Avatar.jsx · collision.js · playerState.js
    signs/     SignProjector.jsx (3D → screen positions for the DOM signs)
  ui/          TopBar (time selector) · Dock · InfoPanel · Hud · Minimap · HelpDialog · Transitions (sync loader, time warp) · Signs · Map2D · TouchPad · A11y
  rooms/       Rooms.jsx · Breakout.jsx · casino/ (CasinoProvider, RocketScene, BetPanel, Panels, ChronoCasino) · sportlab/ (SportLab, ProductPage, Personalise, Blocks, SizeGuide, Advisor, Icon)
```

Rule of thumb: components never test the year. To change how an era looks, edit `src/data/eras.js`.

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

1. Turn on Claude (croupier + Sport Lab advisor) with an API key and test it.
