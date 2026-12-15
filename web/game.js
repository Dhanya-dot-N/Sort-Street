import * as THREE from './three.module.js';

const $ = id => document.getElementById(id);
const BINS = {
  wet: { name: 'Wet', color: 0x2e9e4f },
  dry: { name: 'Dry', color: 0x2468c9 },
  san: { name: 'Sanitary', color: 0xd23b3b },
  spc: { name: 'Special Care', color: 0x333a40 },
};

// key: [name, bin, colour, shape, reason]
const FOOD = 'Food and plant waste breaks down naturally and can be composted.';
const PAPER = 'Clean, dry paper and cardboard can be recycled.';
const PLASTIC = 'Plastic is dry waste. Empty and dry it so it can be recycled.';
const METAL = 'Glass and metal are dry waste and can be recycled.';
const SANI = 'It carries germs, so wrap it securely and keep it apart from other waste.';
const ITEMS = {
  peel: ['Banana peel', 'wet', 0xe8c52e, 'ring', FOOD],
  leaf: ['Banana leaf', 'wet', 0x3f8f2f, 'flat', FOOD],
  veg: ['Vegetable scraps', 'wet', 0x7cb342, 'ball', FOOD],
  tea: ['Used tea leaves', 'wet', 0x5d4037, 'ball', FOOD],
  egg: ['Egg shells', 'wet', 0xf5e6c8, 'ball', FOOD],
  roti: ['Leftover roti', 'wet', 0xd9a860, 'flat', FOOD],
  seeds: ['Date seeds', 'wet', 0x6d3b1f, 'ball', FOOD],
  garland: ['Old garland', 'wet', 0xff9800, 'ring', FOOD],
  stems: ['Flower stems', 'wet', 0x4caf50, 'stick', FOOD],
  jar: ['Glass jar', 'dry', 0x9fd8d0, 'can', METAL],
  can: ['Drink can', 'dry', 0xc0c6cc, 'can', METAL],
  bottle: ['Plastic bottle', 'dry', 0x58b7e8, 'bottle', PLASTIC],
  wrapper: ['Snack wrapper', 'dry', 0xe86a2a, 'flat', PLASTIC],
  cover: ['Plastic cover', 'dry', 0xdde8ee, 'ball', PLASTIC],
  milk: ['Washed milk packet', 'dry', 0x90caf9, 'flat', PLASTIC],
  box: ['Cardboard box', 'dry', 0xb9874f, 'box', PAPER],
  cake: ['Empty cake box', 'dry', 0xf8bbd0, 'box', PAPER],
  news: ['Old newspaper', 'dry', 0xd7d7d0, 'flat', PAPER],
  exam: ['Used worksheet', 'dry', 0xfafafa, 'flat', PAPER],
  shavings: ['Pencil shavings', 'dry', 0xe0a96d, 'ring', 'Wood shavings are treated as dry waste.'],
  sack: ['Empty rice sack', 'dry', 0xcbb994, 'sack', 'Sacks are dry waste that can be reused or recycled.'],
  candle: ['Candle stub', 'dry', 0xfff1c1, 'can', 'Wax does not compost, so it is dry waste.'],
  diaper: ['Used diaper', 'san', 0xf2f2f2, 'box', SANI],
  pad: ['Sanitary pad', 'san', 0xf3b7c8, 'flat', SANI],
  tampon: ['Used tampon', 'san', 0xffffff, 'stick', SANI],
  adult: ['Adult diaper', 'san', 0xcfe3f5, 'sack', SANI],
  battery: ['Old battery', 'spc', 0xc9a227, 'can', 'Batteries contain harmful chemicals and need special handling.'],
  bulb: ['Fused bulb', 'spc', 0xfff3a0, 'ball', 'Bulbs break easily and can contain harmful material.'],
  tube: ['Tube light', 'spc', 0xe8f6ff, 'stick', 'Tube lights contain mercury.'],
  medicine: ['Expired medicine', 'spc', 0x9b59b6, 'box', 'Expired medicines can poison water and soil.'],
  syringe: ['Used syringe', 'spc', 0x80deea, 'stick', 'Sharp medical waste can injure and infect waste workers.'],
  bandage: ['Used bandage', 'spc', 0xf0c0a0, 'ring', 'Contaminated dressings can spread infection.'],
  paint: ['Paint tin', 'spc', 0xe53935, 'can', 'Leftover paint contains harmful chemicals.'],
  thermo: ['Broken thermometer', 'spc', 0xb0bec5, 'stick', 'Old thermometers can leak mercury.'],
  wire: ['Electric wire', 'spc', 0xc0392b, 'knot', 'Wires are e-waste for an authorised collector; here they go with Special Care.'],
};

