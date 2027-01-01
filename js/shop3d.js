/* ==========================================================================
   BURI BURI TABA — Interactive 3D Boutique (Three.js ESM)
   Cozy sunlit kawaii shop, 3D samurai pig mascot, 11 sculpted taba squishies,
   elastic click physics, camera tour + WASD walk, shared shopping cart.
   ========================================================================== */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildExterior } from "./exterior3d.js?v=6";
import { buildCharacter3D } from "./characters3d.js?v=3";

const CFG = window.SHOP_CONFIG;
const PRODUCTS = window.PRODUCTS;
const QUOTES = window.BURI_QUOTES || ["Ta là chủ tiệm Buri Tabadi! Bóp thử một bé đi~"];

const STORAGE_KEYS = {
  cart: "buriburi_cart_v1",
  promo: "buriburi_promo_v1",
  orders: "buriburi_orders_v1"
};

/* -------------------- Shared Store State -------------------- */
const store = {
  cart: loadJSON(STORAGE_KEYS.cart, []),
  promoCode: loadJSON(STORAGE_KEYS.promo, ""),
  orders: loadJSON(STORAGE_KEYS.orders, []),
  soundOn: false,
  walkMode: false,
  selectedProductId: null,
  selectedScent: "",
  quoteIdx: 0
};

function loadJSON(key, fb) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fb;
  } catch {
    return fb;
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore quota errors
  }
}

function formatVND(n) {
  return new Intl.NumberFormat("vi-VN").format(Math.max(0, Math.round(n))) + "đ";
}

function shortPrice(n) {
  return Math.round(n / 1000) + "K";
}

function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function findProduct(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}

/* -------------------- Web Audio Squish Pop -------------------- */
let audioCtx = null;
function playSquishPop(pitch = 1) {
  if (!store.soundOn) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(220 * pitch, t);
    osc.frequency.exponentialRampToValueAtTime(510 * pitch, t + 0.06);
    osc.frequency.exponentialRampToValueAtTime(290 * pitch, t + 0.14);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  } catch {
    // ignore audio block
  }
}

function playBusHorn() {
  if (!store.soundOn) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    [0, 0.16].forEach((offset) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now + offset);
      osc.frequency.setValueAtTime(640, now + offset + 0.04);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.11, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.13);
    });
  } catch {
    // ignore
  }
}

/* -------------------- HUD Toast & Bubble -------------------- */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2200);
}

let bubbleTimer = null;
function showBubble(msg) {
  const el = document.getElementById("buri-bubble");
  el.textContent = msg;
  el.classList.add("is-visible");
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => el.classList.remove("is-visible"), 3400);
}

/* -------------------- WebGL Check & Renderer Setup -------------------- */
function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

if (!supportsWebGL()) {
  document.getElementById("loading-screen").classList.add("is-hidden");
  document.getElementById("webgl-fallback").classList.add("is-visible");
  throw new Error("WebGL not supported");
}

const mount = document.getElementById("scene-container");
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
mount.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xCDEAFF);
scene.fog = new THREE.Fog(0xE8F3E8, 34, 78);

// Soft glossy room reflections (PMREM) for jelly squishies & ceramic accents
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 140);
camera.position.set(0.3, 3.8, 9.6);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(0, 1.45, -1.0);
controls.minDistance = 2.0;
controls.maxDistance = 36.0;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minPolarAngle = 0.14;
controls.update();

