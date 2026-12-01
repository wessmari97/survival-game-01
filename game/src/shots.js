// Screenshot poses (?shot=1..4): keadaan tetap yang menampilkan game
// pada momen terbaiknya. Tiap shot menunjukkan satu syarat bounty:
// karakter + dunia siang/malam + HP/lapar + inventory + yang dikumpulkan +
// yang dibangun + ancaman di layar.
import { CFG } from './config.js';
import { makeBoar, makeWolf, makeBird } from './entities.js';

export function setupShot(S, n) {
  const { world, player, fx } = S;
  // Reset bersih dari seed yang sama.
  player.inv = { wood: 0, stone: 0, fiber: 0, berry: 0, meat: 0 };
  player.spear = false; player.torch = false; player.torchOn = false;
  player.hp = CFG.player.hpMax; player.hunger = CFG.player.hungerMax;
  player.kills = 0; player.gathered = 0; player.crafted = 0;
  world.structures = [];
  S.enemies = [];
  S.banner = null;
  fx.particles = []; fx.floaters = [];

  if (n === 1) {
    // SIANG — mengumpulkan kayu dari palem, babi di dekatnya.
    world.time = 0.15; world.day = 1; world.rain = 0;
    player.x = 1050; player.y = 800; player.facing = 1;
    player.inv = { wood: 2, stone: 1, fiber: 2, berry: 1, meat: 0 };
    player.gathered = 4;
    const boar = makeBoar(1260, 730); S.enemies.push(boar);
    S.enemies.push(makeBird(900, 420));
    const tree = world.nodes.find((nd) => nd.type === 'tree' && Math.hypot(nd.x - 1120, nd.y - 760) < 220) || world.nodes.find((nd) => nd.type === 'tree');
    if (tree) { fx.burst(tree.x, tree.y - 30, 14, ['#6fae4e', '#8a5a2b', '#a8d47a'], 150, 4); fx.floater(player.x, player.y - 36, '+1 Kayu', '#b8e986', 19); }
    S.shotLabel = 'Hari 1 — Kumpulkan kayu & batu';
  } else if (n === 2) {
    // SENJA — api unggun + tombak + dinding, serigala mendekat di tepi.
    world.time = 0.50; world.day = 1; world.rain = 0;
    player.x = 1150; player.y = 820; player.facing = -1;
    player.inv = { wood: 5, stone: 3, fiber: 2, berry: 2, meat: 0 };
    player.spear = true; player.crafted = 3; player.gathered = 11;
    world.structures.push({ type: 'campfire', x: 1150, y: 880, born: 0.4, id: 0 });
    world.structures.push({ type: 'wall', x: 1060, y: 900, hp: 60, id: 1 });
    world.structures.push({ type: 'torch', x: 1240, y: 900, id: 2 });
    const w1 = makeWolf(1480, 700); const w2 = makeWolf(860, 1020);
    S.enemies.push(w1, w2, makeBird(1000, 380));
    fx.burst(1150, 850, 10, ['#ff9a2a', '#ffd94a'], 80, 3, -40);
    S.banner = 'Senja — api unggun menyala';
    S.shotLabel = 'Senja — Api unggun, tombak & dinding siap';
  } else if (n === 3) {
    // MALAM — bertarung melawan serigala di cahaya api.
    world.time = 0.70; world.day = 1; world.rain = 0;
    player.x = 1150; player.y = 820; player.facing = 1;
    player.inv = { wood: 3, stone: 2, fiber: 1, berry: 1, meat: 1 };
    player.spear = true; player.torchOn = true; player.torch = true; player.kills = 2; player.crafted = 4;
    player.hp = 78; player.hunger = 64;
    world.structures.push({ type: 'campfire', x: 1120, y: 890, born: 0.4, id: 0 });
    world.structures.push({ type: 'torch', x: 1260, y: 880, id: 1 });
    const w1 = makeWolf(1290, 800); const w2 = makeWolf(1010, 900); const w3 = makeWolf(1420, 950);
    S.enemies.push(w1, w2, w3);
    player.swingT = 0.2;
    fx.burst(1290, 790, 16, ['#ff5a4a', '#ffd94a', '#ffffff'], 200, 5);
    fx.floater(1290, 760, '-25', '#ffd94a', 26);
    fx.ring(1290, 800, '#ffd94a');
    fx.shake(6, 0.2);
    S.banner = 'Serigala menyerang!';
    S.shotLabel = 'Malam — Bertarung melawan serigala';
  } else {
    // FAJAR — base lengkap, inventory penuh, hujan mereda.
    world.time = 0.95; world.day = 2; world.rain = 0.25;
    player.x = 1150; player.y = 820; player.facing = 1;
    player.inv = { wood: 8, stone: 5, fiber: 4, berry: 3, meat: 2 };
    player.spear = true; player.torch = true; player.torchOn = false;
    player.kills = 3; player.gathered = 19; player.crafted = 6;
    world.structures.push({ type: 'campfire', x: 1150, y: 890, born: 0.4, id: 0 });
    world.structures.push({ type: 'wall', x: 1050, y: 900, hp: 60, id: 1 });
    world.structures.push({ type: 'wall', x: 1250, y: 900, hp: 60, id: 2 });
    world.structures.push({ type: 'wall', x: 1150, y: 980, hp: 60, id: 3 });
    world.structures.push({ type: 'torch', x: 1060, y: 830, id: 4 });
    const boar = makeBoar(1500, 700); S.enemies.push(boar, makeBird(900, 360), makeBird(1400, 300));
    fx.burst(1150, 860, 8, ['#ff9a2a', '#ffd94a'], 70, 3, -40);
    S.shotLabel = 'Fajar Hari 2 — Base bertahan, persediaan penuh';
  }
  // Kamera ke pemain.
  S.cam.x = player.x - CFG.view.w / 2;
  S.cam.y = player.y - CFG.view.h / 2;
}
