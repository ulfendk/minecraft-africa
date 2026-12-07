// The predators. Lions, leopards and hyenas hunt you, the people of the villages - and
// the herds: cattle and goats, zebras and wildebeest. The cheetah only hunts the herds
// (and fights back if you hurt it). The Nile crocodile waits in the rivers.
import { quadAnims } from '../lib/anim.mjs';
import { eyes, frontEyes, legs4 } from '../lib/parts.mjs';
import { fur, hex, mottle, region, rosettePixels, shade, spots, underside } from '../lib/texture.mjs';

/** What the cats and the hyenas hunt (by being id: their family). */
export const PREY = ['ankole_cow', 'goat', 'zebra', 'wildebeest'];

/** A cat: long body, four legs with paws, a round head and a long tail. `s` scales it. */
function catModel({ len = 22, w = 10, h = 9, legH = 11, legW = 3, head = 8, ears = true, mane = false, tuftTail = false }) {
  const z0 = -len / 2, y0 = legH;
  const mw = Math.round(head / 2);
  const bones = [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, y0 + h / 2, 0], cubes: [{ origin: [-w / 2, y0, z0], size: [w, h, len], mat: 'coat' }] },
    {
      name: 'head', parent: 'body', pivot: [0, y0 + h - 1, z0],
      cubes: [
        { origin: [-head / 2, y0 + 1, z0 - head + 2], size: [head, head, head - 1], mat: 'coat', marks: frontEyes(head, { gap: 2, down: 2, color: '#d8b020', pupil: '#141008' }) },
        { origin: [-mw / 2, y0 + 1, z0 - head], size: [mw, mw - 1, 2], mat: 'muzzle', marks: [{ face: 'front', x: Math.floor(mw / 2) - 1, y: 0, w: 2, color: '#2a1a14' }] },
        ...(ears ? [
          { origin: [-head / 2, y0 + head + 1, z0 - 2], size: [2, 2, 1], mat: 'coat' },
          { origin: [head / 2 - 2, y0 + head + 1, z0 - 2], size: [2, 2, 1], mat: 'coat' },
        ] : []),
        ...(mane ? [
          // The lion's mane: a ruff round the head and down the neck.
          { origin: [-head / 2 - 2, y0 - 1, z0 - 3], size: [head + 4, head + 4, 5], mat: 'mane' },
          { origin: [-head / 2 - 1, y0 + head + 2, z0 - 3], size: [head + 2, 2, 6], mat: 'mane' },
        ] : []),
      ],
    },
    {
      name: 'tail', parent: 'body', pivot: [0, y0 + h - 2, -z0], rotation: [-50, 0, 0],
      cubes: [
        { origin: [-0.5, y0 + h - 2, -z0], size: [1, 1, 14], mat: 'coat' },
        ...(tuftTail ? [{ origin: [-1, y0 + h - 2.5, -z0 + 13], size: [2, 2, 3], mat: 'mane' }] : []),
      ],
    },
    ...legs4({ x: w / 2, front: z0 + 1, back: -z0 - legW - 1, w: legW, d: legW + 1, h: legH + 1, foot: 1, mat: 'coat', footMat: 'paw' }),
  ];
  return { bones };
}

const catSounds = { ambient: 'mob.ravager.roar', hurt: 'mob.cat.hit', death: 'mob.ocelot.death', step: 'mob.wolf.step', pitch: [0.6, 0.7], interval: 22 };

// ---------------------------------------------------------------- Lion

const lionModel = catModel({ len: 24, w: 10, h: 10, legH: 12, legW: 4, head: 9, mane: true, tuftTail: true });
const TAWNY = '#c89a58';
export const lion = {
  id: 'lion',
  name: 'Lion',
  kind: 'hostile',
  size: [1.1, 1.4],
  health: 32,
  speed: 0.3,
  attack: 7,
  knockbackResistance: 0.3,
  followRange: 24,
  xp: 12,
  weapon: { type: 'melee' },
  prey: PREY,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'any', weight: 3, group: [1, 3] }],
  loot: [{ item: 'leather', min: 1, max: 2 }, { item: 'africa:lion_claw', min: 1, max: 1, chance: 0.5 }],
  sounds: { ...catSounds },
  egg: [TAWNY, '#5a3418'],
  model: lionModel,
  materials: {
    coat: { base: TAWNY, layers: [fur(0.08), mottle(0.08), underside('#e8d0a0', { y: 13, where: ({ cube }) => cube.bone === 'body' })] },
    mane: { base: '#7a4a20', layers: [fur(0.25), mottle(0.15), region('#4a2a10', ({ p }) => Math.floor(p[0] * 2 + p[1]) % 5 === 0)] },
    muzzle: { base: '#e8d4b0', layers: [mottle(0.05)] },
    paw: { base: '#b88a48', layers: [fur(0.1)] },
  },
  anims: quadAnims(lionModel, { swing: 26, walkLength: 1.2, runLength: 0.5 }),
};

