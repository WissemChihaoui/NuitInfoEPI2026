// Procedural textures (no external assets).
import * as THREE from "three";

const cache = {};
const rnd = (a, b) => a + Math.random() * (b - a);

/** Lit windows: warm / cool / neon-tinted / dark, with frames and the odd blind. Used as an emissive map. */
function windowsCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  const lit = ["#ffd9a0", "#ffe7c2", "#bfe3ff", "#a8d8ff", "#ffc4e9", "#c8ffe6"];
  for (let y = 10; y < c.height - 16; y += 26) {
    for (let x = 8; x < c.width - 16; x += 21) {
      const r = Math.random();
      if (r < 0.38) continue; // dark window
      g.fillStyle = lit[Math.floor(Math.random() * lit.length)];
      g.globalAlpha = rnd(0.45, 1);
      g.fillRect(x, y, 15, 18);
      g.globalAlpha = 1;
      if (Math.random() < 0.25) {
        // blind half down
        g.fillStyle = "rgba(0,0,0,0.7)";
        g.fillRect(x, y, 15, rnd(5, 12));
      }
      // mullion
      g.fillStyle = "rgba(0,0,0,0.8)";
      g.fillRect(x + 7, y, 1, 18);
    }
  }
  return c;
}

/** Facade albedo: panels, floor lines, dark glass. */
function facadeCanvas() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#3a3f4c";
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 600; i++) {
    g.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},255,0.015)`;
    g.fillRect(rnd(0, 256), rnd(0, 512), rnd(4, 40), rnd(4, 40));
  }
  for (let y = 10; y < c.height - 16; y += 26) {
    g.fillStyle = "#262a34";
    g.fillRect(0, y - 4, c.width, 2); // floor line
    for (let x = 8; x < c.width - 16; x += 21) {
      g.fillStyle = "#11141c";
      g.fillRect(x - 1, y - 1, 17, 20); // window recess
    }
  }
  return c;
}

function tex(key, make, w, h) {
  cache[key] ??= make();
  const t = new THREE.CanvasTexture(cache[key]);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(Math.max(1, w / 8), Math.max(1, h / 13));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Emissive window texture tiled for a face of the given size (world units). */
export const windowsTexture = (w, h) => tex("windows", windowsCanvas, w, h);
/** Matching facade albedo texture. */
export const facadeTexture = (w, h) => tex("facade", facadeCanvas, w, h);
