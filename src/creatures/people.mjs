// The people of the savanna: the Maasai warriors (morans) who guard the village and its
// cattle - hire one with beads - the village Elder who trades for beads and rallies
// his warriors when hurt, and the Poachers who come for the elephants and the rhinos.
// Built with humanoid() (src/lib/giant.mjs), facing -z.
import { beingAnims } from '../lib/anim.mjs';
import { addCubes, carryShield, hold, humanoid } from '../lib/giant.mjs';
import { bone } from '../lib/parts.mjs';
import { hex, mottle, region } from '../lib/texture.mjs';
import { safariHat } from '../helmets.mjs';
import { shieldMaterials } from '../shields.mjs';

export const SKIN = ['#5a3a26', '#4a2e1e', '#6a4430', '#7a5038'];
const OCHRE_HAIR = '#8a3a1e';
const IRON = { base: '#b8b8b0', layers: [mottle(0.1)] };
const HAFT = { base: '#6a4426', layers: [mottle(0.1)] };

const LEGS = bone('leg_l', 'leg_r', 'shin_l', 'shin_r');
const ARMS = bone('arm_l', 'arm_r', 'forearm_l', 'forearm_r');

/** The checked shuka cloth: darker bands crossing the base colour (optionally only `where`). */
export const shuka = (check = '#5a1010', thin = '#1a2a6a', where = null) => (c, ctx) => {
  if (where && !where(ctx)) return c;
  const { p } = ctx;
  const u = Math.floor(p[0] + p[2] + 64), v = Math.floor(p[1] + 64);
  if (u % 6 === 0 || v % 6 === 0) return hex(check);
  if (u % 6 === 3 && v % 3 === 0) return hex(thin);
  return c;
};

/** Bead bands: rows of red, white, blue, yellow, green and orange. */
export const BEADS = { base: '#f4f0e4', layers: [region('#c8261c', ({ p }) => Math.floor(p[1] * 2) % 5 === 0), region('#2a5ab8', ({ p }) => Math.floor(p[1] * 2) % 5 === 1), region('#e8c020', ({ p }) => Math.floor(p[1] * 2) % 5 === 2), region('#2a8a3a', ({ p }) => Math.floor(p[1] * 2) % 5 === 3), region('#f08a20', ({ p, i }) => Math.floor(p[1] * 2) % 5 === 4 && i % 2 === 0)] };

/** A face on an 8-wide head: dark eyes with whites, a mouth. */
const face = ({ eye = '#1a0e08', mouth = '#3a1a10', skin = SKIN[0] } = {}) => [
  { face: 'front', x: 1, y: 3, w: 2, h: 1, color: '#f0ece0' },
  { face: 'front', x: 2, y: 3, color: eye },
  { face: 'front', x: 5, y: 3, w: 2, h: 1, color: '#f0ece0' },
  { face: 'front', x: 5, y: 3, color: eye },
  { face: 'front', x: 3, y: 6, w: 2, h: 1, color: mouth },
  { face: 'front', x: 0, y: 7, w: 8, h: 1, color: skin },
];

/** Beaded collar on the chest: a flat disc of bead rings round the neck. */
const collar = (m) => addCubes(m, 'chest', [{ origin: [-5, m.at.chestTop - 3, -2.5], size: [10, 3, 5], mat: 'beads', inflate: 0.2 }]);

const folkSounds = { ambient: 'mob.villager.idle', hurt: 'mob.villager.hit', death: 'mob.villager.death', step: 'step.grass', pitch: [0.8, 0.95], interval: 18 };

/** The shuka over one shoulder, wrapped round the body to the knees; bare arms and legs, sandals. */
const robe = (skin, cloth = '#c8261c') => ({
  body: { base: cloth, layers: [mottle(0.04), shuka()] },
  limb: {
    base: skin,
    layers: [
      mottle(0.04),
      region(cloth, ({ cube, p }) => LEGS({ cube }) && p[1] > 7),
      shuka('#5a1010', '#1a2a6a', ({ cube, p }) => LEGS({ cube }) && p[1] > 7),
      // Bead bracelets.
      region('#f4f0e4', ({ cube, p }) => ARMS({ cube }) && p[1] > 13 && p[1] < 14),
      region('#c8261c', ({ cube, p }) => ARMS({ cube }) && p[1] > 14 && p[1] < 15),
    ],
  },
  foot: '#3a2a1e',
});

// ---------------------------------------------------------------- Maasai warrior

