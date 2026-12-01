// Dunia pulau: terrain, node resource, siklus siang-malam, cuaca.
// Layout deterministik dari seed supaya screenshot ?shot=N selalu sama.
// Pulau: pantai pasir di tepi, rumput di dalam, rumpun jungle, kolam air.
import { CFG } from './config.js';
import { mulberry32, randRange, randInt, clamp, lerp } from './random.js';

export function makeWorld(seed = 1337) {
  const rng = mulberry32(seed);
  const W = CFG.world.w, H = CFG.world.h;
  const nodes = [];
  // Hutan palem di barat + tengah, kayu keras di timur, batu di utara.
  const scatter = (type, n, x0, x1, y0, y1) => {
    for (let i = 0; i < n; i++) {
      const x = randRange(rng, x0, x1), y = randRange(rng, y0, y1);
      if (x < 90 || y < 90 || x > W - 90 || y > H - 90) continue;
      nodes.push({ type, x, y, hp: CFG.nodes[type].hp, maxHp: CFG.nodes[type].hp, phase: rng() * 6.28, id: nodes.length });
    }
  };
  scatter('tree', 34, 120, 1100, 200, 1400);
  scatter('tree', 18, 1300, 2280, 200, 1400);
  scatter('rock', 14, 300, 2100, 150, 700);
  scatter('rock', 8, 300, 2100, 900, 1450);
  scatter('bush', 16, 200, 2200, 200, 1400);
  scatter('fiber', 22, 150, 2250, 150, 1450);
  // Kolam air di tenggara.
  const pond = { x: 1950, y: 1150, rx: 210, ry: 130 };
  // Rumpun jungle (bayangan gelap) untuk variasi.
  const jungles = [];
  for (let i = 0; i < 7; i++) jungles.push({ x: randRange(rng, 300, 2100), y: randRange(rng, 300, 1300), r: randRange(rng, 90, 190) });
  // Dekorasi tanah (rumput, bunga, kerikil) — deterministik dari seed.
  const decor = [];
  for (let i = 0; i < 110; i++) {
    const x = randRange(rng, 150, W - 150), y = randRange(rng, 150, H - 150);
    // Hanya di dalam rumput (elips dalam), bukan di pantai/laut.
    const nx = (x - W / 2) / (W / 2 - 150), ny = (y - H / 2) / (H / 2 - 150);
    if (nx * nx + ny * ny > 1) continue;
    const r = rng();
    decor.push({ x, y, kind: r < 0.55 ? 'tuft' : r < 0.8 ? 'flower' : 'pebble', phase: rng() * 6.28 });
  }
  return { seed, nodes, pond, jungles, decor, time: 0.12, day: 1, rain: 0, rainTarget: 0, rainT: 0 };
}

// Fraksi hari 0..1. 0.00-0.45 siang, 0.45-0.55 senja, 0.55-0.90 malam, 0.90-1.00 fajar.
export function isNight(w) { return w.time >= 0.55 && w.time < 0.90; }
export function isDusk(w) { return (w.time >= 0.45 && w.time < 0.55) || (w.time >= 0.90 && w.time < 1.0); }
export function daylight(w) {
  const t = w.time;
  if (t < 0.45) return 1;
  if (t < 0.55) return lerp(1, 0.38, (t - 0.45) / 0.1);
  if (t < 0.90) return 0.38;
  return lerp(0.38, 1, (t - 0.90) / 0.1);
}
export function skyColor(w) {
  const d = daylight(w);
  // siang biru -> senja oranye -> malam biru gelap
  if (w.time >= 0.45 && w.time < 0.55) return { top: '#2c3e6e', mid: '#e8915a', low: '#f7c873' };
  if (w.time >= 0.90) return { top: '#3a4a7a', mid: '#e8a06a', low: '#f2c98a' };
  if (d > 0.6) return { top: '#79b8e8', mid: '#a8d4f0', low: '#d8ecf7' };
  return { top: '#0a1230', mid: '#16224d', low: '#232c5e' };
}
export function updateWorld(w, dt) {
  w.time += dt / CFG.dayLength;
  if (w.time >= 1) { w.time -= 1; w.day += 1; }
  // Cuaca: hujan datang dan pergi perlahan.
  w.rainT -= dt;
  if (w.rainT <= 0) { w.rainTarget = w.rainTarget > 0.5 ? 0 : (Math.random() < 0.3 ? 0.85 : 0); w.rainT = 18 + Math.random() * 30; }
  w.rain = clamp(w.rain + (w.rainTarget - w.rain) * dt * 0.12, 0, 1);
}
export function nearestNode(w, x, y, range) {
  let best = null, bd = range;
  for (const n of w.nodes) {
    if (n.hp <= 0) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}
