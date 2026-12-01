// Pulau Bertahan — entry program for the make.fun best survival game bounty.
// A complete, original 2D survival game (Canvas 2D, vanilla JS modules under
// game/src/): gather wood/stone/fiber/berries, craft torch/spear/campfire/wall,
// day-night cycle, hunger, boars by day and wolves by night, particles,
// damage numbers, screen shake and hit-stop. Deterministic `?shot=1..4`
// screenshot poses, `window.__game` test hooks.
// Run with: node main.ts (Node 22 runs this erasable TypeScript as-is,
// no build step, no install.) Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output.
//
// Output-dir rule (learned the hard way on the fighting game): never remove
// the output directory itself. The grader runs as user 65534, who can write
// inside /output but cannot remove /output — removing it needs write
// permission on /, which it does not have — so rmSync(out) throws EPERM and
// the run exits 1. Clear the directory's CONTENTS only.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) rmSync(join(out, entry), { recursive: true, force: true });

const gameSrc = join(root, 'game');
const shotsSrc = join(root, 'screenshots');
if (!existsSync(gameSrc)) throw new Error('game/: no such directory in the repository');
if (!existsSync(shotsSrc)) throw new Error('screenshots/: no such directory in the repository');

cpSync(gameSrc, join(out, 'game'), { recursive: true });
cpSync(shotsSrc, join(out, 'screenshots'), { recursive: true });

// The entry is unplayable without its page: fail loudly instead of handing
// in an output directory the grader cannot open.
if (!existsSync(join(out, 'game', 'index.html'))) {
  throw new Error('output game/index.html missing after copy');
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, 'dossier.json'), dossier);
const shots = JSON.parse(new TextDecoder().decode(dossier)).images?.length ?? 0;
if (shots !== 4) throw new Error(`expected 4 screenshots in the dossier, got ${shots}`);
console.log(`Pulau Bertahan v1: wrote ${out}/dossier.json (${dossier.length} bytes, ${shots} screenshots)`);
