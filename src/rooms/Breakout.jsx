// FIREWALL BREACH — Capgemini "Casse-site" challenge.
// Levels 1–2: break the corrupted firewall (canvas). Memory bricks unlock memories in the Archives.
// Level 3 "CASSE LE SITE": the bricks are the real elements of this page (title words, text, links) — the site gets demolished, then rebuilt.
import { useCallback, useEffect, useRef, useState } from "react";
import { EXHIBITS } from "../data/exhibits";
import { FUTURE_COUNT, memoryStore, useMemory } from "../state/memory";
import { useMuseum } from "../state/MuseumProvider";
import { earnTokens } from "../state/wallet";

const W = 800;
const H = 480;
const BALL_R = 7;
const T = {
  fr: {
    title: "FIREWALL BREACH",
    story: "Les souvenirs de 2046 sont bloqués derrière un pare-feu corrompu. Cassez-le : chaque brique mémoire libère un souvenir dans les Archives du Futur.",
    controls: "← → ou Q D ou souris : raquette · Espace : lancer · P : pause · Échap : pause / quitter",
    start: "Jouer (niveau 1)",
    finale: "Niveau final : CASSE LE SITE",
    assist: "Mode assisté (balle lente, raquette large)",
    level: "Niveau",
    score: "Score",
    lives: "Vies",
    memories: "Mémoires libérées",
    paused: "PAUSE",
    resume: "Reprendre (Espace)",
    quit: "Quitter",
    launch: "Espace pour lancer",
    cleared: "PARE-FEU TOMBÉ",
    next: "Niveau suivant",
    over: "CONNEXION PERDUE",
    retry: "Rejouer",
    win: "SYSTÈME RESTAURÉ",
    winText: "Vous avez démoli le site… et il s'est reconstruit. Les souvenirs sont en sécurité.",
    finaleWarn: "Attention : la page va être démolie, brique par brique.",
    names: ["LE PARE-FEU", "LE CŒUR CORROMPU", "CASSE LE SITE"],
    freed: (y) => `Mémoire ${y} libérée !`,
    lost: (n) => `Balle perdue. Vies : ${n}.`,
    canvas: "Zone de jeu casse-briques",
  },
  en: {
    title: "FIREWALL BREACH",
    story: "The memories of 2046 are stuck behind a corrupted firewall. Break it: every memory brick frees a memory in the Future Archives.",
    controls: "← → or A D or mouse: paddle · Space: launch · P: pause · Esc: pause / quit",
    start: "Play (level 1)",
    finale: "Final level: BREAK THE SITE",
    assist: "Assisted mode (slow ball, wide paddle)",
    level: "Level",
    score: "Score",
    lives: "Lives",
    memories: "Memories freed",
    paused: "PAUSED",
    resume: "Resume (Space)",
    quit: "Quit",
    launch: "Space to launch",
    cleared: "FIREWALL DOWN",
    next: "Next level",
    over: "CONNECTION LOST",
    retry: "Play again",
    win: "SYSTEM RESTORED",
    winText: "You demolished the site… and it rebuilt itself. The memories are safe.",
    finaleWarn: "Warning: this page is about to be demolished, brick by brick.",
    names: ["THE FIREWALL", "THE CORRUPTED CORE", "BREAK THE SITE"],
    freed: (y) => `Memory ${y} freed!`,
    lost: (n) => `Ball lost. Lives: ${n}.`,
    canvas: "Breakout play area",
  },
};

const COLORS = { firewall: "#00f0ff", corrupted: "#ff2bd6", memory: "#ffb020", bonus: "#45f882" };
const POWERS = { multi: { c: "#45f882", l: "×3" }, wide: { c: "#00f0ff", l: "↔" }, slow: { c: "#ffb020", l: "◷" } };

// ---------- level builders (canvas levels) ----------
function memoryBricks(count) {
  return memoryStore
    .lockedIds()
    .slice(0, count)
    .map((id) => {
      const e = EXHIBITS.find((x) => x.id === id);
      return { type: "memory", hp: 1, memoryId: id, label: String(e.year) };
    });
}

