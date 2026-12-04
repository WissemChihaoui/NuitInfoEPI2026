// One server for the whole museum: serves the built front-end (dist/), the Chrono Casino API (/api/casino/*)
// and the Sport Lab advisor (/api/sportlab/*).
// Dev: `npm run server` (port 3046) + `npm run dev` (Vite on 5173 proxies /api here).
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GameError, SLOTS, createEngine } from "./engine.js";
import { earn, getSession, pruneSessions } from "./sessions.js";
import { GROWTH, HOUSE_EDGE, MAX_CRASH, SALT } from "./fair.js";
import { coach } from "./coach.js";
import { aiEnabled } from "./ai.js";
import { advise, parseAdviceRequest } from "./sportlab.js";
import { ERA_YEARS } from "../src/data/eras.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, "..", "dist");
const PORT = Number(process.env.PORT) || 3046;

// ---------- live clients (Server-Sent Events) ----------
const clients = new Set(); // { res, sid }
const send = (res, type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`);
const onlineCount = () => new Set([...clients].map((c) => c.sid)).size;
const emit = ({ type, to, data }) => {
  for (const c of clients) if (!to || c.sid === to) send(c.res, type, data);
};

const engine = createEngine({ emit });
engine.start();
setInterval(() => pruneSessions(engine.hasActiveBet), 10 * 60 * 1000).unref();

const app = express();
app.disable("x-powered-by");
// Behind a host's proxy (Render, Caddy, nginx…) set TRUST_PROXY=1: req.ip is then the visitor's address
// (not the proxy's) and req.secure reflects HTTPS. Left off locally, so clients cannot fake their address.
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
app.use(express.json({ limit: "10kb" }));

/** Liveness check for the host (no session, no cookie). */
app.get("/healthz", (req, res) => res.type("text").send("ok"));

// ---------- casino API ----------
const api = express.Router();

// Anonymous session via an HttpOnly cookie (fake tokens only — no account, no personal data).
api.use((req, res, next) => {
  const sid = /(?:^|;\s*)sid=([\w-]+)/.exec(req.headers.cookie ?? "")?.[1];
  req.player = getSession(sid);
  if (req.player.id !== sid)
    res.setHeader("Set-Cookie", `sid=${req.player.id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=21600${req.secure ? "; Secure" : ""}`);
  next();
});

const config = { houseEdge: HOUSE_EDGE, maxCrash: MAX_CRASH, growth: GROWTH, salt: SALT, slots: SLOTS, aiEnabled };

api.get("/stream", (req, res) => {
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive", "X-Accel-Buffering": "no" });
  const client = { res, sid: req.player.id };
  clients.add(client);
  send(res, "hello", { ...engine.snapshot(req.player), config });
  emit({ type: "online", data: { count: onlineCount() } });
  const ping = setInterval(() => res.write(`: ping ${Date.now()}\n\n`), 15000);
  req.on("close", () => {
    clearInterval(ping);
    clients.delete(client);
    emit({ type: "online", data: { count: onlineCount() } });
  });
});

api.get("/me", (req, res) => res.json(engine.meView(req.player)));
api.get("/history", (req, res) => res.json(req.player.history.slice(-30).reverse()));
api.post("/bet", (req, res) => res.json(engine.placeBet(req.player, req.body ?? {})));
api.post("/bet/cancel", (req, res) => res.json(engine.cancelBet(req.player, req.body ?? {})));
api.post("/cashout", (req, res) => res.json(engine.cashOut(req.player, req.body ?? {})));
api.post("/refill", (req, res) => res.json(engine.refill(req.player)));

/** Tokens earned by exploring the museum (validated server-side, once per activity). */
api.post("/earn", (req, res) => {
  const r = earn(req.player, String(req.body?.kind ?? ""), String(req.body?.id ?? ""));
  if (r.amount) emit({ type: "me", to: req.player.id, data: engine.meView(req.player) });
  res.json(r);
});

const coachBusy = new Set();
api.post("/coach", async (req, res) => {
  const id = req.player.id;
  if (coachBusy.has(id)) throw new GameError(429, "busy", "The croupier is still talking.");
  const era = Number(req.body?.era);
  coachBusy.add(id);
  try {
    res.json(
      await coach(req.player, {
        lang: req.body?.lang === "en" ? "en" : "fr",
        era: ERA_YEARS.includes(era) ? era : 2026,
        memoryId: typeof req.body?.memoryId === "string" ? req.body.memoryId.slice(0, 40) : null,
      }),
    );
  } finally {
    coachBusy.delete(id);
  }
});

api.use((req, res) => res.status(404).json({ error: "not_found" }));
app.use("/api/casino", api);

// ---------- Sport Lab API (Decathlon) ----------
const sportlab = express.Router();
const adviceBusy = new Set(); // one advice at a time per address

sportlab.post("/advise", async (req, res) => {
  const request = parseAdviceRequest(req.body);
  if (!request) throw new GameError(400, "bad_request", "Unknown product, level or goal.");
  if (adviceBusy.has(req.ip)) throw new GameError(429, "busy", "Advice already in progress.");
  adviceBusy.add(req.ip);
  try {
    res.json(await advise(request));
  } finally {
    adviceBusy.delete(req.ip);
  }
});
sportlab.use((req, res) => res.status(404).json({ error: "not_found" }));
app.use("/api/sportlab", sportlab);

// ---------- front-end (single-page app: page URLs serve index.html; missing files stay 404) ----------
// Built files in /assets have a content hash in their name: browsers may keep them for a year.
// index.html is always revalidated, so a new deploy is picked up at once.
app.use(
  express.static(dist, {
    index: false,
    setHeaders: (res, file) => res.setHeader("Cache-Control", /[\\/]assets[\\/]/.test(file) ? "public, max-age=31536000, immutable" : "no-cache"),
  }),
);
app.get(/^\/(?!api\/)[^.]*$/, (req, res) => res.sendFile(path.join(dist, "index.html"), { headers: { "Cache-Control": "no-cache" } }));

app.use((err, req, res, _next) => {
  if (err instanceof GameError) return res.status(err.status).json({ error: err.code, message: err.message });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "bad_json" });
  console.error(err);
  res.status(500).json({ error: "server_error" });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error(`Cannot listen on port ${PORT}: ${err.code ?? err.message}. Set PORT to a free port.`);
    process.exit(1);
  }
  console.log(`MUSÉE 2046 on http://localhost:${PORT}  (AI croupier + advisor: ${aiEnabled ? "Claude" : "rules fallback"})`);
});