// ---------------------------------------------------------------- Leopard

const leopardModel = catModel({ len: 20, w: 8, h: 8, legH: 9, legW: 3, head: 7 });
export const leopard = {
  id: 'leopard',
  name: 'Leopard',
  kind: 'hostile',
  size: [0.9, 1.0],
  health: 24,
  speed: 0.32,
  attack: 6,
  followRange: 20,
  xp: 10,
  weapon: { type: 'melee' },
  prey: PREY,
  traits: { noFall: true },
  spawn: [{ biomes: ['savanna', 'jungle'], placement: 'night', weight: 3, group: [1, 1] }],
  loot: [{ item: 'leather', min: 1, max: 2 }, { item: 'africa:lion_claw', min: 1, max: 1, chance: 0.25 }],
  sounds: { ...catSounds, ambient: 'mob.cat.hiss', pitch: [0.7, 0.8] },
  egg: ['#d8a848', '#2a1a10'],
  model: leopardModel,
  materials: {
    coat: { base: '#d8a848', layers: [fur(0.08), rosettePixels('#2a1a10', { centre: '#a87028', cell: 4 }), underside('#f0e4c8', { y: 10, where: ({ cube }) => cube.bone === 'body' })] },
    muzzle: { base: '#f0e4c8', layers: [mottle(0.05)] },
    paw: { base: '#c89838', layers: [spots('#2a1a10', { size: 2, radius: 0.2 })] },
  },
  anims: quadAnims(leopardModel, { swing: 28, walkLength: 1.0, runLength: 0.45 }),
};

// ---------------------------------------------------------------- Cheetah

const cheetahModel = catModel({ len: 20, w: 7, h: 7, legH: 12, legW: 2, head: 6 });
export const cheetah = {
  id: 'cheetah',
  name: 'Cheetah',
  kind: 'neutral',
  size: [0.9, 1.1],
  health: 20,
  speed: 0.4,
  attack: 5,
  followRange: 24,
  xp: 8,
  weapon: { type: 'melee' },
  prey: ['goat', 'zebra', 'wildebeest'],
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 3, group: [1, 2] }],
  loot: [{ item: 'leather', min: 1, max: 2 }],
  sounds: { ambient: 'mob.cat.meow', hurt: 'mob.cat.hit', death: 'mob.ocelot.death', step: 'mob.wolf.step', pitch: [1.0, 1.2], interval: 18 },
  egg: ['#e0b860', '#141008'],
  model: cheetahModel,
  materials: {
    coat: { base: '#e0b860', layers: [fur(0.06), spots('#141008', { size: 2.2, radius: 0.22 }), underside('#f4ead4', { y: 13, where: ({ cube }) => cube.bone === 'body' })] },
    // The black tear lines down from the eyes.
    muzzle: { base: '#f4ead4', layers: [region('#141008', ({ face, i }) => face === 'front' && (i === 0 || i === 2))] },
    paw: { base: '#d8b058', layers: [spots('#141008', { size: 2, radius: 0.2 })] },
  },
  anims: quadAnims(cheetahModel, { swing: 34, walkLength: 0.9, runLength: 0.35 }),
};

// ---------------------------------------------------------------- Spotted hyena

const hyenaModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    // The back slopes down from high shoulders to low hips.
    { name: 'body', parent: 'root', pivot: [0, 14, 0], rotation: [-10, 0, 0], cubes: [
      { origin: [-4, 10, -9], size: [8, 9, 18], mat: 'coat' },
      { origin: [-0.5, 19, -9], size: [1, 2, 10], mat: 'mane' },
    ] },
    {
      name: 'head', parent: 'body', pivot: [0, 17, -9],
      cubes: [
        { origin: [-3.5, 13, -15], size: [7, 7, 6], mat: 'coat', marks: eyes(6, { back: 3, down: 2, color: '#2a1408' }) },
        { origin: [-2, 13, -18], size: [4, 4, 3], mat: 'muzzle', marks: [{ face: 'front', x: 1, y: 0, w: 2, color: '#141010' }] },
        // Round ears.
        { origin: [-3.5, 20, -11], size: [2, 3, 1], mat: 'coat' },
        { origin: [1.5, 20, -11], size: [2, 3, 1], mat: 'coat' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 17, 9], rotation: [30, 0, 0], cubes: [{ origin: [-0.5, 10, 8.5], size: [1, 7, 1], mat: 'mane' }] },
    ...legs4({ x: 4, front: -8, back: 5, w: 2, d: 3, h: 11, frontH: 13, foot: 1, mat: 'coat', footMat: 'paw' }),
  ],
};
export const hyena = {
  id: 'hyena',
  name: 'Spotted Hyena',
  kind: 'hostile',
  size: [0.9, 1.2],
  health: 22,
  speed: 0.32,
  attack: 5,
  followRange: 20,
  xp: 8,
  weapon: { type: 'melee' },
  prey: PREY,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'night', weight: 5, group: [2, 4] }],
  loot: [{ item: 'leather', min: 0, max: 1 }, { item: 'bone', min: 0, max: 2 }],
  sounds: { ambient: 'mob.fox.screech', hurt: 'mob.fox.hurt', death: 'mob.fox.death', step: 'mob.wolf.step', pitch: [0.7, 0.8], interval: 12 },
  egg: ['#b8a078', '#3a2a1a'],
  model: hyenaModel,
  materials: {
    coat: { base: '#b8a078', layers: [fur(0.1), spots('#4a3420', { size: 2.6, radius: 0.3 }), mottle(0.08)] },
    mane: { base: '#3a2a1a', layers: [fur(0.2)] },
    muzzle: { base: '#3a2a1a', layers: [mottle(0.1)] },
    paw: '#3a2a1a',
  },
  anims: quadAnims(hyenaModel, { swing: 26, walkLength: 1.0, runLength: 0.5 }),
};