function gridLevel(levelIdx) {
  const cols = 10;
  const bw = 68;
  const bh = 22;
  const gap = 8;
  const left = (W - (cols * bw + (cols - 1) * gap)) / 2;
  const cells = [];
  const rows = levelIdx === 0 ? 5 : 7;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (levelIdx === 1) {
        // diamond-shaped corrupted core
        const dist = Math.abs(c - 4.5) + Math.abs(r - 3) * 1.3;
        if (dist > 6) continue;
      }
      const corrupted = levelIdx === 0 ? r === 0 : Math.abs(c - 4.5) + Math.abs(r - 3) * 1.3 < 3;
      cells.push({ x: left + c * (bw + gap), y: 60 + r * (bh + gap), w: bw, h: bh, type: corrupted ? "corrupted" : "firewall", hp: corrupted ? 2 : 1 });
    }
  }
  // place memory bricks on random cells (or bonus bricks once every memory is free)
  const mem = memoryBricks(3);
  const special = mem.length ? mem : [{ type: "bonus", hp: 1, label: "+500" }];
  const slots = cells.map((_, i) => i).sort(() => Math.random() - 0.5);
  special.forEach((m, i) => Object.assign(cells[slots[i]], m));
  return cells.map((b) => ({ ...b, alive: true, flash: 0 }));
}

// ---------- DOM demolition helpers (level 3) ----------
const DEMOLISH_SELECTOR = "[data-demolish]";

