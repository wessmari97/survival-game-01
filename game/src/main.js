// Pulau Bertahan — game loop utama.
// Survival original: kumpulkan -> crafting -> bertahan dari ancaman.
// Satu file ini yang mengatur state; tiap sistem hidup di filenya sendiri.
import { CFG } from './config.js';
import { input } from './input.js';
import { makeWorld, updateWorld, isNight, nearestNode } from './world.js';
import { makePlayer, makeBoar, makeWolf, makeBird, updatePlayer, updateBoar, updateWolf } from './entities.js';
import { gather, craft, eat, attack, craftableList } from './craft.js';
import { Effects } from './effects.js';
import { drawGame } from './render.js';
import { setupShot } from './shots.js';
import { loadSprites } from './sprites.js';
import { clamp, dist } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CFG.view.w; canvas.height = CFG.view.h;
input.init(canvas);

const params = new URLSearchParams(location.search);
const shotN = params.has('shot') ? parseInt(params.get('shot') || '1', 10) : 0;

const S = {
  world: makeWorld(1337),
  player: makePlayer(1150, 820),
  enemies: [],
  cam: { x: 0, y: 0 },
  fx: new Effects(),
  now: 0,
  banner: null, bannerT: 0,
  gameOver: false,
  spawnT: 6, boarT: 4,
  shotLabel: null,
  shot: shotN,
};
// Musuh awal: 2 babi + 1 burung.
S.enemies.push(makeBoar(1450, 700), makeBoar(850, 1050), makeBird(900, 400));
S.world.structures = [];

function setBanner(text, dur = 3.2) { S.banner = text; S.bannerT = dur; }

function spawnLogic(dt) {
  S.spawnT -= dt; S.boarT -= dt;
  const night = isNight(S.world);
  const wolves = S.enemies.filter((e) => e.kind === 'wolf' && e.hp > 0).length;
  const boars = S.enemies.filter((e) => e.kind === 'boar' && e.hp > 0).length;
  // Malam: serigala datang berkelompok. Siang: babi sesekali.
  if (night && S.spawnT <= 0 && wolves < 2 + Math.floor(S.world.day / 2)) {
    const a = Math.random() * Math.PI * 2;
    const w = makeWolf(S.player.x + Math.cos(a) * 520, S.player.y + Math.sin(a) * 380);
    S.enemies.push(w);
    S.spawnT = 14 + Math.random() * 10;
    if (wolves === 0) setBanner('Serigala menyerang!');
  }
  if (!night && S.boarT <= 0 && boars < 3) {
    const a = Math.random() * Math.PI * 2;
    S.enemies.push(makeBoar(S.player.x + Math.cos(a) * 480, S.player.y + Math.sin(a) * 360));
    S.boarT = 20 + Math.random() * 14;
  }
  // Burung ambient sesekali.
  if (Math.random() < dt * 0.05 && S.enemies.filter((e) => e.kind === 'bird').length < 2) {
    S.enemies.push(makeBird(S.cam.x - 60, 260 + Math.random() * 200));
  }
  // Bersihkan yang mati/jauh.
  S.enemies = S.enemies.filter((e) => e.hp > 0 || e.kind === 'bird');
  for (const b of S.enemies) if (b.kind === 'bird') { b.x += b.vx * dt; if (b.x > S.cam.x + CFG.view.w + 80) b.hp = 0; }
  S.enemies = S.enemies.filter((e) => e.hp > 0);
  // Node yang habis tumbuh lagi di tempat acak.
  for (const n of S.world.nodes) {
    if (n.hp <= 0) {
      n.respawnT = (n.respawnT ?? 20) - dt;
      if (n.respawnT <= 0) {
        n.x = clamp(S.player.x + (Math.random() - 0.5) * 900, 120, CFG.world.w - 120);
        n.y = clamp(S.player.y + (Math.random() - 0.5) * 700, 120, CFG.world.h - 120);
        n.hp = n.maxHp;
      }
    }
  }
}

