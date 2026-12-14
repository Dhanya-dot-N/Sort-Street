import * as THREE from './three.module.js';

const $ = id => document.getElementById(id);
const BINS = {
  wet: { name: 'Wet', color: 0x2e9e4f, x: -6 },
  dry: { name: 'Dry', color: 0x2468c9, x: -2 },
  san: { name: 'Sanitary', color: 0xd23b3b, x: 2 },
  spc: { name: 'Special Care', color: 0x333a40, x: 6 },
};
const ITEMS = {
  peel:    ['Banana peel', 'wet', 0xe8c52e, 'Fruit peels are food waste that can be composted.'],
  leaf:    ['Banana leaf', 'wet', 0x3f8f2f, 'A used banana leaf with food on it is biodegradable and can be composted.'],
  jar:     ['Glass jar', 'dry', 0x9fd8d0, 'Glass is dry waste and can be recycled. Rinse it first.'],
  bottle:  ['Plastic bottle', 'dry', 0x58b7e8, 'Plastic is dry waste. Empty it so it can be recycled.'],
  box:     ['Cardboard box', 'dry', 0xb9874f, 'Clean paper and cardboard are dry, recyclable waste.'],
  wrapper: ['Snack wrapper', 'dry', 0xe86a2a, 'Food packets are dry waste. Keep them away from wet food scraps.'],
  diaper:  ['Used diaper', 'san', 0xf2f2f2, 'Diapers carry germs, so wrap them securely and put them in sanitary waste.'],
  pad:     ['Sanitary pad', 'san', 0xf3b7c8, 'Used pads are sanitary waste and must be wrapped securely.'],
  battery: ['Old battery', 'spc', 0xc9a227, 'Batteries contain harmful chemicals and need special handling.'],
  bulb:    ['Fused bulb', 'spc', 0xfff3a0, 'Bulbs can contain harmful material and break easily.'],
  medicine:['Expired medicine', 'spc', 0x9b59b6, 'Expired medicines can poison water and soil.'],
  wire:    ['Electric wire', 'spc', 0xc0392b, 'Wires are e-waste for an authorised collector; here they go with Special Care.'],
};
const LITTER = [['jar',-14,-6],['bottle',11,-10],['box',-4,-16],['diaper',15,3],['pad',-16,9],
  ['battery',5,-18],['bulb',-8,13],['medicine',18,-6],['wire',-18,-13],['peel',9,11]];
const SHOPS = [
  { name: 'Supermarket', x: -12, z: -19, color: 0xf2a93b, give: 'wrapper', act: 'buy and eat a snack' },
  { name: 'Restaurant', x: 12, z: -19, color: 0xd96c4f, give: 'leaf', act: 'eat on a banana leaf' },
];
const TIME = 240, MAX_BAG = 3, LIMIT = 22;

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe3f5);
scene.fog = new THREE.Fog(0xbfe3f5, 45, 90);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 200);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7a55, 1.6));
const sun = new THREE.DirectionalLight(0xfff2d5, 1.6);
sun.position.set(20, 30, 10); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 });
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const mat = c => new THREE.MeshLambertMaterial({ color: c });
function mesh(geo, color, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
}
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const C = (a, b, h, s = 16) => new THREE.CylinderGeometry(a, b, h, s);
const S = r => new THREE.SphereGeometry(r, 16, 12);

function label(text, scale = 1) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.font = 'bold 48px system-ui';
  const w = Math.min(g.measureText(text).width + 40, 512);
  g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect((512 - w) / 2, 8, w, 80, 20); g.fill();
  g.fillStyle = '#16241c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 50, 490);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
  s.scale.set(5.3 * scale, scale, 1); return s;
}
function addLabel(text, x, y, z, parent = scene, scale = 1) {
  const s = label(text, scale); s.position.set(x, y, z); parent.add(s); return s;
}