const war = humanoid({ headMarks: face() });
{
  addCubes(war, 'head', [
    // Long ochre-red braids, gathered over the brow and hanging down the back.
    { origin: [-4.5, war.at.headTop - 2, -4.5], size: [9, 3, 9], mat: 'hair' },
    { origin: [-4.5, war.at.headTop - 9, 3.5], size: [9, 8, 1], mat: 'hair' },
    { origin: [-1, war.at.headTop - 1, -5], size: [2, 2, 1], mat: 'hair' },
    // Beaded earrings.
    { origin: [-5, war.at.headBottom + 1, -0.5], size: [1, 3, 1], mat: 'beads' },
    { origin: [4, war.at.headBottom + 1, -0.5], size: [1, 3, 1], mat: 'beads' },
  ]);
  collar(war);
  hold(war, 'spear', { length: 26 });
}
const warShield = carryShield(war, { r: 7 });

export const warrior = {
  id: 'maasai_warrior',
  name: 'Maasai Warrior',
  kind: 'companion',
  size: [0.6, 1.95],
  health: 30,
  speed: 0.3,
  attack: 6,
  followRange: 20,
  xp: 8,
  weapon: { type: 'melee' },
  shield: 'maasai',
  hunts: ['monster'],
  tame: { items: ['africa:beads'], chance: 0.34 },
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 3, group: [1, 3] }],
  loot: [
    { item: 'africa:beads', min: 0, max: 2 },
    { item: 'africa:spear', min: 1, max: 1, chance: 0.06 },
    { item: 'africa:maasai_shield', min: 1, max: 1, chance: 0.06 },
    { item: 'africa:beaded_headband', min: 1, max: 1, chance: 0.06 },
  ],
  sounds: folkSounds,
  egg: ['#c8261c', '#2a5ab8'],
  model: war,
  materials: {
    head: { base: SKIN[0], layers: [mottle(0.04)] },
    hair: { base: OCHRE_HAIR, layers: [mottle(0.1), region('#5a2410', ({ p }) => Math.round(p[0] * 2) % 3 === 0)] },
    beads: BEADS,
    ...robe(SKIN[0]),
    hand: SKIN[0],
    staff: HAFT,
    tip: IRON,
    ...shieldMaterials('maasai', warShield),
  },
  anims: beingAnims(war, { swing: 26, hold: true, slash: true, shield: true }),
};

// ---------------------------------------------------------------- Elder

const eld = humanoid({ headMarks: face({ eye: '#2a1a10', skin: SKIN[2] }), chestW: 9, pelvisW: 9 });
{
  const { headTop, headBottom, headFront } = eld.at;
  addCubes(eld, 'head', [
    // A shaved head, and a short white beard.
    { origin: [-2.5, headBottom - 1, headFront - 0.5], size: [5, 3, 1], mat: 'beard' },
    { origin: [-5, headBottom + 1, -0.5], size: [1, 4, 1], mat: 'beads' },
    { origin: [4, headBottom + 1, -0.5], size: [1, 4, 1], mat: 'beads' },
    { origin: [-4.5, headTop - 1, -4.5], size: [9, 1, 9], mat: 'head' },
  ]);
  collar(eld);
  // A blanket over the shoulders, blue checks.
  addCubes(eld, 'chest', [{ origin: [-5, eld.at.chestTop - 8, -2.5], size: [10, 8, 5], mat: 'blanket', inflate: 0.3 }]);
  hold(eld, 'staff', { length: 22 });
  // A fly whisk in his left hand.
  addCubes(eld, 'forearm_l', [{ origin: [5, -1, -1], size: [1, 6, 1], mat: 'whisk' }]);
}