// ---------------------------------------------------------------- Nile crocodile

const crocModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 6, 0], cubes: [
      { origin: [-5, 3, -10], size: [10, 6, 22], mat: 'scale' },
      { origin: [-3, 9, -8], size: [6, 1, 18], mat: 'ridge' },
    ] },
    { name: 'head', parent: 'body', pivot: [0, 6, -10], cubes: [
      { origin: [-4, 3, -16], size: [8, 5, 6], mat: 'scale', marks: [{ face: 'left', x: 1, y: 0, color: '#e8d040' }, { face: 'right', x: 4, y: 0, color: '#e8d040' }] },
      { origin: [-3.5, 8, -14], size: [2, 1, 2], mat: 'scale' },
      { origin: [1.5, 8, -14], size: [2, 1, 2], mat: 'scale' },
      { origin: [-3, 5, -28], size: [6, 3, 12], mat: 'scale' },
      { origin: [-3, 3, -27], size: [6, 2, 11], mat: 'jaw' },
      { origin: [-1.5, 7.5, -28], size: [3, 1, 1], mat: 'nose' },
    ] },
    { name: 'tail', parent: 'body', pivot: [0, 6, 12], cubes: [{ origin: [-3.5, 3, 12], size: [7, 5, 12], mat: 'scale' }, { origin: [-0.5, 8, 12], size: [1, 2, 12], mat: 'ridge' }] },
    { name: 'tail2', parent: 'tail', pivot: [0, 5, 24], cubes: [{ origin: [-2, 3, 24], size: [4, 3, 13], mat: 'scale' }, { origin: [-0.5, 6, 24], size: [1, 1, 12], mat: 'ridge' }] },
    ...legs4({ x: 8, front: -8, back: 8, w: 3, d: 4, h: 5, foot: 1, mat: 'scale', footMat: 'claw' }),
  ],
};
const CROC = '#4a5a2e';
export const crocodile = {
  id: 'crocodile',
  name: 'Nile Crocodile',
  kind: 'hostile',
  size: [1.4, 0.7],
  health: 34,
  speed: 0.24,
  attack: 7,
  knockbackResistance: 0.4,
  followRange: 14,
  xp: 10,
  weapon: { type: 'melee' },
  prey: ['zebra', 'wildebeest', 'goat'],
  traits: { amphibious: true },
  spawn: [{ biomes: ['river', 'swamp'], placement: 'any', weight: 3, group: [1, 2] }],
  loot: [{ item: 'leather', min: 1, max: 3 }, { item: 'bone', min: 0, max: 2 }],
  sounds: { ambient: 'mob.hoglin.ambient', hurt: 'mob.hoglin.hurt', death: 'mob.hoglin.death', step: 'mob.hoglin.step', pitch: [0.5, 0.6], interval: 16 },
  egg: [CROC, '#c8b870'],
  model: crocModel,
  materials: {
    scale: { base: CROC, layers: [mottle(0.12), region(shade(hex(CROC), 0.7), ({ i, j }) => (i + 2 * j) % 5 === 0), underside('#b8a870', { y: 4 })] },
    ridge: { base: '#2e3a1c', layers: [region('#4a5a2e', ({ p }) => Math.round(p[2]) % 2 === 0)] },
    jaw: { base: '#b8a870', layers: [region('#f0ece0', ({ face, p }) => face !== 'bottom' && p[1] > 4.5 && Math.round(p[2]) % 2 === 0)] },
    nose: '#1a2010',
    claw: '#2a2a1a',
  },
  anims: quadAnims(crocModel, { swing: 30, walkLength: 1.0, runLength: 0.6 }),
};

export const PREDATORS = [lion, leopard, cheetah, hyena, crocodile];