// ---- world ----
mesh(B(60, 1, 60), 0x9cc06b, 0, -0.5, 0);
mesh(B(44, 0.05, 9), 0x55585c, 0, 0.02, 3);
for (let x = -20; x <= 20; x += 4) mesh(B(2, 0.02, 0.3), 0xf5f0d8, x, 0.06, 3);
mesh(B(16, 0.06, 4), 0xcfc6b2, 0, 0.03, -8);
const blocks = [];
function building(x, z, w, h, d, color) {
  mesh(B(w, h, d), color, x, h / 2, z);
  mesh(B(w + 0.6, 0.4, d + 0.6), 0x8a4b38, x, h + 0.2, z);
  blocks.push({ x, z, hw: w / 2 + 0.5, hd: d / 2 + 0.5 });
}
for (const s of SHOPS) {
  building(s.x, s.z, 9, 4.5, 5, s.color);
  mesh(B(7, 0.2, 1.4), 0xffffff, s.x, 3.5, s.z + 3.1);
  mesh(B(2, 2.2, 0.1), 0x4a3426, s.x, 1.1, s.z + 2.55);
  addLabel(s.name, s.x, 6, s.z, scene, 1.3);
}
[[-23,-4,0x7fb3d5],[23,-8,0xc39bd3],[23,8,0x76d7c4],[-23,10,0xf1948a]].forEach(([x,z,c]) => building(x, z, 4, 5, 6, c));
[[-20,-9],[13,-4],[-18,17],[-19,0],[18,-12],[2,-22]].forEach(([x,z]) => {
  mesh(C(0.25, 0.35, 2), 0x7a5230, x, 1, z); mesh(S(1.4), 0x3d7a3a, x, 3, z);
  blocks.push({ x, z, hw: 0.7, hd: 0.7 });
});
for (const bin of Object.values(BINS)) {
  mesh(C(0.9, 0.75, 1.8), bin.color, bin.x, 0.9, -8);
  mesh(C(1, 1, 0.2), bin.color, bin.x, 1.9, -8);
  addLabel(bin.name, bin.x, 2.9, -8, scene, 0.7);
  blocks.push({ x: bin.x, z: -8, hw: 1.2, hd: 1.2 });
}

function itemModel(key) {
  const g = new THREE.Group(), col = ITEMS[key][2];
  const add = (geo, c = col, x = 0, y = 0, z = 0) => mesh(geo, c, x, y, z, g);
  if (key === 'jar') { add(C(0.35, 0.35, 0.7)); add(C(0.25, 0.25, 0.15), 0x999999, 0, 0.42); }
  else if (key === 'bottle') { add(C(0.25, 0.25, 0.8)); add(C(0.09, 0.2, 0.3), col, 0, 0.55); }
  else if (key === 'battery') { add(C(0.22, 0.22, 0.7)); add(C(0.08, 0.08, 0.12), 0x222222, 0, 0.4); }
  else if (key === 'bulb') { add(S(0.33), col, 0, 0.2); add(C(0.15, 0.15, 0.3), 0x888888, 0, -0.18); }
  else if (key === 'wire') { add(new THREE.TorusKnotGeometry(0.35, 0.06, 64, 8)); }
  else if (key === 'peel') { add(new THREE.TorusGeometry(0.35, 0.11, 8, 16, Math.PI * 1.2)); }
  else if (key === 'leaf') { add(B(1.1, 0.06, 0.6)); add(B(1.1, 0.08, 0.05), 0xc7e28a); }
  else if (key === 'box') add(B(0.8, 0.6, 0.6));
  else if (key === 'medicine') { add(B(0.7, 0.4, 0.35)); add(B(0.25, 0.08, 0.36), 0xffffff); }
  else add(B(0.7, 0.3, 0.5));
  return g;
}

const player = new THREE.Group();
mesh(C(0.45, 0.55, 1.3), 0xff8f3f, 0, 1.05, 0, player);
mesh(S(0.4), 0xc68642, 0, 2.05, 0, player);
mesh(C(0.42, 0.42, 0.2), 0x1f7a46, 0, 2.4, 0, player);
mesh(B(0.12, 0.1, 0.1), 0x111111, 0, 2.1, 0.4, player);
scene.add(player);

// ---- state ----
let litter = [], bag = [], score = 0, sorted = 0, mistakes = 0, left = TIME, running = false, total = 0;
const keys = {};

