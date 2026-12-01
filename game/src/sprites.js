// Sprite loader: hand-drawn PNG sprites (game/assets/).
// Loads async before the first frame. If a sprite fails to load, its entry
// stays null and render.js falls back to the code-drawn art, so the game
// never breaks on a missing image.
const FILES = {
  player: 'player.png',
  playerNospear: 'player_nospear.png',
  wolf: 'wolf.png',
  boar: 'boar.png',
  palm: 'palm.png',
  rock: 'rock.png',
  bush: 'bush.png',
};

export const SPRITES = {};
for (const k of Object.keys(FILES)) SPRITES[k] = null;

export function loadSprites() {
  const jobs = Object.entries(FILES).map(([key, file]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { SPRITES[key] = img; resolve(); };
    img.onerror = () => { SPRITES[key] = null; resolve(); };
    img.src = `./assets/${file}`;
  }));
  return Promise.all(jobs);
}

export function spriteReady(img) {
  return !!img && img.complete && img.naturalWidth > 0;
}
