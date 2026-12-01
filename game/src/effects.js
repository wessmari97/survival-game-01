// Efek game-feel: partikel, damage number, screen shake, hit-stop.
// Pola juara: hit dan pickup harus TERBACA instan — angka melayang,
// serpihan beterbangan, layar bergetar, dan jeda singkat saat pukulan kena.
export class Effects {
  constructor() {
    this.particles = []; // {x,y,vx,vy,life,maxLife,size,color,grav,shape}
    this.floaters = []; // {x,y,text,life,color,size}
    this.shakeT = 0; this.shakeMag = 0;
    this.hitStop = 0; // detik freeze
  }
  burst(x, y, n, colors, speed = 160, size = 4, grav = 320) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = speed * (0.35 + Math.random() * 0.65);
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
        life: 0.45 + Math.random() * 0.4, maxLife: 0.85,
        size: size * (0.6 + Math.random() * 0.8),
        color: colors[(Math.random() * colors.length) | 0], grav,
        shape: Math.random() < 0.5 ? 'rect' : 'circle',
      });
    }
  }
  ring(x, y, color = '#ffd94a') {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      this.particles.push({
        x, y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190,
        life: 0.3, maxLife: 0.3, size: 3, color, grav: 0, shape: 'circle',
      });
    }
  }
  floater(x, y, text, color = '#ffffff', size = 20) {
    this.floaters.push({ x, y, text, life: 1.0, color, size });
  }
  shake(mag, dur = 0.22) { this.shakeMag = Math.max(this.shakeMag, mag); this.shakeT = Math.max(this.shakeT, dur); }
  stop(t = 0.06) { this.hitStop = Math.max(this.hitStop, t); }
  update(dt) {
    if (this.hitStop > 0) { this.hitStop -= dt; return; }
    for (const p of this.particles) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const f of this.floaters) { f.life -= dt; f.y -= 42 * dt; }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    if (this.shakeT > 0) this.shakeT -= dt; else this.shakeMag = 0;
  }
  offset() {
    if (this.shakeT <= 0) return { x: 0, y: 0 };
    const m = this.shakeMag * (this.shakeT / 0.22);
    return { x: (Math.random() - 0.5) * m * 2, y: (Math.random() - 0.5) * m * 2 };
  }
  // Digambar dalam koordinat DUNIA (pemanggil sudah translate kamera),
  // jadi pakai x/y apa adanya — jangan kurangi kamera lagi.
  draw(ctx) {
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a, 0, 6.2832); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const f of this.floaters) {
      ctx.globalAlpha = Math.min(1, f.life * 1.6);
      ctx.font = `bold ${f.size}px system-ui, sans-serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}