function buildDomBricks(scope) {
  const layer = document.createElement("div");
  layer.className = "demolish-layer";
  Object.assign(layer.style, { position: "fixed", inset: "0", zIndex: "55", pointerEvents: "none", overflow: "hidden" });
  document.body.appendChild(layer);
  const prevOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = "hidden"; // flying debris must not create scrollbars
  const hidden = [];
  const bricks = [];

  for (const el of scope.querySelectorAll(DEMOLISH_SELECTOR)) {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > window.innerHeight) continue;
    const clone = el.cloneNode(true);
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    Object.assign(clone.style, { position: "absolute", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, margin: "0", boxSizing: "border-box", pointerEvents: "none" });
    clone.setAttribute("aria-hidden", "true");
    clone.removeAttribute("href");
    clone.removeAttribute("tabindex");
    layer.appendChild(clone);
    el.style.visibility = "hidden";
    hidden.push(el);

    if (el.dataset.demolish === "words") {
      // split text into one brick per word
      const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      for (const tn of texts) {
        const frag = document.createDocumentFragment();
        tn.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) return frag.appendChild(document.createTextNode(part));
          const span = document.createElement("span");
          span.textContent = part;
          span.style.display = "inline-block";
          frag.appendChild(span);
        });
        tn.replaceWith(frag);
      }
      for (const span of clone.querySelectorAll("span")) {
        if (span.children.length) continue;
        const sr = span.getBoundingClientRect();
        if (sr.width > 2) bricks.push({ x: sr.left, y: sr.top, w: sr.width, h: sr.height, hp: 1, type: "dom", el: span, alive: true, flash: 0 });
      }
    } else {
      bricks.push({ x: r.left, y: r.top, w: r.width, h: r.height, hp: 1, type: "dom", el: clone, alive: true, flash: 0 });
    }
  }
  return {
    bricks,
    restore() {
      layer.remove();
      document.documentElement.style.overflow = prevOverflow;
      for (const el of hidden) {
        el.style.visibility = "";
        el.animate?.([{ opacity: 0, filter: "blur(6px)", transform: "translateY(8px)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 700, easing: "ease-out" });
      }
    },
  };
}

function shatter(el, reduced) {
  const dx = (Math.random() - 0.5) * 240;
  const dy = 120 + Math.random() * 260;
  const rot = (Math.random() - 0.5) * 140;
  el.style.transition = reduced ? "opacity .2s" : "transform .9s cubic-bezier(.3,.6,.4,1), opacity .9s, color .1s";
  el.style.color = "#ff2bd6";
  el.style.textShadow = "2px 0 #00f0ff, -2px 0 #ff2bd6";
  requestAnimationFrame(() => {
    if (!reduced) el.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg)`;
    el.style.opacity = "0";
  });
}

// ---------- component ----------
export default function Breakout() {
  const { lang, reduced } = useMuseum();
  const t = T[lang];
  const { unlocked } = useMemory();
  const freedCount = EXHIBITS.filter((e) => e.future && unlocked.has(e.id)).length;
  const canvasRef = useRef(null);
  const fullRef = useRef(null);
  const wrapRef = useRef(null);
  const g = useRef(null); // mutable game state
  const [ui, setUi] = useState({ phase: "intro", level: 0, score: 0, lives: 3 });
  const [assist, setAssist] = useState(false);
  const [say, setSay] = useState("");
  const uiRef = useRef(ui);
  uiRef.current = ui;

  const isFinale = ui.level === 2 && ["playing", "paused", "ready"].includes(ui.phase);

  // ---- level setup ----
  const startLevel = useCallback(
    (level, keep = {}) => {
      g.current?.dom?.restore();
      const finale = level === 2;
      let width = W;
      let height = H;
      let bricks;
      let dom = null;
      if (finale) {
        width = window.innerWidth;
        height = window.innerHeight;
        dom = buildDomBricks(wrapRef.current.closest('[role="dialog"]') ?? document.body);
        bricks = dom.bricks;
      } else bricks = gridLevel(level);
      const pw = (finale ? 150 : 110) * (assist ? 1.5 : 1);
      const speed = (finale ? 520 : level === 0 ? 380 : 440) * (assist ? 0.65 : 1);
      g.current = {
        width,
        height,
        finale,
        dom,
        bricks,
        paddle: { x: width / 2 - pw / 2, y: height - (finale ? 40 : 30), w: pw, baseW: pw, h: 12 },
        balls: [{ x: width / 2, y: height - 60, vx: 0, vy: 0, stuck: true }],
        speed,
        powers: [],
        particles: [],
        keys: {},
        wideUntil: 0,
        slowUntil: 0,
      };
      setUi((u) => ({ ...u, ...keep, phase: "ready", level }));
      setSay(`${t.level} ${level + 1} : ${t.names[level]}. ${t.launch}.`);
    },
    [assist, t],
  );

  const endGame = useCallback((phase) => {
    g.current?.dom?.restore();
    if (g.current) g.current.dom = null;
    setUi((u) => ({ ...u, phase }));
  }, []);

  // Clean up the demolished page if we leave mid-game.
  useEffect(() => () => g.current?.dom?.restore(), []);

  // ---- input ----
  useEffect(() => {
    const onDown = (e) => {
      const phase = uiRef.current.phase;
      if (!["ready", "playing", "paused"].includes(phase)) return;
      const k = e.code;
      if (k === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation(); // don't close the room while a game is running
        if (phase === "paused") endGame("intro");
        else setUi((u) => ({ ...u, phase: "paused" }));
        return;
      }
      if (k === "KeyP") {
        setUi((u) => ({ ...u, phase: u.phase === "paused" ? "playing" : "paused" }));
        return;
      }
      if (k === "Space") {
        e.preventDefault();
        if (phase === "paused") return setUi((u) => ({ ...u, phase: "playing" }));
        const s = g.current;
        s.balls.forEach((b) => {
          if (!b.stuck) return;
          const a = (-60 + Math.random() * 30) * (Math.PI / 180);
          b.vx = Math.sin(a) * s.speed;
          b.vy = -Math.cos(a) * s.speed;
          b.stuck = false;
        });
        if (phase === "ready") setUi((u) => ({ ...u, phase: "playing" }));
        return;
      }
      if (["ArrowLeft", "KeyA", "ArrowRight", "KeyD"].includes(k)) {
        e.preventDefault();
        g.current.keys[k.includes("Left") || k === "KeyA" ? "l" : "r"] = true;
      }
    };
    const onUp = (e) => {
      if (!g.current) return;
      if (["ArrowLeft", "KeyA"].includes(e.code)) g.current.keys.l = false;
      if (["ArrowRight", "KeyD"].includes(e.code)) g.current.keys.r = false;
    };
    window.addEventListener("keydown", onDown, true);
    window.addEventListener("keyup", onUp, true);
    return () => {
      window.removeEventListener("keydown", onDown, true);
      window.removeEventListener("keyup", onUp, true);
    };
  }, [endGame]);

  const onPointer = (e) => {
    const s = g.current;
    if (!s) return;
    const canvas = e.currentTarget;
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * s.width;
    s.paddle.x = Math.max(0, Math.min(s.width - s.paddle.w, x - s.paddle.w / 2));
  };

  // ---- game loop ----
  useEffect(() => {
    if (!["ready", "playing", "paused"].includes(ui.phase)) return;
    const canvas = (g.current.finale ? fullRef : canvasRef).current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const s = g.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = s.width * dpr;
    canvas.height = s.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let raf;
    let last = performance.now();

    const burst = (x, y, color) => {
      if (reduced) return;
      for (let i = 0; i < 14; i++) s.particles.push({ x, y, vx: (Math.random() - 0.5) * 320, vy: (Math.random() - 0.7) * 320, life: 0.6, color });
    };

    const hitBrick = (b, ball) => {
      b.hp -= 1;
      b.flash = 0.15;
      if (b.hp > 0) return;
      b.alive = false;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      burst(cx, cy, b.type === "dom" ? "#ff2bd6" : COLORS[b.type]);
      let pts = b.type === "corrupted" ? 150 : b.type === "memory" ? 300 : b.type === "bonus" ? 500 : 100;
      if (b.type === "dom") {
        pts = 120;
        shatter(b.el, reduced);
      }
      if (b.type === "memory" && memoryStore.unlock(b.memoryId)) setSay(t.freed(b.label));
      setUi((u) => ({ ...u, score: u.score + pts }));
      if (Math.random() < (s.finale ? 0.12 : 0.16)) {
        const types = Object.keys(POWERS);
        s.powers.push({ x: cx, y: cy, type: types[Math.floor(Math.random() * types.length)] });
      }
      void ball;
    };

    const step = (dt) => {
      const now = performance.now();
      const p = s.paddle;
      p.w = now < s.wideUntil ? s.paddle.baseW * 1.6 : s.paddle.baseW;
      const move = (s.keys.r ? 1 : 0) - (s.keys.l ? 1 : 0);
      p.x = Math.max(0, Math.min(s.width - p.w, p.x + move * 620 * dt));
      const slow = now < s.slowUntil ? 0.65 : 1;

      for (const ball of s.balls) {
        if (ball.stuck) {
          ball.x = p.x + p.w / 2;
          ball.y = p.y - BALL_R - 1;
          continue;
        }
        ball.x += ball.vx * dt * slow;
        ball.y += ball.vy * dt * slow;
        if (ball.x < BALL_R) (ball.x = BALL_R), (ball.vx = Math.abs(ball.vx));
        if (ball.x > s.width - BALL_R) (ball.x = s.width - BALL_R), (ball.vx = -Math.abs(ball.vx));
        if (ball.y < BALL_R) (ball.y = BALL_R), (ball.vy = Math.abs(ball.vy));
        // paddle
        if (ball.vy > 0 && ball.y + BALL_R >= p.y && ball.y - BALL_R <= p.y + p.h && ball.x >= p.x - BALL_R && ball.x <= p.x + p.w + BALL_R) {
          const rel = ((ball.x - (p.x + p.w / 2)) / (p.w / 2)) * 1.05;
          const a = Math.max(-1, Math.min(1, rel)) * (62 * Math.PI) / 180;
          const sp = Math.hypot(ball.vx, ball.vy) * 1.01;
          ball.vx = Math.sin(a) * sp;
          ball.vy = -Math.cos(a) * sp;
          ball.y = p.y - BALL_R;
        }
        // bricks (one hit per ball per frame)
        for (const b of s.bricks) {
          if (!b.alive) continue;
          const nx = Math.max(b.x, Math.min(ball.x, b.x + b.w));
          const ny = Math.max(b.y, Math.min(ball.y, b.y + b.h));
          if ((ball.x - nx) ** 2 + (ball.y - ny) ** 2 > BALL_R * BALL_R) continue;
          const overlapX = Math.min(ball.x + BALL_R - b.x, b.x + b.w - (ball.x - BALL_R));
          const overlapY = Math.min(ball.y + BALL_R - b.y, b.y + b.h - (ball.y - BALL_R));
          if (overlapX < overlapY) ball.vx = ball.x < b.x + b.w / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx);
          else ball.vy = ball.y < b.y + b.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy);
          hitBrick(b, ball);
          break;
        }
      }
      // lost balls
      const before = s.balls.length;
      s.balls = s.balls.filter((b) => b.y < s.height + 20);
      if (!s.balls.length && before) {
        const lives = uiRef.current.lives - 1;
        if (lives <= 0) {
          setSay(t.over);
          setUi((u) => ({ ...u, lives: 0 }));
          endGame("over");
          return;
        }
        setSay(t.lost(lives));
        setUi((u) => ({ ...u, lives, phase: "ready" }));
        s.balls = [{ x: p.x + p.w / 2, y: p.y - 10, vx: 0, vy: 0, stuck: true }];
      }
      // power-ups
      for (const pw of s.powers) {
        pw.y += 150 * dt;
        if (pw.y > p.y && pw.y < p.y + 20 && pw.x > p.x && pw.x < p.x + p.w) {
          pw.taken = true;
          if (pw.type === "wide") s.wideUntil = now + 10000;
          if (pw.type === "slow") s.slowUntil = now + 8000;
          if (pw.type === "multi") {
            const src = s.balls.find((b) => !b.stuck) ?? s.balls[0];
            if (src && !src.stuck)
              for (const da of [-0.35, 0.35]) {
                const c = Math.cos(da);
                const sn = Math.sin(da);
                s.balls.push({ x: src.x, y: src.y, vx: src.vx * c - src.vy * sn, vy: src.vx * sn + src.vy * c, stuck: false });
              }
          }
        }
      }
      s.powers = s.powers.filter((pw) => !pw.taken && pw.y < s.height + 20);
      // particles
      for (const pt of s.particles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 500 * dt;
        pt.life -= dt;
      }
      s.particles = s.particles.filter((pt) => pt.life > 0);
      s.bricks.forEach((b) => (b.flash = Math.max(0, b.flash - dt)));
      // level cleared?
      if (s.bricks.every((b) => !b.alive)) {
        memoryStore.repair(s.finale ? 25 : 10);
        earnTokens("arcade", String(uiRef.current.level), t.names[uiRef.current.level]);
        if (s.finale) {
          setSay(t.win);
          endGame("win");
        } else {
          setSay(t.cleared);
          setUi((u) => ({ ...u, phase: "cleared" }));
        }
      }
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, s.width, s.height);
      if (!s.finale) {
        ctx.fillStyle = "rgba(5,6,15,0.92)";
        ctx.fillRect(0, 0, s.width, s.height);
        ctx.strokeStyle = "rgba(0,240,255,0.07)";
        for (let x = 0; x < s.width; x += 40) ctx.strokeRect(x, 0, 0.5, s.height);
        for (let y = 0; y < s.height; y += 40) ctx.strokeRect(0, y, s.width, 0.5);
        for (const b of s.bricks) {
          if (!b.alive) continue;
          const color = COLORS[b.type];
          const jitter = b.type === "corrupted" && !reduced && Math.sin(time / 90 + b.x) > 0.93 ? 3 : 0;
          ctx.shadowColor = color;
          ctx.shadowBlur = b.flash ? 22 : 10;
          ctx.fillStyle = b.flash ? "#fff" : b.type === "corrupted" && b.hp === 1 ? "#7a1468" : "rgba(10,12,26,0.95)";
          ctx.fillRect(b.x + jitter, b.y, b.w, b.h);
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.strokeRect(b.x + jitter, b.y, b.w, b.h);
          if (b.label) {
            ctx.shadowBlur = 6;
            ctx.fillStyle = color;
            ctx.font = "700 13px Orbitron, system-ui";
            ctx.textAlign = "center";
            ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 5);
          }
        }
      } else {
        // finale: outline the page elements that are still standing
        ctx.lineWidth = 1;
        for (const b of s.bricks) {
          if (!b.alive) continue;
          ctx.strokeStyle = "rgba(255,43,214,0.35)";
          ctx.strokeRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
        }
      }
      // paddle
      const p = s.paddle;
      ctx.shadowColor = "#45f882";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#45f882";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      // balls
      ctx.shadowColor = "#fff";
      ctx.fillStyle = "#fff";
      for (const b of s.balls) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
        ctx.fill();
      }
      // power-ups
      for (const pw of s.powers) {
        ctx.shadowColor = POWERS[pw.type].c;
        ctx.fillStyle = POWERS[pw.type].c;
        ctx.fillRect(pw.x - 16, pw.y - 9, 32, 18);
        ctx.fillStyle = "#05060f";
        ctx.font = "700 12px Orbitron, system-ui";
        ctx.textAlign = "center";
        ctx.fillText(POWERS[pw.type].l, pw.x, pw.y + 4);
      }
      // particles
      ctx.shadowBlur = 0;
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / 0.6);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, 3, 3);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time) => {
      const dt = Math.min(0.033, (time - last) / 1000);
      last = time;
      const phase = uiRef.current.phase;
      if (phase === "playing" || phase === "ready") step(dt);
      if (g.current === s) draw(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ui.phase, ui.level, reduced, t, endGame]);

  const newGame = (level) => startLevel(level, { score: 0, lives: 3 });

  // ---- render ----
  const panel = (
    <div data-keep className="flex flex-wrap items-center gap-x-5 gap-y-1 font-display text-xs tracking-widest">
      <span>
        {t.level} <strong className="text-lime-neon">{ui.level + 1}</strong>
      </span>
      <span>
        {t.score} <strong className="text-lime-neon">{ui.score}</strong>
      </span>
      <span>
        {t.lives} <strong className="text-pink-neon">{"♥".repeat(Math.max(0, ui.lives))}</strong>
      </span>
      <span>
        {t.memories}{" "}
        <strong className="text-amber-neon">
          {freedCount}/{FUTURE_COUNT}
        </strong>
      </span>
    </div>
  );

  return (
    <div ref={wrapRef} className="space-y-4">
      <p className="sr-only" aria-live="polite">
        {say}
      </p>

      {ui.phase === "intro" && (
        <div className="rounded-xl border-2 border-lime-neon/70 bg-night/70 p-5 shadow-[0_0_20px_#45f88233]" data-keep>
          <h3 className="font-display font-black text-2xl tracking-widest text-lime-neon" style={{ textShadow: "0 0 12px #45f882" }}>
            {t.title}
          </h3>
          <p className="mt-2 text-gray-200">{t.story}</p>
          <p className="mt-2 text-sm text-gray-400">{t.controls}</p>
          <label className="mt-3 flex items-center gap-2 text-sm text-gray-200">
            <input type="checkbox" checked={assist} onChange={(e) => setAssist(e.target.checked)} className="h-4 w-4 accent-lime-500" />
            {t.assist}
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="rounded-md bg-lime-neon px-4 py-2 font-display font-bold tracking-widest text-night" onClick={() => newGame(0)}>
              ▶ {t.start}
            </button>
            <button type="button" className="neon-btn" onClick={() => newGame(2)} aria-describedby="finale-warn">
              💥 {t.finale}
            </button>
          </div>
          <p id="finale-warn" className="mt-2 text-xs text-pink-200/80">
            {t.finaleWarn}
          </p>
        </div>
      )}

      {ui.phase !== "intro" && (
        <div data-keep className="space-y-2">
          {panel}
          <p className="font-display text-sm tracking-[0.3em] text-white/70">{t.names[ui.level]}</p>
        </div>
      )}

      {/* canvas levels */}
      {ui.phase !== "intro" && ui.level < 2 && (
        <div data-keep className="relative">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={t.canvas}
            onPointerMove={onPointer}
            onPointerDown={onPointer}
            className="w-full rounded-xl border-2 border-lime-neon/50 touch-none"
            style={{ aspectRatio: `${W} / ${H}` }}
          />
          <Overlay ui={ui} t={t} onResume={() => setUi((u) => ({ ...u, phase: "playing" }))} onQuit={() => endGame("intro")} onNext={() => startLevel(ui.level + 1)} onRetry={() => newGame(0)} />
        </div>
      )}

      {/* finale: full-screen transparent canvas over the real page */}
      {isFinale && (
        <>
          <canvas ref={fullRef} role="img" aria-label={t.canvas} onPointerMove={onPointer} className="fixed inset-0 z-[56] h-full w-full touch-none" />
          <div className="fixed inset-x-0 bottom-16 z-[57] flex justify-center pointer-events-none">
            <div className="pointer-events-auto">
              <Overlay ui={ui} t={t} onResume={() => setUi((u) => ({ ...u, phase: "playing" }))} onQuit={() => endGame("intro")} />
            </div>
          </div>
        </>
      )}

      {["over", "win"].includes(ui.phase) && ui.level === 2 && (
        <div data-keep>
          <Overlay ui={ui} t={t} onRetry={() => newGame(0)} onQuit={() => endGame("intro")} />
        </div>
      )}
    </div>
  );
}

function Overlay({ ui, t, onResume, onQuit, onNext, onRetry }) {
  const box = "rounded-xl border-2 bg-night/90 p-5 text-center font-body shadow-2xl";
  const center = "absolute inset-0 grid place-content-center";
  if (ui.phase === "ready" && ui.level < 2)
    return (
      <p className={`${center} pointer-events-none font-display tracking-widest text-lime-neon animate-flicker`} style={{ top: "55%" }}>
        {t.launch}
      </p>
    );
  if (ui.phase === "ready")
    return <p className="rounded-md bg-night/80 px-4 py-2 font-display tracking-widest text-lime-neon animate-flicker">{t.launch}</p>;
  if (ui.phase === "paused")
    return (
      <div className={ui.level < 2 ? center : ""}>
        <div className={`${box} border-cyan-neon`}>
          <p className="font-display text-2xl font-black tracking-widest text-cyan-neon">{t.paused}</p>
          <div className="mt-3 flex justify-center gap-2">
            <button type="button" className="neon-btn" onClick={onResume} autoFocus>
              {t.resume}
            </button>
            <button type="button" className="neon-btn" onClick={onQuit}>
              {t.quit}
            </button>
          </div>
        </div>
      </div>
    );
  if (ui.phase === "cleared")
    return (
      <div className={center}>
        <div className={`${box} border-lime-neon`}>
          <p className="font-display text-2xl font-black tracking-widest text-lime-neon">{t.cleared}</p>
          <button type="button" className="mt-3 rounded-md bg-lime-neon px-4 py-2 font-display font-bold text-night" onClick={onNext} autoFocus>
            {t.next} ▸
          </button>
        </div>
      </div>
    );
  if (ui.phase === "over" || ui.phase === "win")
    return (
      <div className={ui.level < 2 ? center : ""}>
        <div className={`${box} ${ui.phase === "win" ? "border-lime-neon" : "border-pink-neon"}`}>
          <p className={`font-display text-2xl font-black tracking-widest ${ui.phase === "win" ? "text-lime-neon" : "text-pink-neon"}`}>{ui.phase === "win" ? t.win : t.over}</p>
          {ui.phase === "win" && <p className="mt-2 text-gray-200">{t.winText}</p>}
          <p className="mt-1 text-sm text-gray-400">
            {t.score} : {ui.score}
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <button type="button" className="neon-btn" onClick={onRetry} autoFocus>
              {t.retry}
            </button>
            <button type="button" className="neon-btn" onClick={onQuit}>
              {t.quit}
            </button>
          </div>
        </div>
      </div>
    );
  return null;
}