const PLACES = [
  { name: 'Temple', kind: 'temple', x: -18, z: -40, color: 0xe8b56a, act: 'offer flowers and take back the old garland', give: 'garland' },
  { name: 'Gurudwara', kind: 'gurudwara', x: 18, z: -40, color: 0xf7f3e8, act: 'share a langar meal', give: 'roti' },
  { name: 'School', kind: 'school', x: -30, z: -18, color: 0xf2d16b, act: 'attend class and sharpen a pencil', give: 'shavings' },
  { name: 'Church', kind: 'church', x: 0, z: -18, color: 0xd9d2c5, act: 'light a candle', give: 'candle' },
  { name: 'Mosque', kind: 'mosque', x: 30, z: -18, color: 0xbfe0cf, act: 'share dates with friends', give: 'seeds' },
  { name: 'Supermarket', kind: 'shop', x: -30, z: 4, color: 0xf2a93b, act: 'buy and eat a snack', give: 'wrapper' },
  { name: 'Bakery', kind: 'shop', x: 0, z: 4, color: 0xe7a3a3, act: 'buy a cake', give: 'cake' },
  { name: 'Restaurant', kind: 'shop', x: 30, z: 4, color: 0xd96c4f, act: 'eat on a banana leaf', give: 'leaf' },
  { name: 'Ration Shop', kind: 'tiny', x: -18, z: 26, color: 0x8fb3c9, act: 'collect rice', give: 'sack' },
  { name: 'Flower Market', kind: 'market', x: 18, z: 26, color: 0xc77dd8, act: 'buy flowers and trim them', give: 'stems', big: true },
];
const STREETS = [-30, -8, 14, 36];
const RADIUS = 61, MAX_BAG = 6, SPEED = 11;

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe3f5);
scene.fog = new THREE.Fog(0xbfe3f5, 50, 110);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 250);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7a55, 1.6));
const sun = new THREE.DirectionalLight(0xfff2d5, 1.6);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35 });
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun, sun.target);

function mesh(geo, color, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color }));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const C = (a, b, h, s = 16) => new THREE.CylinderGeometry(a, b, h, s);
const S = r => new THREE.SphereGeometry(r, 16, 12);
const dome = r => new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2);

function addLabel(text, x, y, z, parent = scene, scale = 1) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.font = 'bold 48px system-ui';
  const w = Math.min(g.measureText(text).width + 40, 512);
  g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect((512 - w) / 2, 8, w, 80, 20); g.fill();
  g.fillStyle = '#16241c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 50, 490);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
  s.scale.set(5.3 * scale, scale, 1); s.position.set(x, y, z); parent.add(s); return s;
}

// ---- world ----
const flat = (geo, color, y) => {
  const m = mesh(geo, color, 0, y, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m;
};
flat(new THREE.CircleGeometry(66, 72), 0x9cc06b, 0);
flat(new THREE.RingGeometry(55, 61, 96), 0x55585c, 0.03);
for (const z of STREETS) {
  const half = Math.sqrt(56 * 56 - z * z);
  mesh(B(half * 2, 0.05, 6), 0x55585c, 0, 0.02, z).castShadow = false;
  for (let x = -half + 3; x < half - 3; x += 5) mesh(B(2.2, 0.02, 0.25), 0xf5f0d8, x, 0.07, z);
}

const blocks = [], faders = [], bins = [];
const block = (x, z, hw, hd) => blocks.push({ x, z, hw, hd });
function structure(x, z, hw, hd) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  block(x, z, hw + 0.4, hd + 0.4);
  faders.push({ g, x, z, hw, faded: false });
  return g;
}
function hall(g, w, h, d, color, roof = 0x8a4b38) {
  mesh(B(w, h, d), color, 0, h / 2, 0, g);
  mesh(B(w + 0.5, 0.35, d + 0.5), roof, 0, h + 0.17, 0, g);
  mesh(B(1.8, 2.2, 0.1), 0x4a3426, 0, 1.1, d / 2 + 0.05, g);
}
const windows = (g, d) => [-3, 3].forEach(x => mesh(B(1.4, 1.2, 0.1), 0x9fd3e8, x, 2.2, d / 2 + 0.05, g));

