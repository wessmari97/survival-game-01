// Input: keyboard + mouse. Satu sumber kebenaran untuk semua aksi.
// WASD/panah gerak, E kumpulkan/interaksi, Spasi/klik serang,
// 1-4 crafting, Q makan berry, F makan daging, R restart (game over).
export const input = {
  keys: new Set(),
  mouse: { x: 0, y: 0, down: false, clicked: false },
  pressed: new Set(), // tombol yang baru ditekan frame ini (edge)
  init(canvas) {
    addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat) { this.keys.add(e.key.toLowerCase()); this.pressed.add(e.key.toLowerCase()); }
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mousedown', (e) => { this.mouse.down = true; this.mouse.clicked = true; });
    addEventListener('mouseup', () => { this.mouse.down = false; });
    addEventListener('blur', () => { this.keys.clear(); this.mouse.down = false; });
  },
  axis() {
    let x = 0, y = 0;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    if (this.keys.has('w') || this.keys.has('arrowup')) y -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y += 1;
    if (x && y) { x *= 0.7071; y *= 0.7071; }
    return { x, y };
  },
  wasPressed(key) { return this.pressed.has(key.toLowerCase()); },
  endFrame() { this.pressed.clear(); this.mouse.clicked = false; },
};
