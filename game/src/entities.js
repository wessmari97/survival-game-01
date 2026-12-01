// Entitas: pemain, babi hutan, serigala, burung.
// Musuh punya perilaku jelas: babi berkeliaran lalu menyeruduk saat dekat,
// serigala memburu di malam hari tapi menjauhi cahaya api.
import { CFG } from './config.js';
import { clamp, dist, angTo } from './random.js';

export function makePlayer(x, y) {
  return {
    kind: 'player', x, y, r: 20, hp: CFG.player.hpMax, hunger: CFG.player.hungerMax,
    facing: 1, moving: false, attackCd: 0, gatherCd: 0, hurtT: 0, swingT: 0,
    spear: false, torch: false, torchOn: false,
    inv: { wood: 0, stone: 0, fiber: 0, berry: 0, meat: 0 },
    kills: 0, gathered: 0, crafted: 0,
  };
}
export function makeBoar(x, y) {
  return { kind: 'boar', x, y, r: 22, hp: CFG.enemies.boar.hp, state: 'wander', tx: x, ty: y, wt: 0, cd: 0, hurtT: 0, face: 1, phase: Math.random() * 6.28 };
}
export function makeWolf(x, y) {
  return { kind: 'wolf', x, y, r: 20, hp: CFG.enemies.wolf.hp, state: 'hunt', cd: 0, hurtT: 0, face: 1, phase: Math.random() * 6.28 };
}
export function makeBird(x, y) {
  return { kind: 'bird', x, y, vx: 40 + Math.random() * 30, vy: 0, phase: Math.random() * 6.28 };
}

export function updatePlayer(p, ax, ay, dt, world) {
  p.moving = ax !== 0 || ay !== 0;
  if (p.moving) { p.facing = ax !== 0 ? Math.sign(ax) : p.facing; }
  p.x = clamp(p.x + ax * CFG.player.speed * dt, 60, CFG.world.w - 60);
  p.y = clamp(p.y + ay * CFG.player.speed * dt, 60, CFG.world.h - 60);
  p.attackCd = Math.max(0, p.attackCd - dt);
  p.gatherCd = Math.max(0, p.gatherCd - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.swingT = Math.max(0, p.swingT - dt);
  // Lapar berkurang terus; lapar 0 -> HP terkuras.
  p.hunger = clamp(p.hunger - CFG.player.hungerDrain * dt - (p.moving ? CFG.player.runDrain * dt : 0), 0, CFG.player.hungerMax);
  if (p.hunger <= 0) p.hp = Math.max(0, p.hp - 2.5 * dt);
  // Regenerasi pelan di dekat api unggun.
  for (const s of world.structures || []) {
    if (s.type === 'campfire' && dist(p.x, p.y, s.x, s.y) < 190) p.hp = Math.min(CFG.player.hpMax, p.hp + CFG.campfire.heal * dt);
  }
}

export function updateBoar(b, p, dt, fx) {
  b.hurtT = Math.max(0, b.hurtT - dt);
  b.cd = Math.max(0, b.cd - dt);
  const d = dist(b.x, b.y, p.x, p.y);
  if (b.state === 'wander') {
    b.wt -= dt;
    if (b.wt <= 0) { b.tx = b.x + (Math.random() - 0.5) * 300; b.ty = b.y + (Math.random() - 0.5) * 300; b.wt = 2 + Math.random() * 3; }
    const a = angTo(b.x, b.y, b.tx, b.ty);
    b.face = Math.sign(Math.cos(a)) || b.face;
    b.x += Math.cos(a) * 34 * dt; b.y += Math.sin(a) * 34 * dt;
    if (d < 150) b.state = 'charge';
  } else if (b.state === 'charge') {
    const a = angTo(b.x, b.y, p.x, p.y);
    b.face = Math.sign(Math.cos(a)) || b.face;
    b.x += Math.cos(a) * CFG.enemies.boar.chargeSpeed * dt;
    b.y += Math.sin(a) * CFG.enemies.boar.chargeSpeed * dt;
    if (d < CFG.enemies.boar.range + p.r && b.cd <= 0) {
      b.cd = 1.1; hurtPlayer(p, CFG.enemies.boar.dmg, b.x, b.y, fx);
    }
    if (d > 260) b.state = 'wander';
  }
  b.x = clamp(b.x, 60, CFG.world.w - 60); b.y = clamp(b.y, 60, CFG.world.h - 60);
}

export function updateWolf(wf, p, dt, world, fx) {
  wf.hurtT = Math.max(0, wf.hurtT - dt);
  wf.cd = Math.max(0, wf.cd - dt);
  // Menjauhi cahaya api unggun.
  for (const s of world.structures || []) {
    if (s.type === 'campfire' && dist(wf.x, wf.y, s.x, s.y) < CFG.campfire.wolfKeepOut) {
      const a = angTo(s.x, s.y, wf.x, wf.y);
      wf.face = Math.sign(Math.cos(a)) || wf.face;
      wf.x += Math.cos(a) * 150 * dt; wf.y += Math.sin(a) * 150 * dt;
      return;
    }
  }
  const d = dist(wf.x, wf.y, p.x, p.y);
  const a = angTo(wf.x, wf.y, p.x, p.y);
  wf.face = Math.sign(Math.cos(a)) || wf.face;
  const sp = CFG.enemies.wolf.speed * (d > 320 ? 0.7 : 1);
  wf.x += Math.cos(a) * sp * dt; wf.y += Math.sin(a) * sp * dt;
  if (d < CFG.enemies.wolf.range + p.r && wf.cd <= 0) {
    wf.cd = 1.0; hurtPlayer(p, CFG.enemies.wolf.dmg, wf.x, wf.y, fx);
  }
  wf.x = clamp(wf.x, 60, CFG.world.w - 60); wf.y = clamp(wf.y, 60, CFG.world.h - 60);
}

export function hurtPlayer(p, dmg, fromX, fromY, fx) {
  if (p.hp <= 0) return;
  p.hp = Math.max(0, p.hp - dmg);
  p.hurtT = 0.45;
  if (fx) { fx.shake(9, 0.28); fx.burst(p.x, p.y, 12, ['#ff5a4a', '#ffb199', '#7a1f16'], 200, 5); fx.floater(p.x, p.y - 30, `-${dmg}`, '#ff6b5e', 24); }
}
export function hurtEnemy(e, dmg, fx) {
  e.hp -= dmg; e.hurtT = 0.3;
  if (fx) { fx.burst(e.x, e.y, 10, ['#ff5a4a', '#ffd94a', '#ffffff'], 180, 4); fx.floater(e.x, e.y - 28, `-${dmg}`, '#ffd94a', 22); fx.stop(0.05); }
  return e.hp <= 0;
}