function buildPlace(p) {
  if (p.kind === 'market') {
    const g = structure(p.x, p.z, 4.5, 2.2);
    [-3, 0, 3].forEach((x, i) => {
      mesh(B(2.6, 1, 2), 0x8d6e63, x, 0.5, 0, g);
      for (let k = 0; k < 14; k++)
        mesh(S(0.28), [0xff9800, 0xffeb3b, 0xe91e63, 0xffffff][(k + i) % 4], x - 1 + (k % 5) * 0.5, 1.2, -0.6 + Math.floor(k / 5) * 0.6, g);
      [-1.2, 1.2].forEach(px => mesh(C(0.08, 0.08, 3), 0x555555, x + px, 1.5, -0.9, g));
      mesh(B(2.9, 0.15, 2.6), [0xd23b3b, 0x2468c9, 0x2e9e4f][i], x, 3.1, -0.2, g);
    });
    addLabel(p.name, 0, 4.6, 0, g, 1.2);
    return;
  }
  const tiny = p.kind === 'tiny';
  const g = structure(p.x, p.z, tiny ? 2.5 : 4.5, tiny ? 2 : 3);
  if (tiny) {
    hall(g, 5, 3, 4, p.color);
    [-1.6, 1.6].forEach(x => { mesh(C(0.55, 0.65, 1), 0xcbb994, x, 0.5, 2.4, g); });
  } else if (p.kind === 'temple') {
    hall(g, 9, 3, 6, p.color, 0xb5651d);
    for (let i = 0; i < 4; i++) mesh(B(5 - i, 1, 3.6 - i * 0.7), i % 2 ? 0xc75b39 : 0xf0c36d, 0, 3.8 + i, 0, g);
    mesh(S(0.4), 0xffd54f, 0, 7.9, 0, g);
  } else if (p.kind === 'church') {
    hall(g, 8, 4, 6, p.color);
    mesh(B(2.4, 6.5, 2.4), p.color, 0, 3.25, -1, g);
    mesh(C(0, 1.9, 2.2, 4), 0x8a4b38, 0, 7.6, -1, g).rotation.y = Math.PI / 4;
    mesh(B(0.2, 1.4, 0.2), 0x333333, 0, 9.3, -1, g);
    mesh(B(0.8, 0.2, 0.2), 0x333333, 0, 9.5, -1, g);
  } else if (p.kind === 'mosque') {
    hall(g, 8, 3.6, 6, p.color, 0x2e7d5b);
    mesh(dome(2.4), 0x2e7d5b, 0, 3.9, 0, g);
    [-4.4, 4.4].forEach(x => {
      mesh(C(0.45, 0.55, 7), p.color, x, 3.5, 2.4, g);
      mesh(dome(0.6), 0x2e7d5b, x, 7, 2.4, g);
    });
  } else if (p.kind === 'gurudwara') {
    hall(g, 9, 3.6, 6, p.color, 0xf7f3e8);
    mesh(dome(2.3), 0xe0ac1f, 0, 3.9, 0, g);
    [-3.6, 3.6].forEach(x => mesh(dome(0.8), 0xe0ac1f, x, 3.9, 2, g));
    mesh(C(0.1, 0.1, 8), 0xef7d00, 5, 4, 2.6, g);
    mesh(B(1.4, 0.9, 0.08), 0xef7d00, 5.75, 7.4, 2.6, g);
  } else if (p.kind === 'school') {
    hall(g, 9, 4.6, 6, p.color); windows(g, 6);
    mesh(C(0.08, 0.08, 7), 0x888888, -4.9, 3.5, 3, g);
    [0xff9933, 0xffffff, 0x138808].forEach((c, i) => mesh(B(1.5, 0.3, 0.08), c, -4.1, 6.8 - i * 0.3, 3, g));
  } else {
    hall(g, 9, 3.8, 6, p.color); windows(g, 6);
    mesh(B(7, 0.2, 1.3), 0xffffff, 0, 3.1, 3.6, g);
  }
  addLabel(p.name, 0, tiny ? 4.6 : p.kind === 'church' ? 11 : 9.2, 0, g, 1.2);
}