/* -------------------- Procedural Canvas Textures -------------------- */
function makeWoodPlankTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#E8C9A2";
  ctx.fillRect(0, 0, 512, 512);
  const rows = 8;
  const rh = 512 / rows;
  const shades = ["#E9CCA5", "#E2C095", "#ECD2B0", "#DFBA8D"];
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    const offset = (r % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      ctx.fillStyle = shades[(r + col + 4) % shades.length];
      ctx.fillRect(x, y, 256, rh);
      ctx.strokeStyle = "rgba(120, 82, 48, 0.14)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, 254, rh - 2);
      // subtle wood grain streaks
      ctx.strokeStyle = "rgba(145, 98, 56, 0.08)";
      for (let g = 0; g < 6; g++) {
        ctx.beginPath();
        ctx.moveTo(x + 8, y + 8 + g * 9);
        ctx.bezierCurveTo(x + 90, y + 12 + g * 9, x + 170, y + 4 + g * 9, x + 248, y + 9 + g * 9);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 2.8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRugTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#FFE5EC";
  ctx.fillRect(0, 0, 512, 512);
  const cx = 256, cy = 256;
  const rings = [
    { r: 250, col: "#F7B5C6" },
    { r: 232, col: "#FFF7EB" },
    { r: 205, col: "#FFD8E3" },
    { r: 175, col: "#FFF1CA" },
    { r: 140, col: "#FFE4EC" },
    { r: 102, col: "#FFF9F0" }
  ];
  rings.forEach((ring) => {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.col;
    ctx.fill();
  });
  ctx.strokeStyle = "rgba(36, 28, 30, 0.12)";
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, 240, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSignTexture(title, bg = "#FFF8EE", fg = "#241C1E", accent = "#FF6B8B", w = 512, h = 140) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#241C1E";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);
  ctx.fillStyle = accent;
  ctx.fillRect(14, h - 22, w - 28, 8);
  ctx.fillStyle = fg;
  ctx.font = `800 ${Math.round(h * 0.42)}px "Baloo 2", "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, w / 2, h / 2 - 4, w - 44);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Geometric circle/square/triangle wallpaper matching IMG_5292.jpeg background
function makeWallpaperBackdropTexture() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 460;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, c.width, c.height);

  const drawShape = (type, x, y, size, rot, fill, stroke) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 5;
    if (type === "circle") {
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (type === "square") {
      const r = 10;
      const s = size;
      ctx.beginPath();
      ctx.roundRect(-s, -s, s * 2, s * 2, r);
      ctx.fill();
      ctx.stroke();
    } else if (type === "tri") {
      ctx.beginPath();
      ctx.moveTo(0, -size * 1.15);
      ctx.lineTo(size * 1.1, size * 0.9);
      ctx.lineTo(-size * 1.1, size * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  // Scattered evenly around the perimeter so the 3D owner pig stands cleanly in front
  drawShape("circle", 95, 92, 54, 0, "#1C9B53", "#115C31");
  drawShape("tri", 268, 72, 46, -0.18, "#E36267", "#7A282B");
  drawShape("square", 456, 88, 42, 0.22, "#F6E84F", "#A6961B");
  drawShape("circle", 582, 168, 48, 0, "#1C9B53", "#115C31");
  drawShape("square", 64, 265, 44, -0.25, "#F6E84F", "#A6961B");
  drawShape("tri", 554, 342, 48, 0.3, "#E36267", "#7A282B");
  drawShape("circle", 125, 408, 46, 0, "#1C9B53", "#115C31");
  drawShape("square", 424, 396, 40, -0.18, "#F6E84F", "#A6961B");
  drawShape("tri", 184, 215, 30, 0.38, "#E36267", "#7A282B");
  drawShape("circle", 472, 232, 32, 0, "#1C9B53", "#115C31");

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePriceTagTexture(label) {
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#FFF8EE";
  ctx.fillRect(0, 0, 160, 96);
  ctx.strokeStyle = "#241C1E";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 152, 88);
  ctx.fillStyle = "#FFD23F";
  ctx.fillRect(10, 10, 140, 22);
  ctx.fillStyle = "#E84E72";
  ctx.font = '800 44px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 80, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAwningTexture(c1 = "#FF8FA8", c2 = "#FFF8EE") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  const stripes = 8;
  const sw = 512 / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? c1 : c2;
    ctx.fillRect(i * sw, 0, sw, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSkyTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, "#9EDBFF");
  g.addColorStop(0.58, "#DEF3FF");
  g.addColorStop(1, "#FFF1CF");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 384);
  // fluffy clouds
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  const drawCloud = (x, y, s) => {
    ctx.beginPath();
    ctx.arc(x, y, 26 * s, 0, Math.PI * 2);
    ctx.arc(x + 26 * s, y - 10 * s, 32 * s, 0, Math.PI * 2);
    ctx.arc(x + 56 * s, y, 24 * s, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCloud(80, 110, 1.1);
  drawCloud(310, 90, 1.25);
  drawCloud(210, 210, 0.85);
  // distant soft hills
  ctx.fillStyle = "#B9E3BA";
  ctx.beginPath();
  ctx.arc(130, 410, 170, Math.PI, 0);
  ctx.arc(390, 420, 190, Math.PI, 0);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const textureLoader = new THREE.TextureLoader();

/* -------------------- Lighting -------------------- */
const hemi = new THREE.HemisphereLight(0xFFFBF2, 0xF3CFAF, 0.92);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xFFF0D4, 1.55);
sun.position.set(-10.5, 14.5, 9.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 48;
sun.shadow.camera.left = -16;
sun.shadow.camera.right = 16;
sun.shadow.camera.top = 15;
sun.shadow.camera.bottom = -13;
sun.shadow.bias = -0.0005;
sun.shadow.radius = 3;
scene.add(sun);

const fillLight = new THREE.DirectionalLight(0xFFD6E5, 0.48);
fillLight.position.set(6, 5, 5);
scene.add(fillLight);

/* -------------------- Material Helpers -------------------- */
const matInk = new THREE.MeshStandardMaterial({ color: 0x241C1E, roughness: 0.7 });
const matOak = new THREE.MeshStandardMaterial({ color: 0xD8A878, roughness: 0.68, metalness: 0.02 });
const matOakDark = new THREE.MeshStandardMaterial({ color: 0xB88255, roughness: 0.72 });
const matCream = new THREE.MeshStandardMaterial({ color: 0xFFF7EB, roughness: 0.75 });
const matBlushWall = new THREE.MeshStandardMaterial({ color: 0xFBD4DE, roughness: 0.85 });
const matIndigo = new THREE.MeshStandardMaterial({ color: 0x302642, roughness: 0.78, sheen: 0.4 });
const matGold = new THREE.MeshStandardMaterial({ color: 0xFFD23F, roughness: 0.35, metalness: 0.28 });

function jellyMat(color, roughness = 0.22) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    reflectivity: 0.7
  });
}

function velvetMat(color, sheenColor = 0xFFFFFF, roughness = 0.86) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness,
    metalness: 0.0,
    sheen: 0.9,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color(sheenColor)
  });
}

function addShadows(obj) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return obj;
}

/* -------------------- Room Architecture -------------------- */
const room = new THREE.Group();
scene.add(room);

// Floor
const floorMat = new THREE.MeshStandardMaterial({ map: makeWoodPlankTexture(), roughness: 0.65 });
const floor = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.24, 9.6), floorMat);
floor.position.set(0, -0.12, 0.1);
floor.receiveShadow = true;
room.add(floor);

// Subtle platform outer skirt
const skirt = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.18, 9.9), matInk);
skirt.position.set(0, -0.26, 0.1);
room.add(skirt);

// Back wall
const backWall = new THREE.Mesh(new THREE.BoxGeometry(12.4, 4.7, 0.28), matCream);
backWall.position.set(0, 2.35, -4.55);
backWall.receiveShadow = true;
room.add(backWall);

// Wainscoting on back wall
const backWain = new THREE.Mesh(new THREE.BoxGeometry(12.42, 1.15, 0.31), matBlushWall);
backWain.position.set(0, 0.58, -4.52);
backWain.receiveShadow = true;
room.add(backWain);

const backTrim = new THREE.Mesh(new THREE.BoxGeometry(12.46, 0.09, 0.36), matOak);
backTrim.position.set(0, 1.18, -4.5);
room.add(backTrim);

// Left wall with sunny window cutaway
const leftWall = new THREE.Group();
const lwBack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.7, 3.0), matCream);
lwBack.position.set(-6.1, 2.35, -3.1);
const lwFront = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.7, 2.5), matCream);
lwFront.position.set(-6.1, 2.35, 3.45);
const lwBottom = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.25, 3.85), matCream);
lwBottom.position.set(-6.1, 0.625, 0.3);
const lwTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.85, 3.85), matCream);
lwTop.position.set(-6.1, 4.275, 0.3);
const lwWain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.15, 9.35), matBlushWall);
lwWain.position.set(-6.08, 0.58, 0.05);
leftWall.add(lwBack, lwFront, lwBottom, lwTop, lwWain);

// Open sunlit window mullions looking straight out onto the 3D sakura tree & street!
const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 0.09), matOak);
mullionV.position.set(-6.03, 2.55, 0.3);
const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 3.8), matOak);
mullionH.position.set(-6.03, 2.55, 0.3);
const winSill = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 4.0), matOak);
winSill.position.set(-5.92, 1.25, 0.3);
winSill.castShadow = true;
winSill.receiveShadow = true;
leftWall.add(mullionV, mullionH, winSill);
room.add(leftWall);

// Mount full Japanese neighborhood exterior around the boutique
const exterior = buildExterior(scene);

// Warm interior overhead light that glows brightly at Sunset & Night
const shopLight = new THREE.PointLight(0xFFE7BA, 0, 18, 1.15);
shopLight.position.set(0, 3.65, -0.6);
scene.add(shopLight);

// Right wall (lower cutaway slightly so camera orbits look great!)
const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.7, 9.4), matCream);
rightWall.position.set(6.1, 2.35, 0.05);
rightWall.receiveShadow = true;
room.add(rightWall);

const rightWain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.15, 9.4), matBlushWall);
rightWain.position.set(6.08, 0.58, 0.05);
room.add(rightWain);

const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 9.4), matOak);
rightTrim.position.set(6.06, 1.18, 0.05);
room.add(rightTrim);

// Braided center rug under combo table
const rug = new THREE.Mesh(
  new THREE.CylinderGeometry(2.35, 2.35, 0.025, 48),
  new THREE.MeshStandardMaterial({ map: makeRugTexture(), roughness: 0.96 })
);
rug.position.set(0, 0.015, 1.25);
rug.receiveShadow = true;
room.add(rug);

/* -------------------- Back Wall Sign, Posters & Fairy Lights -------------------- */
// Overhead awning signboard
const mainSign = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 0.95, 0.14),
  new THREE.MeshStandardMaterial({
    map: makeSignTexture("BURI TABADI", "#FFF8EE", "#241C1E", "#FF6B8B", 720, 160),
    roughness: 0.5
  })
);
mainSign.position.set(0, 4.02, -4.33);
mainSign.castShadow = true;
room.add(mainSign);

// Iconic geometric circle/square/triangle wallpaper behind 3D owner pig (avoids duplicate face overlap!)
const wallBackdropTex = makeWallpaperBackdropTexture();
const posterFrame = new THREE.Group();
const frameBack = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.88, 0.1), matOak);
const posterArt = new THREE.Mesh(
  new THREE.PlaneGeometry(2.38, 1.68),
  new THREE.MeshStandardMaterial({ map: wallBackdropTex, roughness: 0.65 })
);
posterArt.position.z = 0.056;
posterFrame.add(frameBack, posterArt);
posterFrame.position.set(0, 2.52, -4.38);
addShadows(posterFrame);
room.add(posterFrame);

// Mini framed owner poster on right wall (exact IMG_5292.jpeg!)
const mascotTex = textureLoader.load("assets/img/owner_buriburi.jpg");
mascotTex.colorSpace = THREE.SRGBColorSpace;
const rightPoster = new THREE.Group();
const rpFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.1), matOak);
const rpArt = new THREE.Mesh(
  new THREE.PlaneGeometry(1.32, 1.32),
  new THREE.MeshStandardMaterial({ map: mascotTex, roughness: 0.55 })
);
rpArt.position.z = 0.056;
rightPoster.add(rpFrame, rpArt);
rightPoster.rotation.y = -Math.PI / 2;
rightPoster.position.set(5.91, 2.55, -0.5);
room.add(rightPoster);

// Warm string fairy lights draped across back wall
const bulbMats = [
  new THREE.MeshStandardMaterial({ color: 0xFFE99A, emissive: 0xFFD23F, emissiveIntensity: 1.4 }),
  new THREE.MeshStandardMaterial({ color: 0xFFC5D5, emissive: 0xFF6B8B, emissiveIntensity: 1.0 })
];
const fairyPts = [];
for (let i = 0; i <= 16; i++) {
  const t = i / 16;
  const x = -5.6 + t * 11.2;
  const y = 3.85 - Math.sin(t * Math.PI) * 0.34 - Math.sin(t * Math.PI * 2) * 0.08;
  fairyPts.push(new THREE.Vector3(x, y, -4.22));
  if (i > 0 && i < 16) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), bulbMats[i % 2]);
    bulb.position.set(x, y - 0.06, -4.22);
    room.add(bulb);
  }
}
const wireGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fairyPts), 32, 0.015, 6, false);
room.add(new THREE.Mesh(wireGeo, matInk));

// Hanging pastel pennant bunting (clear of central framed wallpaper & BURI TABADI sign)
const pennantColors = [0xFF8FA8, 0xFFD23F, 0x9BE0CC, 0xFFF8EE];
for (let i = 0; i < 11; i++) {
  const t = (i + 0.5) / 11;
  const x = -5.0 + t * 10.0;
  if (Math.abs(x) < 1.55) continue;
  const y = 3.6 - Math.sin(t * Math.PI) * 0.2;
  const tri = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.36, 3),
    new THREE.MeshStandardMaterial({ color: pennantColors[i % pennantColors.length], roughness: 0.78 })
  );
  tri.rotation.x = Math.PI;
  tri.scale.set(1, 1, 0.16);
  tri.position.set(x, y - 0.18, -4.28);
  room.add(tri);
}

/* -------------------- Cute Decorative Props -------------------- */
function makePottedPlant(scale = 1) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.2, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: 0xD98664, roughness: 0.8 })
  );
  pot.position.y = 0.21;
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 16), new THREE.MeshStandardMaterial({ color: 0x5B3F2E }));
  soil.position.y = 0.41;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0x5A8F58 }));
  stem.position.y = 0.68;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x6BB676, roughness: 0.62 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), leafMat);
    leaf.scale.set(1.1, 0.65, 0.9);
    leaf.position.set(Math.cos(a) * 0.19, 0.9 + (i % 2) * 0.16, Math.sin(a) * 0.19);
    g.add(leaf);
  }
  const topLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), leafMat);
  topLeaf.position.y = 1.18;
  g.add(pot, soil, stem, topLeaf);
  g.scale.setScalar(scale);
  return addShadows(g);
}

const plantL = makePottedPlant(1.08);
plantL.position.set(-5.15, 0, 2.2);
const plantR = makePottedPlant(1.0);
plantR.position.set(5.1, 0, 2.2);
const plantSill = makePottedPlant(0.45);
plantSill.position.set(-5.85, 1.3, -0.75);
room.add(plantL, plantR, plantSill);

// Cute stack of pastel shipping boxes on right side
const boxPink = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.62), new THREE.MeshStandardMaterial({ color: 0xF9BAC9, roughness: 0.8 }));
boxPink.position.set(4.85, 0.22, 0.25);
boxPink.rotation.y = -0.25;
const boxYel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.48), new THREE.MeshStandardMaterial({ color: 0xFFE388, roughness: 0.8 }));
boxYel.position.set(4.88, 0.62, 0.22);
boxYel.rotation.y = 0.15;
room.add(addShadows(boxPink), addShadows(boxYel));

// Cute round pink pouf seat on left side
const pouf = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16), velvetMat(0xFFAEC3, 0xFFEFF4));
pouf.scale.set(1.1, 0.56, 1.1);
pouf.position.set(-4.65, 0.27, 0.45);
room.add(addShadows(pouf));

/* -------------------- Counter, Shelving Units & Center Island -------------------- */
// Back-center counter holding cash register & Buri Buri mascot podium
const counter = new THREE.Group();
const cBody = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.96, 1.05), matOak);
cBody.position.y = 0.48;
const cFrontPanel = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.72, 0.08), matCream);
cFrontPanel.position.set(0, 0.47, 0.52);
const cTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 1.2), matCream);
cTop.position.y = 1.01;
// cute miniature pink cash register with keypad dots
const regBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.36), new THREE.MeshStandardMaterial({ color: 0xFF8FA8, roughness: 0.4 }));
regBase.position.set(-0.98, 1.16, 0.02);
for (let r = 0; r < 2; r++) {
  for (let c = 0; c < 3; c++) {
    const key = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.03, 0.045), matCream);
    key.position.set(-1.08 + c * 0.1, 1.265, 0.09 + r * 0.06);
    counter.add(key);
  }
}
const regTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.08), matIndigo);
regTop.position.set(-0.98, 1.36, -0.08);
const regScr = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.15), new THREE.MeshBasicMaterial({ color: 0xBDF2E3 }));
regScr.position.set(-0.98, 1.36, -0.036);
// kraft shopping bag on right end of counter with handles
const bag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.18), new THREE.MeshStandardMaterial({ color: 0xE6C79E, roughness: 0.85 }));
bag.position.set(1.06, 1.23, 0.1);
bag.rotation.y = -0.35;
const handleF = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 14, Math.PI), matGold);
handleF.position.set(1.03, 1.4, 0.16);
handleF.rotation.y = -0.35;
counter.add(handleF);
// yellow cushion podium for mascot
const podium = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.08, 28), matGold);
podium.position.set(0, 1.09, 0.02);

counter.add(cBody, cFrontPanel, cTop, regBase, regTop, regScr, bag, podium);
counter.position.set(0, 0, -3.15);
addShadows(counter);
room.add(counter);

// Helper to build a 2-tier boutique wooden shelving unit with scalloped awning
function buildShelfUnit(label, awningColor) {
  const g = new THREE.Group();
  const w = 3.25;
  const d = 0.92;
  // Side panels
  const sideGeo = new THREE.BoxGeometry(0.12, 2.42, d);
  const leftS = new THREE.Mesh(sideGeo, matOak);
  leftS.position.set(-w / 2, 1.21, 0);
  const rightS = new THREE.Mesh(sideGeo, matOak);
  rightS.position.set(w / 2, 1.21, 0);
  // Backboard
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, 2.42, 0.1), matCream);
  back.position.set(0, 1.21, -d / 2 + 0.05);
  // Shelves with generous headroom for tall bunny ears (t2 - t1 = 0.90m!)
  const plankGeo = new THREE.BoxGeometry(w + 0.08, 0.08, d + 0.06);
  const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.16, d + 0.12), matOakDark);
  base.position.y = 0.08;
  const t1 = new THREE.Mesh(plankGeo, matOak);
  t1.position.y = 0.74;
  const t2 = new THREE.Mesh(plankGeo, matOak);
  t2.position.y = 1.64;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.12, d + 0.2), matOakDark);
  roof.position.y = 2.42;

  // Striped tilted mini awning
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.28, 0.08, 0.62),
    new THREE.MeshStandardMaterial({ map: makeAwningTexture(awningColor, "#FFF8EE"), roughness: 0.72 })
  );
  awning.rotation.x = 0.42;
  awning.position.set(0, 2.52, d / 2 - 0.08);

  // Header sign (widened to fit longer Vietnamese titles cleanly with generous padding)
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(2.58, 0.44, 0.08),
    new THREE.MeshStandardMaterial({ map: makeSignTexture(label, "#FFF8EE", "#241C1E", awningColor, 580, 108), roughness: 0.5 })
  );
  sign.position.set(0, 2.86, 0.06);

  g.add(leftS, rightS, back, base, t1, t2, roof, awning, sign);
  return addShadows(g);
}

const shelfLeft = buildShelfUnit("CÁC MẪU DỄ THƯƠNG", "#FF7F9E");
shelfLeft.position.set(-3.65, 0, -2.55);
shelfLeft.rotation.y = 0.36;
room.add(shelfLeft);

const shelfRight = buildShelfUnit("CÁC MẪU BÁNH", "#59C5A9");
shelfRight.position.set(3.65, 0, -2.55);
shelfRight.rotation.y = -0.36;
room.add(shelfRight);

// Center Island Table for Gift Combo Box
const island = new THREE.Group();
const islLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.74, 24), matBlushWall);
islLeg.position.y = 0.37;
const islTop = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.15, 0.12, 36), matCream);
islTop.position.y = 0.79;
const islRim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.045, 12, 48), matOak);
islRim.rotation.x = Math.PI / 2;
islRim.position.y = 0.8;
island.add(islLeg, islTop, islRim);
island.position.set(0, 0, 1.25);
addShadows(island);
room.add(island);

/* -------------------- Interactive Registry & Physics -------------------- */
const interactiveItems = []; // { id, productId?, isMascot?, group, hitMesh, squishTimer, hoverRing }

function registerSquishy(group, opts) {
  const hitRadius = opts.hitRadius || 0.42;
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(hitRadius, 10, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hit.position.y = opts.hitOffsetY ?? 0.22;
  hit.userData = { itemRefIndex: interactiveItems.length };
  group.add(hit);

  const entry = {
    group,
    hitMesh: hit,
    productId: opts.productId || null,
    isMascot: !!opts.isMascot,
    baseScale: group.scale.clone(),
    baseY: group.position.y,
    squishTime: -1,
    hoverRing: opts.hoverRing || null,
    label: opts.label || "",
    priceText: opts.priceText || ""
  };
  interactiveItems.push(entry);
  return entry;
}

/* -------------------- Build 3D Owner Pig (Buri Tabadi — IMG_5292.jpeg) -------------------- */
// Keep soft pink materials for shelf taba toys
const pigPink = velvetMat(0xFBB4C4, 0xFFEBF0, 0.78);
const pigSnoutMat = velvetMat(0xF690A9, 0xFFE0E8, 0.82);
const pigCheekMat = jellyMat(0xFF7FA0, 0.2);

// Authentic owner pig materials matching IMG_5292.jpeg
const ownerPink = velvetMat(0xE4A6A0, 0xF7CFCB, 0.8);
const ownerNostrilMat = new THREE.MeshStandardMaterial({ color: 0x6A3112, roughness: 0.7 });
const ownerPantsMat = new THREE.MeshStandardMaterial({ color: 0x6F669E, roughness: 0.82 });
const ownerRedMat = new THREE.MeshStandardMaterial({ color: 0xC93D41, roughness: 0.45 });
const ownerGoldMat = new THREE.MeshStandardMaterial({ color: 0xEED055, roughness: 0.35, metalness: 0.25 });

const mascotGroup = new THREE.Group();

// Chubby salmon-pink torso
const mBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.39, 0.48, 22), ownerPink);
mBody.position.y = 0.47;

// Two tiny cute chest dots (exact parody detail from IMG_5292.jpeg)
[-0.14, 0.14].forEach((cx) => {
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), matInk);
  dot.position.set(cx, 0.56, 0.34);
  mascotGroup.add(dot);
});

// Purple-violet samurai pants (IMG_5292.jpeg!)
const hakama = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.42, 0.28, 22), ownerPantsMat);
hakama.position.y = 0.24;

// Toy katana sword tucked diagonally into right waist (clear below chest dots & snout!)
const swordGroup = new THREE.Group();
const sHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.32, 12), ownerRedMat);
sHandle.position.y = 0.18;
const sPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.09, 12), ownerGoldMat);
sPommel.position.y = 0.34;
const sGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.032, 16), ownerGoldMat);
sGuard.position.y = 0.02;
const sSheath = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.28, 12), ownerRedMat);
sSheath.position.y = -0.14;
swordGroup.add(sHandle, sPommel, sGuard, sSheath);
swordGroup.position.set(0.35, 0.24, 0.34);
swordGroup.rotation.z = 0.68;
swordGroup.rotation.x = 0.14;
swordGroup.scale.setScalar(0.78);

// Big cheeky head
const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), ownerPink);
mHead.scale.set(1.18, 0.94, 0.96);
mHead.position.y = 0.94;

// Pointy upright triangular pig ears!
const earGeo = new THREE.ConeGeometry(0.15, 0.34, 4);
const earL = new THREE.Mesh(earGeo, ownerPink);
earL.position.set(-0.34, 1.32, 0.02);
earL.rotation.set(0.08, 0.35, 0.38);
const earR = new THREE.Mesh(earGeo, ownerPink);
earR.position.set(0.34, 1.32, 0.02);
earR.rotation.set(0.08, -0.35, -0.38);

// Huge plump wide peanut-shaped snout with double chestnut-brown nostrils!
const snoutL = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), ownerPink);
snoutL.scale.set(1.06, 0.86, 0.72);
snoutL.position.set(-0.14, 0.85, 0.36);
const snoutR = snoutL.clone();
snoutR.position.x = 0.14;
const snoutBridge = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), ownerPink);
snoutBridge.scale.set(1.2, 0.75, 0.68);
snoutBridge.position.set(0, 0.86, 0.35);

const chin = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), ownerPink);
chin.scale.set(1.1, 0.68, 0.6);
chin.position.set(0, 0.72, 0.35);

const nosL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), ownerNostrilMat);
nosL.scale.set(0.95, 1.0, 0.4);
nosL.position.set(-0.16, 0.855, 0.485);
const nosR = nosL.clone();
nosR.position.x = 0.16;

// Asymmetric eyes (tiny left dot + big round right eye — hilarious IMG_5292 signature!)
const eyeGroupL = new THREE.Group();
const eyeBallL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), matInk);
eyeGroupL.add(eyeBallL);
eyeGroupL.position.set(-0.22, 1.04, 0.375);

const eyeGroupR = new THREE.Group();
const eyeBallR = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), matInk);
eyeGroupR.add(eyeBallR);
eyeGroupR.position.set(0.22, 1.035, 0.375);

// Thick fierce slanted black samurai eyebrows (cleanly separated above eyes!)
const browL = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.062, 0.06), matInk);
browL.position.set(-0.22, 1.18, 0.39);
browL.rotation.z = -0.32;
const browR = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.062, 0.06), matInk);
browR.position.set(0.22, 1.18, 0.39);
browR.rotation.z = 0.32;

// Short stubby hooves / legs
const hoofMat = new THREE.MeshStandardMaterial({ color: 0xF5D2CC, roughness: 0.75 });
const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.16, 12), hoofMat);
legL.position.set(-0.17, 0.08, 0.02);
const legR = legL.clone();
legR.position.x = 0.17;

// Arms confidently resting akimbo near hips (right arm rocks gently via waveArmPivot!)
const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 10), ownerPink);
armL.position.set(-0.42, 0.48, 0.04);
armL.rotation.z = -0.52;

const waveArmPivot = new THREE.Group();
waveArmPivot.position.set(0.36, 0.58, 0.04);
const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 10), ownerPink);
armR.position.set(0.12, -0.09, 0.02);
armR.rotation.z = 0.58;
waveArmPivot.add(armR);

// Curly tail in back
const tail = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 16, Math.PI * 1.7), ownerPink);
tail.position.set(0, 0.36, -0.4);
tail.rotation.y = Math.PI / 2;

mascotGroup.add(
  mBody, hakama, swordGroup, mHead, earL, earR,
  snoutL, snoutR, snoutBridge, chin, nosL, nosR,
  eyeGroupL, eyeGroupR, browL, browR,
  legL, legR, armL, waveArmPivot, tail
);
mascotGroup.position.set(0, 1.13, -3.13);
addShadows(mascotGroup);
room.add(mascotGroup);

const mascotEntry = registerSquishy(mascotGroup, {
  isMascot: true,
  hitRadius: 0.74,
  hitOffsetY: 0.72,
  label: "Chủ tiệm Buri Tabadi (Bấm để trò chuyện!)"
});

/* -------------------- Sculpt All 11 Taba Squishy 3D Models -------------------- */
function buildTabaModel(id) {
  const g = new THREE.Group();

  if (id === "heo-buri-vip") {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), pigPink);
    body.scale.set(1.08, 1.0, 0.96);
    body.position.y = 0.21;
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.032, 10, 24), matIndigo);
    sash.rotation.x = Math.PI / 2;
    sash.position.y = 0.16;
    const knotMini = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), matIndigo);
    knotMini.position.set(0, 0.16, 0.23);
    const sn = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), pigSnoutMat);
    sn.scale.set(1.25, 0.85, 0.6);
    sn.position.set(0, 0.24, 0.2);
    const ckL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), pigCheekMat);
    ckL.scale.set(1.1, 0.8, 0.35);
    ckL.position.set(-0.14, 0.22, 0.175);
    const ckR = ckL.clone();
    ckR.position.x = 0.14;
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), pigPink);
    eL.scale.set(0.7, 1.0, 0.4);
    eL.position.set(-0.17, 0.4, 0.04);
    eL.rotation.z = 0.7;
    const eR = eL.clone();
    eR.position.x = 0.17;
    eR.rotation.z = -0.7;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), matInk);
    eyeL.position.set(-0.075, 0.3, 0.185);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.075;
    g.add(body, sash, knotMini, sn, ckL, ckR, eL, eR, eyeL, eyeR);
  } else if (id === "heo-hong-ngu") {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), jellyMat(0xFFC1CE, 0.25));
    body.scale.set(1.05, 0.78, 1.38);
    body.position.y = 0.14;
    const sn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), pigSnoutMat);
    sn.scale.set(1.2, 0.85, 0.55);
    sn.position.set(0, 0.13, 0.27);
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), pigSnoutMat);
    eL.scale.set(0.85, 0.4, 1.0);
    eL.position.set(-0.13, 0.24, 0.16);
    eL.rotation.z = 0.45;
    const eR = eL.clone();
    eR.position.x = 0.13;
    eR.rotation.z = -0.45;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matInk);
    eyeL.position.set(-0.07, 0.19, 0.23);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.07;
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.015, 8, 12), pigSnoutMat);
    t.position.set(0, 0.14, -0.27);
    g.add(body, sn, eL, eR, eyeL, eyeR, t);
  } else if (id === "capybara-quyt") {
    const capMat = velvetMat(0xB8825B, 0xDFBA98, 0.88);
    const snoutMat = velvetMat(0x8D5C3E, 0xC49574, 0.9);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), capMat);
    body.scale.set(0.96, 1.02, 1.12);
    body.position.y = 0.2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), capMat);
    head.scale.set(0.96, 0.88, 1.15);
    head.position.set(0, 0.36, 0.09);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.092, 16, 14), snoutMat);
    nose.scale.set(1.12, 0.82, 0.92);
    nose.position.set(0, 0.34, 0.24);
    const nDotL = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), matInk);
    nDotL.position.set(-0.032, 0.355, 0.315);
    const nDotR = nDotL.clone();
    nDotR.position.x = 0.032;
    g.add(nDotL, nDotR);
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), snoutMat);
    earL.position.set(-0.12, 0.48, 0.04);
    const earR = earL.clone();
    earR.position.x = 0.12;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), matInk);
    eyeL.position.set(-0.08, 0.4, 0.22);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.08;
    // Glossy orange yuzu fruit on top!
    const yuzu = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 14), jellyMat(0xFF931E, 0.2));
    yuzu.scale.set(1.05, 0.88, 1.05);
    yuzu.position.set(0, 0.54, 0.08);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), jellyMat(0x4CB35A, 0.3));
    leaf.scale.set(1.3, 0.35, 0.65);
    leaf.position.set(0.035, 0.61, 0.08);
    leaf.rotation.z = 0.4;
    g.add(body, head, nose, earL, earR, eyeL, eyeR, yuzu, leaf);
  } else if (id === "gau-dau-mochi") {
    const fur = velvetMat(0xFFB8CA, 0xFFF0F4, 0.88);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 16), fur);
    body.scale.set(1.04, 0.98, 0.96);
    body.position.y = 0.2;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), velvetMat(0xFFF6DF, 0xFFFFFF));
    belly.scale.set(1.0, 0.92, 0.45);
    belly.position.set(0, 0.14, 0.18);
    const earL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), fur);
    earL.position.set(-0.14, 0.39, 0.02);
    const earR = earL.clone();
    earR.position.x = 0.14;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), matInk);
    eyeL.position.set(-0.07, 0.27, 0.185);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.07;
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), new THREE.MeshStandardMaterial({ color: 0x7A4B4E }));
    nose.position.set(0, 0.245, 0.2);
    // Strawberry leaf crown
    const leafMat = velvetMat(0x74BD6E, 0xCBEAC7);
    for (let i = 0; i < 4; i++) {
      const lf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.11, 6), leafMat);
      lf.position.y = 0.41;
      lf.rotation.z = Math.PI * 0.42;
      lf.rotation.y = (i / 4) * Math.PI * 2;
      g.add(lf);
    }
    g.add(body, belly, earL, earR, eyeL, eyeR, nose);
  } else if (id === "tho-trang-daifuku") {
    const mochi = velvetMat(0xFFFCF7, 0xFFFFFF, 0.9);
    const inner = velvetMat(0xFFBCCB, 0xFFEFF3, 0.85);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16), mochi);
    body.scale.set(1.06, 0.88, 1.12);
    body.position.y = 0.17;
    const earL = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.15, 6, 10), mochi);
    earL.scale.set(0.85, 1.0, 0.52);
    earL.position.set(-0.075, 0.4, 0.02);
    earL.rotation.z = 0.14;
    const earR = earL.clone();
    earR.position.x = 0.075;
    earR.rotation.z = -0.14;
    const inL = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.09, 4, 8), inner);
    inL.scale.set(0.85, 1.0, 0.35);
    inL.position.set(-0.075, 0.4, 0.045);
    inL.rotation.z = 0.14;
    const inR = inL.clone();
    inR.position.x = 0.075;
    inR.rotation.z = -0.14;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), matInk);
    eyeL.position.set(-0.07, 0.22, 0.2);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.07;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), mochi);
    puff.position.set(0, 0.14, -0.23);
    g.add(body, earL, earR, inL, inR, eyeL, eyeR, puff);
  } else if (id === "chan-meo-dao" || id === "chan-meo-den") {
    const isBlack = id === "chan-meo-den";
    const baseMat = isBlack ? velvetMat(0x2F2B2E, 0x706870, 0.85) : jellyMat(0xFFC2CE, 0.24);
    const padMat = isBlack ? velvetMat(0xF8B0C2, 0xFFE8EE, 0.65) : jellyMat(0xFF8AA8, 0.16);
    const pawGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.14, 24), baseMat);
    base.scale.set(1.06, 1.0, 0.94);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 12), padMat);
    palm.scale.set(1.18, 0.52, 0.85);
    palm.position.set(0, 0.068, 0.055);
    pawGroup.add(base, palm);
    const toes = [
      [-0.14, -0.06],
      [-0.055, -0.13],
      [0.055, -0.13],
      [0.14, -0.06]
    ];
    toes.forEach(([tx, tz]) => {
      const toeBump = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), baseMat);
      toeBump.scale.set(1, 0.8, 1);
      toeBump.position.set(tx * 1.15, 0.0, tz * 1.15);
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), padMat);
      pad.scale.set(0.85, 0.52, 1.08);
      pad.position.set(tx * 1.08, 0.072, tz * 1.05);
      pawGroup.add(toeBump, pad);
    });
    // Tilt forward toward camera like a real display cushion
    pawGroup.rotation.x = 0.62;
    pawGroup.position.y = 0.21;
    g.add(pawGroup);
  } else if (id === "pho-mai-thuy-si") {
    const chShape = new THREE.Shape();
    chShape.moveTo(-0.26, -0.16);
    chShape.lineTo(0.28, -0.16);
    chShape.lineTo(0.08, 0.22);
    chShape.closePath();
    const cheeseMat = velvetMat(0xFFE06D, 0xFFF7CE, 0.78);
    const wedge = new THREE.Mesh(
      new THREE.ExtrudeGeometry(chShape, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4 }),
      cheeseMat
    );
    wedge.geometry.center();
    const holeMat = new THREE.MeshStandardMaterial({ color: 0xE6B93A, roughness: 0.9 });
    [
      [-0.08, 0.0, 0.145, 0.048],
      [0.08, -0.05, 0.145, 0.058],
      [0.03, 0.09, 0.145, 0.034]
    ].forEach(([hx, hy, hz, hr]) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(hr, 12, 10), holeMat);
      h.scale.set(1, 1, 0.25);
      h.position.set(hx, hy, hz);
      wedge.add(h);
    });
    wedge.position.y = 0.22;
    wedge.rotation.y = -0.35;
    g.add(wedge);
  } else if (id === "banh-mi-bo") {
    const bShape = new THREE.Shape();
    bShape.moveTo(-0.2, -0.18);
    bShape.lineTo(0.2, -0.18);
    bShape.lineTo(0.2, 0.08);
    bShape.absarc(0.08, 0.12, 0.12, 0, Math.PI, false);
    bShape.absarc(-0.08, 0.12, 0.12, 0, Math.PI, false);
    bShape.closePath();
    const crust = new THREE.Mesh(
      new THREE.ExtrudeGeometry(bShape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 4 }),
      velvetMat(0xD49354, 0xF0C79A, 0.85)
    );
    crust.geometry.center();
    const crumb = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.34, 0.04), velvetMat(0xFFF3DC, 0xFFFFFF, 0.9));
    crumb.position.z = 0.09;
    const melt = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), jellyMat(0xFFE174, 0.15));
    melt.scale.set(1.2, 1.0, 0.22);
    melt.position.set(0, 0.02, 0.12);
    const butter = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.065), jellyMat(0xFFF099, 0.18));
    butter.position.set(0, 0.03, 0.145);
    butter.rotation.z = 0.16;
    const toast = new THREE.Group();
    toast.add(crust, crumb, melt, butter);
    toast.rotation.x = -0.3;
    toast.position.y = 0.24;
    g.add(toast);
  } else if (id === "dao-tien-nhung") {
    const pMat = velvetMat(0xFFB3C1, 0xFFF3F6, 0.82);
    const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.175, 18, 16), pMat);
    lobeL.position.set(-0.065, 0.2, 0);
    const lobeR = new THREE.Mesh(new THREE.SphereGeometry(0.175, 18, 16), pMat);
    lobeR.position.set(0.065, 0.2, 0);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.12, 14), velvetMat(0xFFD6DC, 0xFFFFFF, 0.82));
    tip.position.set(0, 0.37, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.09, 8), matOakDark);
    stem.position.set(0, 0.42, 0);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), jellyMat(0x52B862, 0.26));
    leaf.scale.set(1.4, 0.25, 0.7);
    leaf.position.set(0.09, 0.41, 0.02);
    leaf.rotation.z = 0.35;
    g.add(lobeL, lobeR, tip, stem, leaf);
  } else if (id === "combo-4-buri") {
    // Open cream gift box with pink tissue puffs, yellow ribbon & 4 mini squishies inside!
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xF5E7D2, roughness: 0.8 });
    const tissueMat = new THREE.MeshStandardMaterial({ color: 0xFFC5D5, roughness: 0.92 });
    const bW = 1.24, bD = 1.04, bH = 0.26;
    const base = new THREE.Mesh(new THREE.BoxGeometry(bW, 0.06, bD), boxMat);
    base.position.y = 0.03;
    const wF = new THREE.Mesh(new THREE.BoxGeometry(bW, bH, 0.05), boxMat);
    wF.position.set(0, bH / 2, bD / 2);
    const wB = wF.clone();
    wB.position.z = -bD / 2;
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.05, bH, bD), boxMat);
    wL.position.set(-bW / 2, bH / 2, 0);
    const wR = wL.clone();
    wR.position.x = bW / 2;
    // tissue bed
    const tissue = new THREE.Mesh(new THREE.BoxGeometry(bW - 0.1, 0.12, bD - 0.1), tissueMat);
    tissue.position.y = 0.1;
    // Low tilted lid resting gracefully behind box (never blocks Buri Buri counter!)
    const lid = new THREE.Mesh(new THREE.BoxGeometry(bW + 0.06, 0.045, bD * 0.55), new THREE.MeshStandardMaterial({ color: 0xFFF8EE, roughness: 0.72 }));
    lid.position.set(0.32, 0.12, -0.78);
    lid.rotation.x = 0.32;
    lid.rotation.y = -0.22;
    // yellow ribbon bow accent on front edge
    const rib = new THREE.Mesh(new THREE.BoxGeometry(bW + 0.04, 0.07, 0.08), matGold);
    rib.position.set(0, 0.12, bD / 2 + 0.01);
    const bowA = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.032, 8, 16), matGold);
    bowA.position.set(-0.08, 0.17, bD / 2 + 0.05);
    bowA.rotation.y = 0.4;
    const bowB = bowA.clone();
    bowB.position.x = 0.08;
    bowB.rotation.y = -0.4;

    g.add(base, wF, wB, wL, wR, tissue, lid, rib, bowA, bowB);

    // 4 cute mini squishies cleanly spaced inside!
    const m1 = buildTabaModel("heo-hong-ngu");
    m1.scale.setScalar(0.84);
    m1.position.set(-0.34, 0.14, -0.24);
    const m2 = buildTabaModel("chan-meo-dao");
    m2.scale.setScalar(0.86);
    m2.position.set(0.34, 0.14, -0.26);
    const m3 = buildTabaModel("pho-mai-thuy-si");
    m3.scale.setScalar(0.82);
    m3.position.set(-0.33, 0.12, 0.23);
    const m4 = buildTabaModel("banh-mi-bo");
    m4.scale.setScalar(0.84);
    m4.position.set(0.33, 0.13, 0.24);
    g.add(m1, m2, m3, m4);
  }

  return addShadows(g);
}

/* -------------------- Place All 11 Products on Shelves & Island -------------------- */
function createDisplaySpot(parent, productId, x, y, z, scale = 1.0, showRiser = true) {
  const prod = findProduct(productId);
  if (!prod) return;

  const spot = new THREE.Group();
  spot.position.set(x, y, z);

  let hoverRing = null;
  if (showRiser) {
    const riser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.41, 0.05, 24),
      matCream
    );
    riser.position.y = 0.025;
    riser.receiveShadow = true;
    spot.add(riser);

    hoverRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.41, 0.025, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0xFF6B8B, transparent: true, opacity: 0.0 })
    );
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.y = 0.04;
    spot.add(hoverRing);

    // Mini price tag standee perched cleanly on front rim of cushion
    const tag = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.16, 0.025),
      new THREE.MeshStandardMaterial({ map: makePriceTagTexture(shortPrice(prod.price)), roughness: 0.5 })
    );
    tag.position.set(0, 0.075, 0.41);
    tag.rotation.x = -0.45;
    spot.add(tag);
  } else {
    hoverRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.032, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0xFF6B8B, transparent: true, opacity: 0.0 })
    );
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.position.y = 0.02;
    spot.add(hoverRing);

    const tag = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.25, 0.035),
      new THREE.MeshStandardMaterial({ map: makePriceTagTexture(shortPrice(prod.price)), roughness: 0.5 })
    );
    tag.position.set(0.0, 0.1, 0.85);
    tag.rotation.x = -0.42;
    spot.add(tag);
  }

  const toy = buildTabaModel(productId);
  toy.scale.setScalar(scale);
  toy.position.y = showRiser ? 0.05 : 0.0;
  spot.add(toy);

  parent.add(spot);

  registerSquishy(toy, {
    productId,
    hoverRing,
    hitRadius: showRiser ? 0.44 : 0.85,
    hitOffsetY: showRiser ? 0.24 : 0.3,
    label: prod.name,
    priceText: formatVND(prod.price)
  });
}

// Left Shelf — "CÁC MẪU DỄ THƯƠNG" (5 cute designs, generous headroom on lower shelf!)
createDisplaySpot(shelfLeft, "heo-hong-ngu",      -1.0, 1.68, 0.06, 1.15);
createDisplaySpot(shelfLeft, "heo-buri-vip",       0.0, 1.68, 0.06, 1.22);
createDisplaySpot(shelfLeft, "capybara-quyt",      1.0, 1.68, 0.06, 1.12);
createDisplaySpot(shelfLeft, "gau-dau-mochi",     -0.55, 0.78, 0.06, 1.18);
createDisplaySpot(shelfLeft, "tho-trang-daifuku",  0.55, 0.78, 0.06, 1.12);

// Right Shelf — "CÁC MẪU BÁNH" (5 paws & pastry/food designs)
createDisplaySpot(shelfRight, "chan-meo-dao",     -1.0, 1.68, 0.06, 1.2);
createDisplaySpot(shelfRight, "chan-meo-den",      0.0, 1.68, 0.06, 1.2);
createDisplaySpot(shelfRight, "dao-tien-nhung",    1.0, 1.68, 0.06, 1.16);
createDisplaySpot(shelfRight, "pho-mai-thuy-si",  -0.55, 0.78, 0.06, 1.2);
createDisplaySpot(shelfRight, "banh-mi-bo",        0.55, 0.78, 0.06, 1.2);

// Center Island Table — Featured Combo Gift Box!
createDisplaySpot(island, "combo-4-buri", 0, 0.85, 0.02, 1.05, false);

/* -------------------- Floating Pastel Sparkle Dust -------------------- */
const dustCount = 65;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPos[i * 3] = (Math.random() - 0.5) * 11;
  dustPos[i * 3 + 1] = 0.6 + Math.random() * 3.8;
  dustPos[i * 3 + 2] = (Math.random() - 0.5) * 7.5;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dustPoints = new THREE.Points(
  dustGeo,
  new THREE.PointsMaterial({ color: 0xFFE38E, size: 0.09, transparent: true, opacity: 0.72 })
);
scene.add(dustPoints);

/* -------------------- Camera Tour Presets -------------------- */
const ZONES = {
  overview: { pos: new THREE.Vector3(0.3, 3.8, 9.6), target: new THREE.Vector3(0, 1.45, -1.0) },
  exterior: { pos: new THREE.Vector3(1.2, 10.2, 26.8), target: new THREE.Vector3(0.2, 1.25, -1.5) },
  mascot:   { pos: new THREE.Vector3(0.0, 2.65, 2.35), target: new THREE.Vector3(0.0, 2.15, -3.15) },
  pets:     { pos: new THREE.Vector3(-1.35, 2.38, 2.35), target: new THREE.Vector3(-3.65, 1.52, -2.55) },
  food:     { pos: new THREE.Vector3(1.35, 2.38, 2.35), target: new THREE.Vector3(3.65, 1.52, -2.55) },
  combo:    { pos: new THREE.Vector3(0.55, 2.75, 4.45), target: new THREE.Vector3(0, 0.88, 1.25) }
};

let camAnim = null;
function glideTo(pos, target, duration = 0.9) {
  camAnim = {
    startPos: camera.position.clone(),
    startTgt: controls.target.clone(),
    endPos: pos.clone(),
    endTgt: target.clone(),
    elapsed: 0,
    duration
  };
}

function setActiveZoneBtn(zoneKey) {
  document.querySelectorAll(".zone-btn").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.zone === zoneKey);
  });
}

/* Register animated BURI BUS 01 as clickable/hoverable! */
if (exterior.busGroup) {
  const busHit = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 2.4, 1.9),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  busHit.position.set(0, 1.25, 0);
  busHit.userData = { itemRefIndex: interactiveItems.length };
  exterior.busGroup.add(busHit);
  interactiveItems.push({
    group: exterior.busGroup,
    hitMesh: busHit,
    productId: null,
    isMascot: false,
    isBus: true,
    baseScale: exterior.busGroup.scale.clone(),
    squishTime: -1,
    hoverRing: null,
    label: "Xe buýt BURI 01 (Bấm để bấm còi!)",
    priceText: ""
  });
}

/* -------------------- Playable 3D Avatar (Kids + Owner Heo Buri) -------------------- */
let playerAvatar = null;
let playerHitEntryIndex = -1;
const CUSTOMER_SPAWN = new THREE.Vector3(-3.45, 0.0, 1.55);
const OWNER_SPAWN = new THREE.Vector3(0.0, 0.0, -1.75);
let playerPos = CUSTOMER_SPAWN.clone();

function refreshHitMeshes() {
  hitMeshes = interactiveItems.filter((it) => it.hitMesh && !it.isDisabled).map((it) => it.hitMesh);
}

/* -------------------- Raycasting & Hover / Click -------------------- */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hitMeshes = interactiveItems.map((it) => it.hitMesh);
const tooltip = document.getElementById("hover-tooltip");

function spawnPlayerAvatar(user) {
  if (playerAvatar) {
    scene.remove(playerAvatar.root);
    playerAvatar = null;
  }
  if (playerHitEntryIndex >= 0) {
    interactiveItems[playerHitEntryIndex] = { ...interactiveItems[playerHitEntryIndex], hitMesh: null, isDisabled: true };
    playerHitEntryIndex = -1;
  }

  const isOwnerBuri = !!(user && (user.characterId === "buri_owner" || user.role === "owner"));
  // Hide static counter statue while the owner is actively controlling playable Heo Buri
  mascotGroup.visible = !isOwnerBuri;
  mascotEntry.isDisabled = isOwnerBuri;
  refreshHitMeshes();

  const hudHint = document.getElementById("hud-hint");
  if (!user) {
    if (hudHint) hudHint.textContent = "Kéo để xoay 360° · Cuộn để zoom · Chạm vào từng bé taba để bóp & mua!";
    return;
  }

  playerPos.copy(isOwnerBuri ? OWNER_SPAWN : CUSTOMER_SPAWN);
  playerAvatar = buildCharacter3D(user.characterId, user.nickname);
  playerAvatar.root.position.copy(playerPos);
  playerAvatar.root.rotation.y = isOwnerBuri ? 0.0 : 0.35;
  scene.add(playerAvatar.root);

  playerHitEntryIndex = interactiveItems.length;
  playerAvatar.hitMesh.userData = { itemRefIndex: playerHitEntryIndex };
  interactiveItems.push({
    group: playerAvatar.root,
    hitMesh: playerAvatar.hitMesh,
    productId: null,
    isMascot: false,
    isPlayer: true,
    baseScale: playerAvatar.root.scale.clone(),
    squishTime: -1,
    hoverRing: null,
    label: isOwnerBuri
      ? `👑 ${user.nickname} (Chủ tiệm Heo Buri) — Nhấn W A S D để đi tự do!`
      : `${user.nickname} (${playerAvatar.character.name}) — Bấm để nhảy!`,
    priceText: ""
  });
  refreshHitMeshes();

  playerAvatar.triggerHop();
  if (isOwnerBuri) {
    if (hudHint) hudHint.textContent = "Chủ tiệm Heo Buri: Dùng W A S D / mũi tên để đi tự do · Kéo để xoay 360°";
    showBubble("Chủ tiệm Buri Tabadi đã vào ca! Dùng W A S D / mũi tên để di chuyển tự do khắp quán nhé~");
    playSquishPop(0.95);
  } else {
    if (hudHint) hudHint.textContent = store.walkMode
      ? "Dùng W A S D / phím mũi tên để đi dạo · Kéo để quay đầu · Chạm bé taba để xem"
      : "Kéo để xoay 360° · Cuộn để zoom · Chạm vào từng bé taba để bóp & mua!";
    showBubble(`Xin chào ${user.nickname}! Cùng ${playerAvatar.character.name} dạo quán Buri Tabadi nhé~`);
    playSquishPop(1.18);
  }
}

let pointerDownAt = { x: 0, y: 0 };
let hoveredEntry = null;

function updatePointer(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener("pointermove", (e) => {
  updatePointer(e.clientX, e.clientY);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(hitMeshes, false);

  if (hits.length > 0) {
    const entry = interactiveItems[hits[0].object.userData.itemRefIndex];
    if (hoveredEntry !== entry) {
      if (hoveredEntry && hoveredEntry.hoverRing) hoveredEntry.hoverRing.material.opacity = 0;
      hoveredEntry = entry;
      if (entry.hoverRing) entry.hoverRing.material.opacity = 0.9;
    }
    renderer.domElement.style.cursor = "pointer";
    tooltip.style.left = e.clientX + "px";
    tooltip.style.top = e.clientY + "px";
    tooltip.innerHTML = (entry.isMascot || entry.isBus || entry.isPlayer)
      ? escapeHTML(entry.label)
      : `${escapeHTML(entry.label)}<span class="tt-price">${escapeHTML(entry.priceText)}</span>`;
    tooltip.classList.add("is-visible");
  } else {
    if (hoveredEntry && hoveredEntry.hoverRing) hoveredEntry.hoverRing.material.opacity = 0;
    hoveredEntry = null;
    renderer.domElement.style.cursor = store.walkMode ? "move" : "grab";
    tooltip.classList.remove("is-visible");
  }
});

renderer.domElement.addEventListener("pointerdown", (e) => {
  pointerDownAt = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener("pointerup", (e) => {
  const dist = Math.hypot(e.clientX - pointerDownAt.x, e.clientY - pointerDownAt.y);
  if (dist > 6) return; // user dragged to orbit, ignore click

  updatePointer(e.clientX, e.clientY);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(hitMeshes, false);
  if (!hits.length) return;

  const entry = interactiveItems[hits[0].object.userData.itemRefIndex];
  if (entry.isPlayer && playerAvatar) {
    playSquishPop(1.24);
    playerAvatar.triggerHop();
    showBubble(playerAvatar.character.quote);
    return;
  }
  if (entry.isBus) {
    playBusHorn();
    exterior.triggerBusHop();
    showBubble("Tít tít! Xe buýt BURI 01 ghé quán café taba nè~");
    return;
  }
  entry.squishTime = 0;

  if (entry.isMascot) {
    playSquishPop(0.82);
    store.quoteIdx = (store.quoteIdx + 1) % QUOTES.length;
    showBubble(QUOTES[store.quoteIdx]);
  } else if (entry.productId) {
    playSquishPop(1.08);
    openProductPanel(entry.productId, entry);
  }
});

// Stop camera glide if user manually interacts with orbit controls
controls.addEventListener("start", () => {
  camAnim = null;
});

/* -------------------- Walk Mode (WASD / Arrow Keys / Mobile Pad) -------------------- */
const pressedKeys = new Set();
window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
  const k = e.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
    pressedKeys.add(k);
  }
  if (e.key === "Escape") {
    closeProductPanel();
    closeCartAndModal();
  }
});
window.addEventListener("keyup", (e) => pressedKeys.delete(e.key.toLowerCase()));

document.querySelectorAll(".walk-key").forEach((btn) => {
  const dir = btn.dataset.dir;
  const keyMap = { f: "w", b: "s", l: "a", r: "d" };
  const start = (e) => { e.preventDefault(); pressedKeys.add(keyMap[dir]); };
  const stop = () => pressedKeys.delete(keyMap[dir]);
  btn.addEventListener("pointerdown", start);
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointerleave", stop);
  btn.addEventListener("pointercancel", stop);
});

/* -------------------- Product Detail Panel -------------------- */
const panel = document.getElementById("product-panel");
const panelBody = document.getElementById("panel-body");

function openProductPanel(productId, entryRef) {
  const p = findProduct(productId);
  if (!p) return;
  store.selectedProductId = productId;
  store.selectedScent = p.scents[0];

  const worldPos = new THREE.Vector3();
  entryRef.group.getWorldPosition(worldPos);
  const camOffset = productId === "combo-4-buri"
    ? new THREE.Vector3(0.4, 1.3, 2.35)
    : worldPos.x < -1.5
      ? new THREE.Vector3(1.15, 0.52, 2.05)
      : new THREE.Vector3(-1.15, 0.52, 2.05);
  glideTo(worldPos.clone().add(camOffset), worldPos.clone().add(new THREE.Vector3(0, 0.2, 0)), 0.75);

  const oldPriceHTML = p.originalPrice ? `<span class="panel-old">${formatVND(p.originalPrice)}</span>` : "";
  const incHTML = p.includes
    ? `<ul class="panel-includes">${p.includes.map((l) => `<li>• ${escapeHTML(l)}</li>`).join("")}</ul>`
    : "";

  panelBody.innerHTML = `
    <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" class="panel-photo" />
    <span class="panel-texture">${escapeHTML(p.texture)}</span>
    <h2 class="panel-title">${escapeHTML(p.name)}</h2>
    <div class="panel-price-row">
      <span class="panel-price">${formatVND(p.price)}</span>
      ${oldPriceHTML}
    </div>
    <p class="panel-desc">${escapeHTML(p.fullDesc)}</p>
    ${incHTML}
    <div class="scent-label">Chọn mùi hương / phân loại:</div>
    <div id="panel-scents" class="scent-pills">
      ${p.scents.map((sc, idx) => `
        <button type="button" class="scent-pill${idx === 0 ? " is-active" : ""}" data-scent="${escapeHTML(sc)}">${escapeHTML(sc)}</button>
      `).join("")}
    </div>
    <div class="panel-actions">
      <button type="button" id="panel-squish-btn" class="btn btn-yellow">Bóp thử</button>
      <button type="button" id="panel-add-btn" class="btn btn-primary" style="flex:1">+ Thêm giỏ</button>
    </div>
  `;

  panelBody.querySelectorAll(".scent-pill").forEach((b) => {
    b.addEventListener("click", () => {
      panelBody.querySelectorAll(".scent-pill").forEach((x) => x.classList.remove("is-active"));
      b.classList.add("is-active");
      store.selectedScent = b.dataset.scent;
    });
  });

  document.getElementById("panel-squish-btn").addEventListener("click", () => {
    entryRef.squishTime = 0;
    playSquishPop(1.12);
  });

  document.getElementById("panel-add-btn").addEventListener("click", () => {
    addToCart(p.id, store.selectedScent, 1);
    entryRef.squishTime = 0;
  });

  panel.classList.add("is-open");
}

function closeProductPanel() {
  panel.classList.remove("is-open");
  store.selectedProductId = null;
}

/* -------------------- Shared Cart & Checkout Logic -------------------- */
const backdrop = document.getElementById("backdrop");
const cartDrawer = document.getElementById("cart-drawer");
const checkoutModal = document.getElementById("checkout-modal");

function getCartTotals() {
  let subtotal = 0, qty = 0;
  for (const item of store.cart) {
    const p = findProduct(item.id);
    if (!p) continue;
    subtotal += p.price * item.qty;
    qty += item.qty;
  }
  let discount = 0, applied = null, promoErr = "";
  const code = (store.promoCode || "").trim().toUpperCase();
  if (code) {
    const rule = CFG.promoCodes[code];
    if (!rule) promoErr = "Mã chưa đúng (thử: BURIBURI10, CUSHIN20, FREESHIP)";
    else if (subtotal < rule.minOrder) promoErr = `Đơn tối thiểu ${formatVND(rule.minOrder)} để dùng ${code}`;
    else {
      applied = { code, ...rule };
      if (rule.type === "percent") discount = Math.min(rule.maxDiscount, Math.round((subtotal * rule.value) / 100));
      else if (rule.type === "fixed") discount = rule.value;
    }
  }
  const freeAmt = subtotal >= CFG.freeshipThreshold;
  const freePromo = applied && applied.type === "freeship";
  const shipping = qty === 0 || freeAmt || freePromo ? 0 : CFG.defaultShippingFee;
  return { subtotal, qty, discount, shipping, total: Math.max(0, subtotal - discount + shipping), freeAmt, freePromo, applied, promoErr };
}

function addToCart(productId, scent, qty) {
  const prod = findProduct(productId);
  if (!prod) return;
  const sc = scent || prod.scents[0];
  const ex = store.cart.find((c) => c.id === productId && c.scent === sc);
  if (ex) ex.qty += qty;
  else store.cart.push({ id: productId, scent: sc, qty });
  saveJSON(STORAGE_KEYS.cart, store.cart);
  renderCart();
  playSquishPop(1.22);
  showToast(`Đã thêm "${prod.name}" vào giỏ!`);
}

function renderCart() {
  const t = getCartTotals();
  document.getElementById("cart-count").textContent = String(t.qty);
  document.getElementById("drawer-count").textContent = String(t.qty);

  const bar = document.getElementById("freeship-bar");
  const fill = document.getElementById("freeship-fill");
  const txt = document.getElementById("freeship-text");
  fill.style.width = (t.freePromo ? 100 : Math.min(100, Math.round((t.subtotal / CFG.freeshipThreshold) * 100))) + "%";
  if (t.freeAmt || t.freePromo) {
    bar.classList.add("is-done");
    txt.textContent = "Đơn của bạn đã được Freeship toàn quốc!";
  } else {
    bar.classList.remove("is-done");
    txt.textContent = `Mua thêm ${formatVND(CFG.freeshipThreshold - t.subtotal)} để được Freeship!`;
  }

  const wrap = document.getElementById("cart-items");
  if (!store.cart.length) {
    wrap.innerHTML = `<p style="text-align:center;color:var(--ink-soft);padding:34px 12px;">Giỏ hàng đang trống — chạm vào bất kỳ bé taba 3D nào để thêm vào nhé!</p>`;
  } else {
    wrap.innerHTML = store.cart.map((c, idx) => {
      const p = findProduct(c.id);
      if (!p) return "";
      return `
        <div class="cart-item">
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" />
          <div>
            <div style="display:flex;justify-content:space-between;gap:6px">
              <span class="cart-item-name">${escapeHTML(p.name)}</span>
              <button type="button" data-rm="${idx}" style="font-size:11px;color:var(--ink-muted);text-decoration:underline">Xóa</button>
            </div>
            <div class="cart-item-scent">${escapeHTML(c.scent)}</div>
            <div class="cart-item-bottom">
              <div class="qty-stepper">
                <button type="button" data-dec="${idx}">-</button>
                <span>${c.qty}</span>
                <button type="button" data-inc="${idx}">+</button>
              </div>
              <strong style="font-family:var(--font-display);color:var(--pink-deep)">${formatVND(p.price * c.qty)}</strong>
            </div>
          </div>
        </div>
      `;
    }).join("");

    wrap.querySelectorAll("[data-dec]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.dec);
      store.cart[i].qty -= 1;
      if (store.cart[i].qty <= 0) store.cart.splice(i, 1);
      saveJSON(STORAGE_KEYS.cart, store.cart);
      renderCart();
    }));
    wrap.querySelectorAll("[data-inc]").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.inc);
      store.cart[i].qty += 1;
      saveJSON(STORAGE_KEYS.cart, store.cart);
      renderCart();
    }));
    wrap.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => {
      store.cart.splice(Number(b.dataset.rm), 1);
      saveJSON(STORAGE_KEYS.cart, store.cart);
      renderCart();
    }));
  }

  const pMsg = document.getElementById("promo-msg");
  if (t.applied) { pMsg.className = "promo-msg ok"; pMsg.textContent = `✓ ${t.applied.code}: ${t.applied.label}`; }
  else if (t.promoErr) { pMsg.className = "promo-msg err"; pMsg.textContent = t.promoErr; }
  else { pMsg.className = "promo-msg"; pMsg.textContent = ""; }

  document.getElementById("cart-subtotal").textContent = formatVND(t.subtotal);
  const dRow = document.getElementById("cart-discount-row");
  dRow.style.display = t.discount > 0 ? "flex" : "none";
  document.getElementById("cart-discount").textContent = "-" + formatVND(t.discount);
  document.getElementById("cart-shipping").textContent = t.qty === 0 ? "0đ" : (t.shipping === 0 ? "Miễn phí" : formatVND(t.shipping));
  document.getElementById("cart-total").textContent = formatVND(t.total);
  document.getElementById("checkout-open-btn").disabled = t.qty === 0;
}

function closeCartAndModal() {
  backdrop.classList.remove("is-open");
  cartDrawer.classList.remove("is-open");
  checkoutModal.classList.remove("is-open");
}

function openCheckout() {
  const t = getCartTotals();
  if (!t.qty) return;
  cartDrawer.classList.remove("is-open");
  checkoutModal.classList.add("is-open");
  backdrop.classList.add("is-open");

  document.getElementById("checkout-body").innerHTML = `
    <h2 style="font-family:var(--font-display);font-size:23px;font-weight:800;margin-bottom:4px">Chốt đơn từ tiệm 3D</h2>
    <p style="font-size:13px;color:var(--ink-soft);margin-bottom:14px">Tổng cộng: <strong style="color:var(--pink-deep)">${formatVND(t.total)}</strong> (${t.qty} sản phẩm)</p>
    <form id="co-form">
      <div class="field"><label>Họ tên người nhận *</label><input name="name" required placeholder="VD: Nguyễn Minh Anh" /></div>
      <div class="field"><label>Số điện thoại / Zalo *</label><input name="phone" required placeholder="VD: 0912 345 678" /></div>
      <div class="field"><label>Địa chỉ giao hàng *</label><input name="address" required placeholder="Số nhà, phường/xã, quận/huyện, tỉnh/TP" /></div>
      <div class="field"><label>Ghi chú gói quà</label><textarea name="note" rows="2" placeholder="Viết thiệp hoặc dặn giờ giao..."></textarea></div>
      <button type="submit" class="btn btn-primary btn-full" style="margin-top:8px">Xác nhận tạo đơn hàng</button>
    </form>
  `;

  document.getElementById("co-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = "BURI-" + Math.floor(1000 + Math.random() * 9000);
    const itemsText = store.cart.map((c) => {
      const p = findProduct(c.id);
      return `${c.qty}x ${p ? p.name : c.id} (${c.scent}) - ${formatVND((p ? p.price : 0) * c.qty)}`;
    });
    const activeUser = window.BuriAuth && window.BuriAuth.getActiveUser ? window.BuriAuth.getActiveUser() : null;
    const summary = [
      `ĐƠN HÀNG ${id} - ${CFG.shopName} (Từ tiệm 3D)`,
      `Khách: ${fd.get("name")} (${fd.get("phone")})`,
      activeUser ? `Email: ${activeUser.email} (${activeUser.nickname})` : null,
      `Địa chỉ: ${fd.get("address")}`,
      fd.get("note") ? `Ghi chú: ${fd.get("note")}` : null,
      "---",
      ...itemsText,
      t.discount > 0 ? `Giảm giá (${t.applied.code}): -${formatVND(t.discount)}` : null,
      `Ship: ${t.shipping === 0 ? "Miễn phí" : formatVND(t.shipping)}`,
      `TỔNG CỘNG: ${formatVND(t.total)}`
    ].filter(Boolean).join("\n");

    store.orders.unshift({ id, createdAt: new Date().toLocaleString("vi-VN"), total: t.total, customer: String(fd.get("name")), summaryText: summary });
    saveJSON(STORAGE_KEYS.orders, store.orders.slice(0, 15));
    store.cart = [];
    store.promoCode = "";
    saveJSON(STORAGE_KEYS.cart, store.cart);
    saveJSON(STORAGE_KEYS.promo, "");
    renderCart();

    document.getElementById("checkout-body").innerHTML = `
      <div style="text-align:center">
        <h2 style="font-family:var(--font-display);font-size:24px;color:var(--pink-deep)">Chốt đơn thành công!</h2>
        <p style="font-family:var(--font-display);font-size:18px;font-weight:800;margin:6px 0">${id}</p>
        <pre style="text-align:left;background:#fff;border:2px solid var(--ink);border-radius:12px;padding:12px;font-size:12.5px;white-space:pre-wrap;margin:12px 0;max-height:190px;overflow-y:auto">${escapeHTML(summary)}</pre>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <button id="copy-3d-btn" type="button" class="btn btn-yellow">Sao chép đơn</button>
          <a href="https://zalo.me/${encodeURIComponent(CFG.zalo)}" target="_blank" rel="noopener" class="btn btn-primary">Gửi qua Zalo</a>
        </div>
      </div>
    `;
    document.getElementById("copy-3d-btn").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(summary); showToast("Đã sao chép đơn hàng!"); }
      catch { showToast("Hãy chọn và sao chép nội dung đơn!"); }
    });
  });
}

/* -------------------- Wire UI Controls -------------------- */
document.querySelectorAll(".zone-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const z = ZONES[btn.dataset.zone];
    if (!z) return;
    setActiveZoneBtn(btn.dataset.zone);
    closeProductPanel();
    const isOwnerActive = !!(playerAvatar && playerAvatar.character.id === "buri_owner");
    if (btn.dataset.zone === "mascot" && isOwnerActive) {
      glideTo(
        new THREE.Vector3(playerPos.x, 2.55, playerPos.z + 4.4),
        new THREE.Vector3(playerPos.x, 1.35, playerPos.z),
        0.85
      );
      playerAvatar.triggerHop();
      showBubble("Chủ tiệm Buri Tabadi đang trực! Dùng W A S D để đi tự do nhé~");
      return;
    }
    glideTo(z.pos, z.target, 0.85);
    if (btn.dataset.zone === "mascot") {
      mascotEntry.squishTime = 0;
      showBubble("Chào mừng bạn ghé quầy chủ tiệm Buri Tabadi!");
    }
  });
});

/* Day / Sunset / Night Atmosphere Controller */
function applyTimeOfDay(mode) {
  exterior.setMode(mode);
  document.querySelectorAll(".time-btn").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.time === mode);
  });
  if (mode === "day") {
    scene.background.setHex(0xCDEAFF);
    scene.fog.color.setHex(0xE8F3E8);
    hemi.color.setHex(0xFFFBF2);
    hemi.groundColor.setHex(0x88BA66);
    hemi.intensity = 0.92;
    sun.color.setHex(0xFFF0D4);
    sun.intensity = 1.55;
    sun.position.set(-10.5, 14.5, 9.2);
    fillLight.intensity = 0.48;
    scene.environmentIntensity = 0.45;
    shopLight.intensity = 0;
    bulbMats.forEach((m) => { m.emissiveIntensity = 1.0; });
    renderer.toneMappingExposure = 1.06;
  } else if (mode === "sunset") {
    scene.background.setHex(0xF5B591);
    scene.fog.color.setHex(0xF2BA9A);
    hemi.color.setHex(0xFFCBB0);
    hemi.groundColor.setHex(0x765C6E);
    hemi.intensity = 0.72;
    sun.color.setHex(0xFFA770);
    sun.intensity = 1.2;
    sun.position.set(-15, 7.2, 6);
    fillLight.intensity = 0.36;
    scene.environmentIntensity = 0.32;
    shopLight.intensity = 6.5;
    bulbMats.forEach((m) => { m.emissiveIntensity = 2.0; });
    renderer.toneMappingExposure = 1.02;
  } else {
    scene.background.setHex(0x162044);
    scene.fog.color.setHex(0x1C254B);
    hemi.color.setHex(0x475A92);
    hemi.groundColor.setHex(0x23243B);
    hemi.intensity = 0.48;
    sun.color.setHex(0x9FB9FF);
    sun.intensity = 0.48;
    sun.position.set(11, 13, -7);
    fillLight.intensity = 0.22;
    scene.environmentIntensity = 0.2;
    shopLight.intensity = 13.5;
    bulbMats.forEach((m) => { m.emissiveIntensity = 3.0; });
    renderer.toneMappingExposure = 1.0;
  }
}

document.querySelectorAll(".time-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    applyTimeOfDay(btn.dataset.time);
    playSquishPop(btn.dataset.time === "night" ? 0.78 : btn.dataset.time === "sunset" ? 0.92 : 1.1);
  });
});

document.getElementById("sound-btn").addEventListener("click", (e) => {
  store.soundOn = !store.soundOn;
  e.currentTarget.setAttribute("aria-pressed", String(store.soundOn));
  e.currentTarget.classList.toggle("is-active", store.soundOn);
  document.getElementById("sound-lbl").textContent = store.soundOn ? "Âm: Bật" : "Âm: Tắt";
  if (store.soundOn) { playSquishPop(1.0); showToast("Đã bật tiếng bóp squishy!"); }
});

document.getElementById("walk-btn").addEventListener("click", (e) => {
  store.walkMode = !store.walkMode;
  e.currentTarget.setAttribute("aria-pressed", String(store.walkMode));
  e.currentTarget.classList.toggle("is-active", store.walkMode);
  document.getElementById("walk-lbl").textContent = store.walkMode ? "Đang đi dạo" : "Đi dạo";
  document.getElementById("walk-pad").classList.toggle("is-visible", store.walkMode);
  const isOwnerActive = !!(playerAvatar && playerAvatar.character.id === "buri_owner");
  document.getElementById("hud-hint").textContent = isOwnerActive
    ? "Chủ tiệm Heo Buri: Dùng W A S D / mũi tên để đi tự do · Kéo để xoay 360°"
    : store.walkMode
      ? "Dùng W A S D / phím mũi tên để đi dạo · Kéo để quay đầu · Chạm bé taba để xem"
      : "Kéo để xoay 360° · Cuộn để zoom · Chạm vào từng bé taba để bóp & mua!";
  if (store.walkMode) {
    if (isOwnerActive) {
      glideTo(
        new THREE.Vector3(playerPos.x, 2.3, playerPos.z + 4.2),
        new THREE.Vector3(playerPos.x, 1.35, playerPos.z),
        0.7
      );
    } else {
      glideTo(new THREE.Vector3(0, 1.85, 3.85), new THREE.Vector3(0, 1.65, -1.5), 0.7);
    }
  }
});

document.getElementById("panel-close-btn").addEventListener("click", closeProductPanel);
document.getElementById("cart-open-btn").addEventListener("click", () => {
  renderCart();
  cartDrawer.classList.add("is-open");
  backdrop.classList.add("is-open");
});
document.getElementById("cart-close-btn").addEventListener("click", closeCartAndModal);
document.getElementById("checkout-close-btn").addEventListener("click", closeCartAndModal);
document.getElementById("checkout-open-btn").addEventListener("click", openCheckout);
backdrop.addEventListener("click", closeCartAndModal);

document.getElementById("promo-apply-btn").addEventListener("click", () => {
  store.promoCode = document.getElementById("promo-input").value.trim().toUpperCase();
  saveJSON(STORAGE_KEYS.promo, store.promoCode);
  renderCart();
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* -------------------- Main Animation Loop -------------------- */
const clock = new THREE.Clock();
let blinkTimer = 2.6;
let isBlinking = false;
const moveVec = new THREE.Vector3();
const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Smooth camera glide interpolation
  if (camAnim) {
    camAnim.elapsed += dt;
    const t = Math.min(1, camAnim.elapsed / camAnim.duration);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
    controls.target.lerpVectors(camAnim.startTgt, camAnim.endTgt, ease);
    if (t >= 1) camAnim = null;
  }

  // WASD walk movement (always enabled for owner Heo Buri, or when Đi dạo mode is toggled!)
  let isPlayerMoving = false;
  const isOwnerBuriActive = !!(playerAvatar && playerAvatar.character.id === "buri_owner");
  if ((store.walkMode || isOwnerBuriActive) && pressedKeys.size > 0) {
    camAnim = null;
    camera.getWorldDirection(forwardVec);
    forwardVec.y = 0;
    forwardVec.normalize();
    rightVec.crossVectors(forwardVec, THREE.Object3D.DEFAULT_UP).normalize();
    moveVec.set(0, 0, 0);
    if (pressedKeys.has("w") || pressedKeys.has("arrowup")) moveVec.add(forwardVec);
    if (pressedKeys.has("s") || pressedKeys.has("arrowdown")) moveVec.sub(forwardVec);
    if (pressedKeys.has("d") || pressedKeys.has("arrowright")) moveVec.add(rightVec);
    if (pressedKeys.has("a") || pressedKeys.has("arrowleft")) moveVec.sub(rightVec);
    if (moveVec.lengthSq() > 0) {
      isPlayerMoving = true;
      moveVec.normalize();
      const step = moveVec.clone().multiplyScalar((isOwnerBuriActive ? 3.8 : 3.4) * dt);
      if (playerAvatar) {
        const minZ = isOwnerBuriActive ? -2.15 : -1.6;
        const nextX = THREE.MathUtils.clamp(playerPos.x + step.x, -10.5, 10.5);
        const nextZ = THREE.MathUtils.clamp(playerPos.z + step.z, minZ, 10.2);
        const dx = nextX - playerPos.x;
        const dz = nextZ - playerPos.z;
        playerPos.x = nextX;
        playerPos.z = nextZ;
        // Ground height smoothly steps down from café porch -> concrete ramp -> road
        playerPos.y = nextZ < 6.2 ? 0.0 : (nextZ > 8.6 ? -0.26 : THREE.MathUtils.lerp(0.0, -0.26, (nextZ - 6.2) / 2.4));
        playerAvatar.root.position.copy(playerPos);
        playerAvatar.root.rotation.y = Math.atan2(moveVec.x, moveVec.z);
        camera.position.x += dx;
        camera.position.z += dz;
        controls.target.x += dx;
        controls.target.z += dz;
      } else {
        camera.position.add(step);
        controls.target.add(step);
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, -10.5, 10.5);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, -1.6, 11.8);
        camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.35, 5.2);
      }
    }
  }

  if (playerAvatar) {
    playerAvatar.update(elapsed, dt, isPlayerMoving);
  }

  // Update exterior drifting clouds, swaying sakura trees & falling petals
  exterior.update(elapsed, dt);

  // Mascot breathing, arm wave & blinking
  waveArmPivot.rotation.z = Math.sin(elapsed * 2.5) * 0.08;
  blinkTimer -= dt;
  if (blinkTimer <= 0) {
    isBlinking = !isBlinking;
    blinkTimer = isBlinking ? 0.13 : 2.6 + Math.random() * 2.2;
    eyeGroupL.scale.y = isBlinking ? 0.1 : 1;
    eyeGroupR.scale.y = isBlinking ? 0.1 : 1;
  }

  // Elastic squash-and-stretch animations on clicked squishies & mascot
  for (const it of interactiveItems) {
    if (it.squishTime >= 0) {
      it.squishTime += dt;
      const p = it.squishTime;
      if (p < 0.65) {
        const s = Math.sin(p * Math.PI * 5.2) * Math.exp(-p * 5.5) * 0.34;
        it.group.scale.set(
          it.baseScale.x * (1 + s),
          it.baseScale.y * (1 - s * 1.15),
          it.baseScale.z * (1 + s)
        );
      } else {
        it.group.scale.copy(it.baseScale);
        it.squishTime = -1;
      }
    } else if (it.isMascot) {
      const breath = Math.sin(elapsed * 2.2) * 0.022;
      it.group.scale.set(1 - breath * 0.4, 1 + breath, 1 - breath * 0.4);
    }
  }

  // Gentle drifting dust sparkles
  const posAttr = dustGeo.getAttribute("position");
  for (let i = 0; i < dustCount; i++) {
    let y = posAttr.getY(i) + Math.sin(elapsed * 0.8 + i) * 0.0018;
    if (y > 4.4) y = 0.6;
    posAttr.setY(i, y);
  }
  posAttr.needsUpdate = true;

  controls.update();
  renderer.render(scene, camera);
}

// Init cart UI, auth + character creator, hide loading screen, begin loop
renderCart();
if (window.BuriAuth) {
  window.BuriAuth.init(spawnPlayerAvatar);
}
animate();
setTimeout(() => {
  document.getElementById("loading-screen").classList.add("is-hidden");
  if (!window.BuriAuth || !window.BuriAuth.getActiveUser()) {
    showBubble("Đăng ký email & chọn 1 bé trong Cu Shin / Maruko để vào quán nhé~");
  }
}, 420);