export const elder = {
  id: 'maasai_elder',
  name: 'Village Elder',
  kind: 'neutral',
  size: [0.65, 1.95],
  health: 40,
  speed: 0.22,
  followRange: 16,
  xp: 10,
  power: 'rally',
  rally: { radius: 18, seconds: 20, cooldown: 30 },
  // Trades: bring him beads and he gives you something from the village.
  gift: {
    wants: 'africa:beads',
    cooldown: 60,
    gives: [
      { item: 'africa:calabash_milk', min: 1, max: 2, weight: 8 },
      { item: 'africa:ugali', min: 2, max: 4, weight: 8 },
      { item: 'africa:nyama_choma', min: 1, max: 3, weight: 6 },
      { item: 'africa:herders_staff', min: 1, max: 1, weight: 3 },
      { item: 'africa:beaded_headband', min: 1, max: 1, weight: 3 },
      { item: 'africa:maasai_shield', min: 1, max: 1, weight: 2 },
      { item: 'africa:hut_kit', min: 1, max: 1, weight: 2 },
      { item: 'africa:marula_fruit', min: 1, max: 1, weight: 2 },
      { item: 'africa:baobab_seed', min: 1, max: 1, weight: 1 },
    ],
  },
  traits: {},
  spawn: [],
  loot: [
    { item: 'africa:beads', min: 2, max: 6 },
    { item: 'africa:herders_staff', min: 1, max: 1, chance: 0.5 },
  ],
  sounds: { ...folkSounds, pitch: [0.65, 0.75], interval: 20 },
  egg: ['#2a5ab8', '#f4f0e4'],
  model: eld,
  materials: {
    head: { base: SKIN[2], layers: [mottle(0.04)] },
    beard: '#e8e4dc',
    beads: BEADS,
    blanket: { base: '#2a5ab8', layers: [shuka('#14285a', '#c8261c')] },
    ...robe(SKIN[2], '#8a1e18'),
    hand: SKIN[2],
    staff: { base: '#3a2414', layers: [mottle(0.1)] },
    tip: { base: '#3a2414', layers: [mottle(0.1)] },
    whisk: '#f0ece0',
  },
  anims: beingAnims(eld, { swing: 18, hold: true, cast: true }),
};

// ---------------------------------------------------------------- Poacher

const poa = humanoid({ headMarks: face({ eye: '#2a2018', skin: '#c89a72', mouth: '#6a3a2a' }) });
{
  addCubes(poa, 'head', safariHat(poa.at.headTop, { mat: 'hat', band: 'band' }));
  addCubes(poa, 'head', [{ origin: [-4, poa.at.headBottom, poa.at.headFront - 0.5], size: [8, 2, 1], mat: 'stubble' }]);
  hold(poa, 'sword', { length: 9 });
  // A bandolier and a sack on his back.
  addCubes(poa, 'chest', [
    { origin: [-4, poa.at.chestTop - 9, -2], size: [8, 1, 4], mat: 'strap', inflate: 0.2 },
    { origin: [-3, poa.at.chestTop - 8, 2], size: [6, 6, 3], mat: 'sack' },
  ]);
}

export const poacher = {
  id: 'poacher',
  name: 'Poacher',
  kind: 'hostile',
  size: [0.6, 1.95],
  health: 26,
  speed: 0.3,
  attack: 6,
  followRange: 24,
  xp: 10,
  weapon: { type: 'melee' },
  // They come for the big game, as well as for you.
  prey: ['elephant', 'rhino'],
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'night', weight: 3, group: [2, 3] }],
  loot: [
    { item: 'africa:beads', min: 0, max: 3 },
    { item: 'africa:simi', min: 1, max: 1, chance: 0.08 },
    { item: 'africa:safari_hat', min: 1, max: 1, chance: 0.08 },
    { item: 'iron_nugget', min: 1, max: 4, chance: 0.4 },
  ],
  sounds: { ...folkSounds, ambient: 'mob.pillager.idle', hurt: 'mob.pillager.hurt', death: 'mob.pillager.death' },
  egg: ['#6a6a3a', '#2a2018'],
  model: poa,
  materials: {
    head: { base: '#c89a72', layers: [mottle(0.05)] },
    stubble: { base: '#4a3a2a', layers: [mottle(0.2)] },
    hat: { base: '#6a6a3a', layers: [mottle(0.1)] },
    band: '#2a2018',
    body: { base: '#6a6a3a', layers: [mottle(0.1), region('#4a4a28', ({ p }) => Math.round(p[1]) % 5 === 0)] },
    limb: { base: '#c89a72', layers: [mottle(0.05), region('#4a4a28', LEGS), region('#6a6a3a', ({ cube, p }) => ARMS({ cube }) && p[1] > 14)] },
    foot: '#2a2018',
    hand: '#c89a72',
    strap: { base: '#4a3020', layers: [region('#b8a050', ({ i }) => i % 3 === 0)] },
    sack: { base: '#8a7050', layers: [mottle(0.15)] },
    hilt: { base: '#2a2018', layers: [mottle(0.1)] },
    blade: IRON,
  },
  anims: beingAnims(poa, { swing: 28, hold: true, slash: true }),
};

export const PEOPLE = [warrior, elder, poacher];