function binSet(x, z, big, ids = ['wet', 'dry']) {
  const r = big ? 0.95 : 0.65, gap = big ? 2.4 : 1.8;
  ids.forEach((id, i) => {
    const b = BINS[id];
    const bx = x + i * gap;
    mesh(C(r, r * 0.82, r * 2.1), b.color, bx, r * 1.05, z);
    mesh(C(r * 1.1, r * 1.1, 0.18), b.color, bx, r * 2.15, z);
    const tag = addLabel(b.name, bx, r * 2.2 + (i % 2 ? 1.25 : 0.75), z, scene, 0.6);
    block(bx, z, r + 0.15, r + 0.15);
    bins.push({ id, x: bx, z, tag });
  });
}
for (const p of PLACES) { buildPlace(p); binSet(p.x + 6.2, p.z + 3.5, p.big); }

[[0,-40],[-15,-18],[15,-18],[-15,4],[15,4],[0,26],[-42,-18],[-42,4],[46,4],[-33,26],[37,26],[-8,45],[8,45],[-24,45],[24,45],[-10,-50],[10,-50]]
  .forEach(([x, z], i) => {
    const g = structure(x, z, 2.2, 2);
    hall(g, 4.4, 2.8, 4, [0x7fb3d5, 0xc39bd3, 0x76d7c4, 0xf1948a, 0xf7dc6f][i % 5]);
  });
[[-30,-40],[30,-40],[-8,-23],[-44,-30],[44,-30],[-48,8],[48,-12],[-6,23],[6,23],[-40,24],[0,50],[-36,40],[36,40],[0,-50]]
  .forEach(([x, z]) => {
    mesh(C(0.25, 0.35, 2), 0x7a5230, x, 1, z); mesh(S(1.4), 0x3d7a3a, x, 3, z);
    block(x, z, 0.6, 0.6);
  });

const HOMES = [[0, -40], [-15, -18], [15, 4], [0, 26]];
for (const [x, z] of HOMES) { binSet(x - 0.9, z + 3.6, false, ['san', 'spc']); addLabel('Home', x, 4.6, z); }

// Litter only lies where it would plausibly be found
const NEAR = { Temple: ['peel'], Gurudwara: ['tea', 'milk'], School: ['news', 'exam'], Supermarket: ['can', 'bottle'],
  Bakery: ['egg'], Restaurant: ['veg', 'jar'], 'Ration Shop': ['box'], 'Flower Market': ['cover'] };
const AT_HOME = ['diaper', 'pad', 'tampon', 'adult', 'medicine', 'syringe', 'bandage', 'battery', 'bulb', 'tube', 'paint', 'thermo', 'wire'];
const SPAWNS = [
  ...PLACES.flatMap(p => (NEAR[p.name] || []).map(key => [key, p.x, p.z])),
  ...AT_HOME.map((key, i) => [key, ...HOMES[i % HOMES.length]]),
];

