// Crafting & gathering: inventory, resep, dan aksi kumpulkan/bangun.
// Rantai survival: kumpulkan -> crafting -> crafting itu menjawab bahaya
// (tombak lawan serigala, api unggun untuk cahaya + hangat + masak).
import { CFG, RES_NAMES } from './config.js';
import { nearestNode } from './world.js';
import { hurtEnemy } from './entities.js';

export function canAfford(inv, cost) {
  return Object.entries(cost).every(([k, v]) => (inv[k] || 0) >= v);
}
export function pay(inv, cost) {
  for (const [k, v] of Object.entries(cost)) inv[k] -= v;
}
export function craftableList(inv) {
  return Object.entries(CFG.craft).map(([key, r]) => ({ key, ...r, ok: canAfford(inv, r.cost) }));
}
// Kumpulkan node terdekat: hasil masuk inventory, node berkurang, efek muncul.
export function gather(player, world, fx) {
  if (player.gatherCd > 0) return null;
  const n = nearestNode(world, player.x, player.y, CFG.player.gatherRange + 30);
  if (!n) return null;
  player.gatherCd = 0.55;
  const y = CFG.nodes[n.type].yield;
  const got = [];
  for (const [k, v] of Object.entries(y)) { player.inv[k] = (player.inv[k] || 0) + v; got.push(`+${v} ${RES_NAMES[k]}`); }
  n.hp -= 1;
  player.gathered += 1;
  if (fx) {
    const colors = n.type === 'tree' ? ['#6fae4e', '#8a5a2b', '#a8d47a'] : n.type === 'rock' ? ['#8a8d90', '#c9ced1', '#6e7276'] : n.type === 'bush' ? ['#7a5fd0', '#4ecb71', '#a86fd0'] : ['#b8e986', '#6fae4e'];
    fx.burst(n.x, n.y - 10, 12, colors, 150, 4);
    fx.floater(player.x, player.y - 34, got.join(' '), '#b8e986', 18);
  }
  if (n.hp <= 0) {
    // Node habis: tumbuh lagi di tempat acak setelah beberapa saat (respawn di main).
    n.respawnT = 25 + Math.random() * 20;
  }
  return { node: n, got };
}
// Crafting: bayar cost, terapkan efeknya (tombak/obor ke pemain, api/dinding ke dunia).
export function craft(player, world, key, fx) {
  const r = CFG.craft[key];
  if (!r || !canAfford(player.inv, r.cost)) return false;
  pay(player.inv, r.cost);
  player.crafted += 1;
  if (key === 'spear') { player.spear = true; }
  else if (key === 'torch') { player.torch = true; player.torchOn = true; }
  else if (key === 'campfire') {
    world.structures.push({ type: 'campfire', x: player.x + player.facing * 46, y: player.y + 30, born: world.time, id: world.structures.length });
  } else if (key === 'wall') {
    world.structures.push({ type: 'wall', x: player.x + player.facing * 52, y: player.y, hp: 60, id: world.structures.length });
  }
  if (fx) { fx.ring(player.x, player.y, '#ffd94a'); fx.floater(player.x, player.y - 34, `${r.label} jadi!`, '#ffd94a', 20); }
  return true;
}
// Makan: berry/daging memulihkan lapar + sedikit HP.
export function eat(player, kind, fx) {
  const f = CFG.food[kind];
  if (!f || (player.inv[kind] || 0) <= 0) return false;
  player.inv[kind] -= 1;
  player.hunger = Math.min(CFG.player.hungerMax, player.hunger + f.hunger);
  player.hp = Math.min(CFG.player.hpMax, player.hp + f.hp);
  if (fx) { fx.floater(player.x, player.y - 34, `+${f.hunger} lapar  +${f.hp} HP`, '#7be495', 18); fx.burst(player.x, player.y - 10, 8, ['#7be495', '#ffffff'], 90, 3, 60); }
  return true;
}
// Serang: pukulan busur di depan pemain; kena musuh dalam jangkauan + sudut.
export function attack(player, enemies, fx) {
  if (player.attackCd > 0) return 0;
  player.attackCd = CFG.player.attackCd;
  player.swingT = 0.22;
  const range = player.spear ? CFG.player.attackRangeSpear : CFG.player.attackRangeFist;
  const dmg = player.spear ? CFG.player.spearDmg : CFG.player.fistDmg;
  let hits = 0;
  const ax = player.x + player.facing * range * 0.6;
  for (const e of enemies) {
    if (e.kind === 'bird' || e.hp <= 0) continue;
    const d = Math.hypot(e.x - player.x, e.y - player.y);
    const facingOk = (e.x - player.x) * player.facing > -10;
    if (d < range + e.r && facingOk) {
      const dead = hurtEnemy(e, dmg, fx);
      hits += 1;
      if (dead) {
        player.kills += 1;
        const drop = e.kind === 'boar' ? CFG.enemies.boar.drop : CFG.enemies.wolf.drop;
        for (const [k, v] of Object.entries(drop)) player.inv[k] = (player.inv[k] || 0) + v;
        if (fx) { fx.burst(e.x, e.y, 18, ['#ffd94a', '#ff9a2a', '#ffffff'], 220, 5); fx.floater(e.x, e.y - 30, `+${drop.meat || 1} Daging`, '#ffd94a', 18); }
      }
    }
  }
  if (hits > 0 && fx) { fx.shake(5, 0.18); fx.stop(0.05); }
  else if (fx) { fx.burst(ax, player.y, 4, ['#ffffff'], 60, 2, 0); }
  return hits;
}