function update(dt) {
  const p = S.player;
  if (S.gameOver) {
    if (input.wasPressed('r')) location.reload();
    return;
  }
  // Gerak.
  const ax = input.axis();
  updatePlayer(p, ax.x, ax.y, dt, S.world);
  // Kumpul.
  if (input.wasPressed('e')) {
    const g = gather(p, S.world, S.fx);
    if (!g && nearestNode(S.world, p.x, p.y, CFG.player.gatherRange + 30)) setBanner('Node sudah habis — cari yang lain');
  }
  // Serang.
  if (input.wasPressed(' ') || input.mouse.clicked) {
    const face = input.mouse.clicked ? Math.sign((input.mouse.x + S.cam.x) - p.x) || p.facing : p.facing;
    p.facing = face;
    attack(p, S.enemies, S.fx);
  }
  // Crafting 1-4.
  for (const key of ['1', '2', '3', '4']) {
    if (input.wasPressed(key)) {
      const map = { 1: 'torch', 2: 'spear', 3: 'campfire', 4: 'wall' };
      const ok = craft(p, S.world, map[key], S.fx);
      if (!ok) setBanner('Resource belum cukup!', 1.6);
    }
  }
  // Makan.
  if (input.wasPressed('q')) eat(p, 'berry', S.fx);
  if (input.wasPressed('f')) eat(p, 'meat', S.fx);
  // Musuh.
  for (const e of S.enemies) {
    if (e.kind === 'boar') updateBoar(e, p, dt, S.fx);
    else if (e.kind === 'wolf') updateWolf(e, p, dt, S.world, S.fx);
  }
  // Dunia + cuaca.
  const prevDay = S.world.day;
  updateWorld(S.world, dt);
  if (S.world.day !== prevDay) setBanner(`Hari ${S.world.day} — kamu bertahan!`, 3.5);
  spawnLogic(dt);
  // Kamera mengikuti pemain, sedikit mendahului arah gerak.
  const tx = clamp(p.x - CFG.view.w / 2 + p.facing * 40, 0, CFG.world.w - CFG.view.w);
  const ty = clamp(p.y - CFG.view.h / 2, 0, CFG.world.h - CFG.view.h);
  S.cam.x += (tx - S.cam.x) * Math.min(1, dt * 5);
  S.cam.y += (ty - S.cam.y) * Math.min(1, dt * 5);
  // Banner.
  if (S.bannerT > 0) { S.bannerT -= dt; if (S.bannerT <= 0) S.banner = null; }
  S.fx.update(dt);
  // Mati.
  if (p.hp <= 0) { S.gameOver = true; S.fx.shake(12, 0.5); }
  input.endFrame();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  S.now = now / 1000;
  if (!S.shot) update(dt);
  else S.fx.update(dt);
  drawGame(ctx, S);
  requestAnimationFrame(frame);
}

// Hook untuk Playwright test (dipasang awal supaya state bisa dibaca
// selagi sprite dimuat).
window.__game = {
  get state() { return S; },
  get player() { return S.player; },
  get world() { return S.world; },
  get enemies() { return S.enemies; },
  shot: S.shot,
  version: 'pulau-bertahan-v2',
};

// Muat sprite hand-drawn sebelum frame pertama (gagal load -> fallback
// ke art kode di render.js, game tetap jalan).
await loadSprites();

// Mode screenshot: setup keadaan tetap, lalu render.
if (S.shot) {
  setupShot(S, clamp(S.shot, 1, 4));
  // Biarkan partikel/api hidup sebentar supaya frame terlihat hidup.
  for (let i = 0; i < 24; i++) S.fx.update(1 / 60);
  S.now = 2.4;
  drawGame(ctx, S);
  requestAnimationFrame(frame);
} else {
  setBanner('Kumpulkan kayu & batu — buat Api Unggun sebelum malam!', 4);
  requestAnimationFrame(frame);
}