// ---- items ----
function itemModel(key) {
  const g = new THREE.Group(), [, , col, shape] = ITEMS[key];
  const add = (geo, c = col, x = 0, y = 0) => mesh(geo, c, x, y, 0, g);
  if (shape === 'can') { add(C(0.33, 0.33, 0.7)); add(C(0.22, 0.22, 0.12), 0x666666, 0, 0.4); }
  else if (shape === 'bottle') { add(C(0.25, 0.25, 0.8)); add(C(0.09, 0.2, 0.3), col, 0, 0.55); }
  else if (shape === 'ball') add(S(0.38));
  else if (shape === 'ring') add(new THREE.TorusGeometry(0.34, 0.13, 8, 20));
  else if (shape === 'flat') add(B(0.9, 0.12, 0.6)).rotation.x = 0.5;
  else if (shape === 'stick') add(C(0.09, 0.09, 1.1)).rotation.z = 1;
  else if (shape === 'knot') add(new THREE.TorusKnotGeometry(0.35, 0.06, 64, 8));
  else if (shape === 'sack') { add(C(0.25, 0.45, 0.7)); add(S(0.2), col, 0, 0.42); }
  else add(B(0.75, 0.55, 0.55));
  return g;
}

// ---- player with jointed arms and legs ----
const player = new THREE.Group(), upper = new THREE.Group();
function joint(parent, x, y, z = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g;
}
function limb(parent, x, y, r, len, top, bottom, end, endColor) {
  const root = joint(parent, x, y);
  mesh(new THREE.CapsuleGeometry(r, len, 4, 10), top, 0, -len / 2, 0, root);
  const mid = joint(root, 0, -len);
  mesh(new THREE.CapsuleGeometry(r * 0.85, len, 4, 10), bottom, 0, -len / 2, 0, mid);
  mesh(end, endColor, 0, -len - 0.08, end.type === 'BoxGeometry' ? 0.1 : 0, mid);
  return { root, mid };
}
const SKIN = 0xc68642, SHIRT = 0xff8f3f, PANTS = 0x2f4b7c;
const legs = [-0.2, 0.2].map(x => limb(player, x, 1.2, 0.16, 0.52, PANTS, PANTS, B(0.28, 0.16, 0.46), 0x222222));
upper.position.y = 1.2; player.add(upper);
mesh(new THREE.CapsuleGeometry(0.36, 0.55, 4, 12), SHIRT, 0, 0.55, 0, upper);
mesh(C(0.12, 0.12, 0.2), SKIN, 0, 1.18, 0, upper);
mesh(S(0.34), SKIN, 0, 1.52, 0, upper);
mesh(S(0.36), 0x1b120c, 0, 1.62, -0.07, upper);
mesh(S(0.17), 0x1b120c, 0, 1.55, -0.42, upper);
[-0.12, 0.12].forEach(x => mesh(S(0.045), 0x111111, x, 1.55, 0.31, upper));
const arms = [-0.5, 0.5].map(x => limb(upper, x, 0.95, 0.12, 0.42, SHIRT, SKIN, S(0.12), SKIN));
scene.add(player);
let phase = 0, acting = 0;
function animate(dt, moving) {
  if (moving) phase += dt * 9;
  acting = Math.max(0, acting - dt);
  const s = moving ? Math.sin(phase) : 0, bend = Math.sin(Math.PI * acting / 0.5);
  legs.forEach((l, i) => {
    const d = i ? -1 : 1;
    l.root.rotation.x = s * d * 0.65;
    l.mid.rotation.x = moving ? Math.max(0, Math.cos(phase) * -d) * 0.9 : 0;
  });
  arms.forEach((a, i) => {
    const d = i ? 1 : -1;
    a.root.rotation.x = s * d * 0.7 - bend * 1.1;
    a.root.rotation.z = d * 0.08;
    a.mid.rotation.x = -(moving ? 0.6 : 0.15) - bend * 0.5;
  });
  upper.rotation.x = bend * 0.7;
}

// ---- state ----
let ended = false, TIME = 300, streak = 0, xp = 0, totalXp = 0, history = [];
try { totalXp = +localStorage.getItem('xp') || 0; history = JSON.parse(localStorage.getItem('history')) || []; } catch {}
let litter = [], bag = [], score = 0, sorted = 0, mistakes = 0, left = TIME, running = false, total = 0;
const keys = {};
const blocked = (x, z, pad = 0) => Math.hypot(x, z) > RADIUS ||
  blocks.some(b => Math.abs(x - b.x) < b.hw + pad && Math.abs(z - b.z) < b.hd + pad);

