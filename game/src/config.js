// Pulau Bertahan — config: semua angka tuning game di satu tempat.
// Game survival original: terdampar di pulau tropis, kumpulkan resource,
// crafting, dan bertahan dari ancaman lewat siklus siang-malam.
export const CFG = {
  world: { w: 2400, h: 1600 },
  view: { w: 1280, h: 800 },
  dayLength: 240, // detik per satu hari penuh
  player: {
    speed: 175, hpMax: 100, hungerMax: 100,
    hungerDrain: 0.42, // per detik (100 habis ~1 hari)
    runDrain: 0.35, // tambahan saat lari/serang
    gatherRange: 74, attackRangeFist: 48, attackRangeSpear: 66,
    fistDmg: 8, spearDmg: 25, attackCd: 0.42,
  },
  // Node resource: tiap aksi gather memberi hasil dan mengurangi isi node.
  nodes: {
    tree: { hp: 3, yield: { wood: 1, fiber: 1 } }, // tiap tebas = 1 kayu + 1 serat
    rock: { hp: 2, yield: { stone: 1 } },
    bush: { hp: 3, yield: { berry: 1 } },
    fiber: { hp: 2, yield: { fiber: 1 } },
  },
  craft: {
    torch: { cost: { wood: 1, fiber: 1 }, label: 'Obor', key: '1' },
    spear: { cost: { wood: 2, stone: 1 }, label: 'Tombak', key: '2' },
    campfire: { cost: { wood: 3, stone: 2 }, label: 'Api Unggun', key: '3' },
    wall: { cost: { wood: 2 }, label: 'Dinding Kayu', key: '4' },
  },
  campfire: { lightR: 230, heal: 2.2, wolfKeepOut: 205 },
  torch: { lightR: 150 },
  enemies: {
    boar: { hp: 40, dmg: 10, speed: 72, chargeSpeed: 165, range: 46, drop: { meat: 1 } },
    wolf: { hp: 30, dmg: 15, speed: 132, range: 44, drop: { meat: 1 } },
  },
  food: { berry: { hunger: 25, hp: 5 }, meat: { hunger: 40, hp: 12 } },
  // Warna dunia (satu palet hangat, dipakai HUD juga agar senada).
  colors: {
    sand: '#e8c87a', sandDark: '#d9b45e', grass: '#5da24a', grassDark: '#4a8a3c',
    jungle: '#2f6b2a', water: '#2e7fa8', waterDeep: '#1f5f84', rock: '#8a8d90',
    wood: '#8a5a2b', leaf: '#3f7d33', leafLight: '#6fae4e',
    fire: '#ff9a2a', fireCore: '#ffd94a', night: '#0a1230',
  },
};
export const RES_NAMES = { wood: 'Kayu', stone: 'Batu', fiber: 'Serat', berry: 'Berry', meat: 'Daging' };
export const RES_ICON = { wood: '🪵', stone: '🪨', fiber: '🌿', berry: '🫐', meat: '🍖' };