function reset() {
  litter.forEach(l => scene.remove(l.obj));
  litter = LITTER.map(([key, x, z]) => {
    const obj = itemModel(key); obj.position.set(x, 0.8, z); scene.add(obj);
    addLabel(ITEMS[key][0], 0, 1.1, 0, obj, 0.7);
    return { key, obj };
  });
  SHOPS.forEach(s => s.used = false);
  total = LITTER.length + SHOPS.length;
  bag = []; score = 0; sorted = 0; mistakes = 0; left = TIME;
  player.position.set(0, 0, 1);
  render();
}
function render() {
  const t = Math.max(0, Math.ceil(left));
  $('hud').textContent = `Score ${score} · Sorted ${sorted}/${total} · ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('bag').innerHTML = `<b>Bag ${bag.length}/${MAX_BAG}</b><br>` +
    (bag.map((k, i) => (i === 0 ? '▶ ' : '&nbsp;&nbsp;&nbsp;') + ITEMS[k][0]).join('<br>') || 'empty');
}
function say(text, source = '') { $('say').textContent = text; $('src').textContent = source; }

let askId = 0;
async function guide(key, chosen) {
  const [item, right, , reason] = ITEMS[key];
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

const near = (x, z, r) => Math.hypot(player.position.x - x, player.position.z - z) < r;
function target() {
  for (const [id, b] of Object.entries(BINS))
    if (near(b.x, -8, 2.5)) return { text: bag.length ? `E: put ${ITEMS[bag[0]][0]} in ${b.name}` : 'Your bag is empty', run: () => drop(id) };
  for (const l of litter)
    if (near(l.obj.position.x, l.obj.position.z, 1.8))
      return { text: bag.length < MAX_BAG ? `E: pick up ${ITEMS[l.key][0]}` : 'Bag full. Go to the bins', run: () => pick(l) };
  for (const s of SHOPS)
    if (!s.used && near(s.x, s.z + 3.5, 2.8))
      return { text: bag.length < MAX_BAG ? `E: ${s.act}` : 'Bag full. Go to the bins', run: () => shop(s) };
  return null;
}
function pick(l) {
  if (bag.length >= MAX_BAG) return;
  bag.push(l.key); scene.remove(l.obj); litter.splice(litter.indexOf(l), 1);
}
function shop(s) {
  if (bag.length >= MAX_BAG) return;
  s.used = true; bag.push(s.give);
  say(s.give === 'leaf' ? 'Tasty meal! Now the banana leaf is in your bag.' : 'Yum! Now you have an empty wrapper.');
}
function drop(id) {
  if (!bag.length) return;
  const key = bag[0];
  if (ITEMS[key][1] === id) { bag.shift(); score += 10; sorted++; }
  else { score -= 5; mistakes++; }
  guide(key, id);
  if (sorted === total) end(true);
}
function end(won) {
  running = false;
  if (won) score += Math.ceil(left);
  $('title').textContent = won ? 'Street is clean!' : 'Time is up';
  $('text').textContent = `Score ${score}. You sorted ${sorted} of ${total} with ${mistakes} wrong tries.`;
  $('go').textContent = 'Play again';
  $('screen').hidden = false; $('prompt').hidden = true;
}

$('go').onclick = () => { reset(); $('screen').hidden = true; $('go').blur(); running = true; };
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (!running || e.repeat) return;
  if (e.code === 'KeyE') { target()?.run(); render(); }
  if (e.code === 'KeyQ' && bag.length > 1) { bag.push(bag.shift()); render(); }
});
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

const blocked = (x, z) => blocks.some(b => Math.abs(x - b.x) < b.hw && Math.abs(z - b.z) < b.hd);
const clock = new THREE.Clock();
const camGoal = new THREE.Vector3();
reset();
camera.position.set(0, 13, 15);
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (running) {
    const dx = !!(keys.KeyD || keys.ArrowRight) - !!(keys.KeyA || keys.ArrowLeft);
    const dz = !!(keys.KeyS || keys.ArrowDown) - !!(keys.KeyW || keys.ArrowUp);
    if (dx || dz) {
      const step = 9 * dt / Math.hypot(dx, dz), p = player.position;
      const nx = THREE.MathUtils.clamp(p.x + dx * step, -LIMIT, LIMIT);
      const nz = THREE.MathUtils.clamp(p.z + dz * step, -LIMIT - 2, LIMIT);
      if (!blocked(nx, p.z)) p.x = nx;
      if (!blocked(p.x, nz)) p.z = nz;
      player.rotation.y = Math.atan2(dx, dz);
    }
    left -= dt;
    if (left <= 0) end(false);
    render();
    const t = running && target();
    $('prompt').hidden = !t; if (t) $('prompt').textContent = t.text;
  }
  litter.forEach((l, i) => l.obj.position.y = 0.8 + Math.sin(clock.elapsedTime * 2 + i) * 0.12);
  camGoal.set(player.position.x, 13, player.position.z + 14);
  camera.position.lerp(camGoal, 1 - Math.exp(-5 * dt));
  camera.lookAt(player.position.x, 1, player.position.z - 1);
  renderer.render(scene, camera);
});