function spotNear(ax, az, taken) {
  for (let i = 0; i < 3000; i++) {
    const x = ax + (Math.random() * 18 - 9), z = az + 2 + Math.random() * 12;
    const gap = i < 2000 ? 2.4 : 1;
    if (!blocked(x, z, 0.8) && bins.every(b => Math.hypot(x - b.x, z - b.z) > 3.2) &&
        taken.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > gap)) return [x, z];
  }
  return [ax, az + 8];
}
function reset() {
  litter.forEach(l => scene.remove(l.obj));
  const taken = [[0, 14], ...PLACES.map(p => [p.x, p.z + 4.2])];
  litter = SPAWNS.map(([key, ax, az]) => {
    const [x, z] = spotNear(ax, az, taken); taken.push([x, z]);
    const obj = itemModel(key); obj.position.set(x, 0.8, z); scene.add(obj);
    const tag = addLabel(ITEMS[key][0], 0, 1.15, 0, obj, 0.6);
    return { key, obj, tag };
  });
  PLACES.forEach(p => p.used = false);
  total = litter.length + PLACES.length;
  bag = []; score = 0; xp = 0; streak = 0; sorted = 0; mistakes = 0; left = TIME;
  player.position.set(0, 0, 14);
  render();
}
function render() {
  const t = Math.max(0, Math.ceil(left));
  $('hud').textContent = `XP ${xp} · Level ${1 + Math.floor((totalXp + (ended ? 0 : xp)) / 200)} · Streak ${streak} · Sorted ${sorted}/${total} · ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('bag').innerHTML = `<b>Bag ${bag.length}/${MAX_BAG}</b><br>` +
    (bag.map((k, i) => (i === 0 ? '▶ ' : '&nbsp;&nbsp;&nbsp;') + ITEMS[k][0]).join('<br>') || 'empty');
}
function say(text, source = '') { $('say').textContent = text; $('src').textContent = source; }

let askId = 0;
async function guide(key, chosen) {
  const [item, right, , , reason] = ITEMS[key];
  const ok = chosen === right;
  const written = ok ? `Correct! ${reason}` : `Not that one. ${item} goes in ${BINS[right].name}. ${reason}`;
  const id = ++askId;
  say(written, 'Written tip');
  if (location.hostname !== '127.0.0.1') return;
  try {
    say(written, 'AI guide is thinking…');
    const r = await fetch('/explain', { method: 'POST', body: JSON.stringify(
      { item, chosen: BINS[chosen].name, correct: BINS[right].name, reason }) });
    const d = await r.json();
    if (id !== askId) return;
    if (d.text) say(`${ok ? 'Correct!' : `Goes in ${BINS[right].name}.`} ${d.text}`, `AI guide · running on your ${d.device}`);
    else say(written, 'Written tip (AI model still loading or busy)');
  } catch { if (id === askId) say(written, 'Written tip'); }
}

const dist = (x, z) => Math.hypot(player.position.x - x, player.position.z - z);
function target() {
  let bin = null;
  for (const b of bins) if (dist(b.x, b.z) < 2.3 && (!bin || dist(b.x, b.z) < dist(bin.x, bin.z))) bin = b;
  if (bin) return { text: bag.length ? `E: put ${ITEMS[bag[0]][0]} in ${BINS[bin.id].name}` : 'Your bag is empty', run: () => drop(bin.id) };
  const full = 'Bag full. Go to the nearest bins';
  for (const l of litter)
    if (dist(l.obj.position.x, l.obj.position.z) < 2)
      return { text: bag.length < MAX_BAG ? `E: pick up ${ITEMS[l.key][0]}` : full, run: () => pick(l) };
  for (const p of PLACES)
    if (!p.used && dist(p.x, p.z + 4.2) < 2.6)
      return { text: bag.length < MAX_BAG ? `E: ${p.act}` : full, run: () => visit(p) };
  return null;
}
function pick(l) {
  if (bag.length >= MAX_BAG) return;
  acting = 0.5; bag.push(l.key); scene.remove(l.obj); litter.splice(litter.indexOf(l), 1);
}
function visit(p) {
  if (bag.length >= MAX_BAG) return;
  acting = 0.5; p.used = true; bag.push(p.give);
  say(`${p.name}: done. ${ITEMS[p.give][0]} is now in your bag.`);
}
function drop(id) {
  if (!bag.length) return;
  acting = 0.5;
  const key = bag[0];
  if (ITEMS[key][1] === id) { bag.shift(); sorted++; xp += 10 + Math.min(streak, 5) * 2; streak++; }
  else { xp = Math.max(0, xp - 5); streak = 0; mistakes++; }
  guide(key, id);
  if (sorted === total) end(true);
}
function rate(won) {
  const accuracy = sorted / Math.max(1, sorted + mistakes), done = sorted / total;
  const used = TIME - left;
  let best = 0;
  try { best = +localStorage.getItem('best') || 0; } catch {}
  if (won && accuracy >= 0.9) {
    if (!best || used < best) { try { localStorage.setItem('best', used); } catch {} }
    if ((best && used < best) || left > TIME * 0.5) return 'Best work, fastest ever!';
  }
  if (won) return accuracy >= 0.85 ? 'Awesome!' : 'Great job!';
  if (done >= 0.75) return 'Great job!';
  return done >= 0.4 ? 'Good' : 'You have got potential';
}
function confetti() {
  for (let i = 0; i < 120; i++) {
    const c = document.createElement('i'); c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}vw;background:hsl(${Math.random() * 360} 90% 58%);animation-delay:${Math.random()}s;animation-duration:${2 + Math.random() * 2}s`;
    document.body.append(c); setTimeout(() => c.remove(), 5500);
  }
}
function countUp(el, to) {
  const start = performance.now();
  const step = now => {
    const k = Math.min(1, (now - start) / 1500);
    el.textContent = `+${Math.round(to * k)} XP`;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function showHistory() {
  $('history').innerHTML = history.length ? '<b>Your history</b><br>' + history.map(g =>
    `${g.mins} min · ${g.sorted}/${g.total} in ${g.used}s · ${g.xp} XP · ${g.rating}`).join('<br>') : '';
}
function end(won) {
  if (!running) return;
  running = false;
  if (won) xp += Math.ceil(left);
  const rating = rate(won), used = Math.round(TIME - Math.max(0, left));
  totalXp += xp;
  history = [{ mins: TIME / 60, sorted, total, used, xp, rating }, ...history].slice(0, 5);
  try { localStorage.setItem('xp', totalXp); localStorage.setItem('history', JSON.stringify(history)); } catch {}
  $('title').textContent = rating;
  $('text').textContent = `${won ? 'Neighbourhood is clean!' : 'Time is up.'} You sorted ${sorted} of ${total} in ${used}s with ${mistakes} wrong tries. Level ${1 + Math.floor(totalXp / 200)} (${totalXp} XP total).`;
  $('again').textContent = 'Play again: pick your time';
  showHistory();
  $('screen').hidden = false; $('prompt').hidden = true;
  $('screen').className = 'end'; ended = true;
  countUp($('gain'), xp); confetti();
  const card = $('card'); card.style.animation = 'none'; card.offsetHeight; card.style.animation = '';
}

const map = $('map').getContext('2d');
function drawMap() {
  const k = 1.5, m = 100;
  const dot = (x, z, r, color) => { map.fillStyle = color; map.beginPath(); map.arc(m + x * k, m + z * k, r, 0, 7); map.fill(); };
  map.clearRect(0, 0, 200, 200);
  dot(0, 0, 97, '#9cc06b');
  map.strokeStyle = '#55585c'; map.lineWidth = 6;
  map.beginPath(); map.arc(m, m, 58 * k, 0, 7); map.stroke();
  for (const z of STREETS) {
    const half = Math.sqrt(56 * 56 - z * z);
    map.beginPath(); map.moveTo(m - half * k, m + z * k); map.lineTo(m + half * k, m + z * k); map.stroke();
  }
  map.font = 'bold 9px system-ui'; map.textAlign = 'center';
  for (const p of PLACES) {
    dot(p.x, p.z, 5, p.used ? '#8a8a8a' : '#7b3f9e');
    map.fillStyle = '#111'; map.fillText(p.name.split(' ')[0], m + p.x * k, m + p.z * k - 7);
  }
  for (const [x, z] of HOMES) { map.fillStyle = '#8a4b38'; map.fillRect(m + x * k - 4, m + z * k - 4, 8, 8); }
  for (const l of litter) dot(l.obj.position.x, l.obj.position.z, 2, '#fff');
  dot(player.position.x, player.position.z, 5, '#ff5a1f');
}

document.querySelectorAll('[data-min]').forEach(button => button.onclick = () => {
  TIME = button.dataset.min * 60; ended = false; reset(); $('screen').hidden = true; button.blur(); running = true;
  say('There are 35 items to sort. Let us see how fast you can do it!');
});
showHistory();
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (!running || e.repeat) return;
  if (e.code === 'KeyE') { target()?.run(); render(); }
  if (e.code === 'KeyQ' && bag.length > 1) { bag.push(bag.shift()); render(); }
});
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const clock = new THREE.Clock();
const camGoal = new THREE.Vector3();
reset();
camera.position.set(0, 11, 26);
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05), p = player.position;
  let moving = false;
  if (running) {
    const dx = !!(keys.KeyD || keys.ArrowRight) - !!(keys.KeyA || keys.ArrowLeft);
    const dz = !!(keys.KeyS || keys.ArrowDown) - !!(keys.KeyW || keys.ArrowUp);
    if (dx || dz) {
      moving = true;
      const step = SPEED * dt / Math.hypot(dx, dz);
      if (!blocked(p.x + dx * step, p.z)) p.x += dx * step;
      if (!blocked(p.x, p.z + dz * step)) p.z += dz * step;
      player.rotation.y = Math.atan2(dx, dz);
    }
    left -= dt;
    if (left <= 0) end(false);
    render();
    const t = running && target();
    $('prompt').hidden = !t; if (t) $('prompt').textContent = t.text;
  }
  animate(dt, moving);
  const t = clock.elapsedTime;
  p.y = ended ? Math.abs(Math.sin(t * 6)) * 0.8 : 0;
  if (ended) arms.forEach((a, i) => { a.root.rotation.x = 0; a.root.rotation.z = (i ? 1 : -1) * (2.5 + Math.sin(t * 8) * 0.25); a.mid.rotation.x = -0.2; });
  litter.forEach((l, i) => {
    l.obj.position.y = 0.8 + Math.sin(clock.elapsedTime * 2 + i) * 0.12;
    l.tag.visible = dist(l.obj.position.x, l.obj.position.z) < 14;
  });
  bins.forEach(b => b.tag.visible = dist(b.x, b.z) < 14);
  // see through anything standing between the camera and the player
  for (const f of running ? faders : []) {
    const hide = f.z > p.z && f.z - p.z < 15 && Math.abs(f.x - p.x) < f.hw + 1.5;
    if (hide === f.faded) continue;
    f.faded = hide;
    f.g.traverse(o => { if (o.material) { o.material.transparent = hide || o.isSprite; o.material.opacity = hide ? 0.25 : 1; o.material.needsUpdate = true; } });
  }
  sun.position.set(p.x + 20, 30, p.z + 10); sun.target.position.copy(p);
  camGoal.set(p.x, 11, p.z + 12);
  const intro = !running && !ended;
  if (intro) camGoal.set(Math.sin(t * 0.2) * 55, 36, Math.cos(t * 0.2) * 55);
  else if (ended) camGoal.set(p.x + Math.sin(t * 0.6) * 10, 6, p.z + Math.cos(t * 0.6) * 10);
  camera.position.lerp(camGoal, 1 - Math.exp(-(intro ? 2 : 4) * dt));
  if (intro) camera.lookAt(0, 0, 0); else camera.lookAt(p.x, 1, p.z - 1);
  if (intro || ended) faders.forEach(f => { if (f.faded) { f.faded = false; f.g.traverse(o => { if (o.material) o.material.opacity = 1; }); } });
  drawMap();
  renderer.render(scene, camera);
});
