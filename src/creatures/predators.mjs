// The predators. Lions and lionesses, leopards and hyenas hunt you, the people of the
// villages - and the herds: cattle and goats, zebras and wildebeest. The cheetah only hunts
// the herds (and fights back if you hurt it). The Nile crocodile waits in the rivers.
// The cats and the hyena are built with felid() (src/lib/bodies.mjs, after
// minecraft-safari-animals).
import { bite, quadruped } from '../lib/anim.mjs';
import { felid } from '../lib/bodies.mjs';
import { all, bone, face, legs4, LEGS, notFace } from '../lib/parts.mjs';
import { fur, gradient, mottle, region, rosettePixels, spots, underside } from '../lib/texture.mjs';

/** What the cats and the hyenas hunt (by being id: their family). */
export const PREY = ['ankole_cow', 'goat', 'zebra', 'wildebeest'];

const catSounds = { ambient: 'mob.polarbear.warning', hurt: 'mob.polarbear.hurt', death: 'mob.polarbear.death', step: 'mob.wolf.step', pitch: [0.6, 0.7], interval: 25 };
const catAnims = (model, o = {}) => quadruped(model, { tail: ['tail', 'tail2'], swing: 28, walkLength: 1.0, runLength: 0.45, ...(model.bones.some((b) => b.name === 'jaw') ? { attack: bite() } : {}), ...o });

// ---------------------------------------------------------------- Lion and lioness

const TAWNY = '#c49452';
const lionFur = {
  base: TAWNY,
  layers: [
    underside('#e8cf9e', { y: 12, soft: 2, where: bone('body') }),
    gradient('#e2c08a', { axis: 1, from: 8, to: 2, where: bone(...LEGS) }),
    mottle(0.06),
    fur(0.05),
  ],
};
const lionMaterials = {
  fur: lionFur,
  muzzle: { base: '#dcc08e', layers: [region('#efe0c0', face('bottom', 'left', 'right')), fur(0.05)] },
  ear: { base: '#c99a55', layers: [region('#3a2516', face('back'))] },
  tail: { base: '#c99a55', layers: [fur(0.05)] },
  tuft: { base: '#3e2614', layers: [fur(0.1)] },
  mane: { base: '#5a3418', layers: [gradient('#2a170b', { axis: 1, from: 22, to: 8 }), mottle(0.18, { scale: 2.5 }), fur(0.14)] },
  jaw: { base: TAWNY, layers: [region('#a8443c', face('top'))] },
  fang: '#f4efe2',
  paw: '#b88a4a',
};

const lionModel = felid({
  bodyW: 10, bodyH: 9, bodyL: 20, legH: 11, legW: 4, headW: 8, headH: 7, headD: 6, muzzleW: 4, muzzleH: 4, muzzleD: 3,
  tailL: 13, tuft: true, mane: 'full', hump: 1, jaw: true, jawOpen: 10, eyeColor: '#e0a020',
});
export const lion = {
  id: 'lion',
  sleeps: 'day', // hunts by night, lies up by day
  name: 'Lion',
  kind: 'hostile',
  size: [1.2, 1.4],
  scale: 1.25,
  health: 34,
  speed: 0.3,
  attack: 7,
  knockbackResistance: 0.3,
  followRange: 24,
  xp: 12,
  weapon: { type: 'melee' },
  prey: PREY,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'any', weight: 2, group: [1, 1] }],
  loot: [{ item: 'leather', min: 1, max: 2 }, { item: 'africa:lion_claw', min: 1, max: 1, chance: 0.5 }],
  sounds: { ...catSounds },
  egg: ['#c99a55', '#5a3418'],
  model: lionModel,
  materials: {
    ...lionMaterials,
    // An old scar across the face.
    fur: { ...lionFur, layers: [region('#8a5a35', all(bone('head'), face('front'), ({ i, j }) => i === j + 1 && i >= 5 && i <= 7)), ...lionFur.layers] },
  },
  anims: catAnims(lionModel),
};

const lionessModel = felid({
  bodyW: 8, bodyH: 8, bodyL: 20, legH: 11, legW: 3, headW: 7, headH: 6, headD: 6, muzzleW: 4, muzzleH: 3, muzzleD: 3,
  tailL: 13, tuft: true, jaw: true, jawOpen: 10, eyeColor: '#e0a020',
});
export const lioness = {
  id: 'lioness',
  sleeps: 'day', // hunts by night, lies up by day
  name: 'Lioness',
  kind: 'hostile',
  size: [1.1, 1.2],
  scale: 1.25,
  health: 28,
  speed: 0.32,
  attack: 6,
  knockbackResistance: 0.2,
  followRange: 24,
  xp: 10,
  weapon: { type: 'melee' },
  prey: PREY,
  traits: {},
  // The pride: lionesses hunt together.
  spawn: [{ biomes: ['savanna'], placement: 'any', weight: 3, group: [2, 3] }],
  loot: [{ item: 'leather', min: 1, max: 2 }, { item: 'africa:lion_claw', min: 1, max: 1, chance: 0.35 }],
  sounds: { ...catSounds, pitch: [0.75, 0.85] },
  egg: ['#c99a55', '#e8cf9e'],
  model: lionessModel,
  materials: lionMaterials,
  anims: catAnims(lionessModel, { swing: 30, runLength: 0.4 }),
};

// ---------------------------------------------------------------- Leopard

const leopardModel = felid({ bodyW: 6, bodyH: 7, bodyL: 16, legH: 9, legW: 2, headW: 6, headH: 5, headD: 5, tailL: 14, jaw: true, jawOpen: 8, eyeColor: '#a7c45a' });
export const leopard = {
  id: 'leopard',
  sleeps: 'day', // hunts by night, lies up by day
  name: 'Leopard',
  kind: 'hostile',
  size: [0.9, 0.9],
  scale: 1.15,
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
  sounds: { ...catSounds, ambient: 'mob.cat.hiss', pitch: [0.7, 0.8], interval: 20 },
  egg: ['#d9a95a', '#2a1c12'],
  model: leopardModel,
  materials: {
    fur: {
      base: '#d9a95a',
      layers: [
        underside('#f2e6cc', { y: 10, soft: 2, where: bone('body') }),
        rosettePixels('#2a1c12', { centre: '#bf8a42', cell: 4, gaps: 0.3, where: all(bone('body', 'tail'), notFace('bottom')) }),
        spots('#2a1c12', { size: 2, radius: 0.32, where: bone('head', ...LEGS) }),
        mottle(0.05),
        fur(0.05),
      ],
    },
    muzzle: { base: '#f2e6cc', layers: [fur(0.04)] },
    ear: { base: '#a87a3e', layers: [region('#1a120c', face('back'))] },
    tail: { base: '#d9a95a', layers: [spots('#2a1c12', { size: 2, radius: 0.35 }), region('#f2e6cc', ({ p }) => p[1] < 2)] },
    jaw: { base: '#f2e6cc', layers: [region('#a8443c', face('top'))] },
    fang: '#f4efe2',
    paw: '#e6cfa3',
  },
  anims: catAnims(leopardModel, { swing: 30, walkLength: 0.9, runLength: 0.4 }),
};

// ---------------------------------------------------------------- Cheetah

const cheetahModel = felid({ bodyW: 6, bodyH: 6, bodyL: 16, legH: 13, legW: 2, headW: 6, headH: 5, headD: 4, muzzleW: 4, tailL: 14, eyeColor: '#c8902a' });
export const cheetah = {
  id: 'cheetah',
  name: 'Cheetah',
  kind: 'neutral',
  size: [0.8, 1.1],
  scale: 1.1,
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
  egg: ['#dcae62', '#1f1612'],
  model: cheetahModel,
  materials: {
    fur: {
      base: '#dcae62',
      layers: [
        underside('#f4ead6', { y: 14, soft: 2, where: bone('body') }),
        spots('#1f1612', { size: 2, radius: 0.34, where: all(bone('body', 'head', ...LEGS), notFace('bottom')) }),
        // The black "tear lines" from the eyes down to the mouth.
        region('#1f1612', all(bone('head'), face('front'), ({ i, fw, j }) => j >= 1 && (i === 1 || i === fw - 2))),
        mottle(0.05),
        fur(0.05),
      ],
    },
    muzzle: { base: '#f4ead6', layers: [region('#1f1612', ({ face: f, i, fw }) => f === 'front' && (i === 0 || i === fw - 1)), fur(0.04)] },
    ear: { base: '#b38a4c', layers: [region('#1f1612', face('back'))] },
    // Spotted, ringed towards the end, the tip itself white.
    tail: { base: '#dcae62', layers: [spots('#1f1612', { size: 2, radius: 0.35 }), region('#1f1612', ({ p }) => Math.floor(p[1]) % 3 === 0 && p[1] < 6), region('#f4ead6', ({ p }) => p[1] < 2)] },
    paw: '#e8d4ad',
  },
  anims: catAnims(cheetahModel, { swing: 34, walkLength: 0.9, runLength: 0.3 }),
};

// ---------------------------------------------------------------- Spotted hyena

const hyenaModel = felid({
  bodyW: 6, bodyH: 7, bodyL: 14, legH: 10, legW: 2, headW: 6, headH: 5, headD: 5, muzzleW: 4, muzzleD: 3,
  tailL: 7, tuft: true, earH: 3, slope: 2, hump: 1, jaw: true, jawOpen: 12, eyeColor: '#6b4a1e',
});
// A short bristly mane along the back of the neck and the shoulders.
hyenaModel.bones.find((b) => b.name === 'body').cubes.push({ origin: [-1, 17, -7], size: [2, 1, 6], mat: 'mane' });
export const hyena = {
  id: 'hyena',
  sleeps: 'day', // hunts by night, lies up by day
  name: 'Spotted Hyena',
  kind: 'hostile',
  size: [0.9, 1.1],
  scale: 1.15,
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
  egg: ['#a8936b', '#3a2c20'],
  model: hyenaModel,
  materials: {
    fur: {
      base: '#a8936b',
      layers: [
        underside('#c9b892', { y: 11, soft: 2, where: bone('body') }),
        spots('#3a2c20', { size: 2, radius: 0.33, where: all(bone('body', ...LEGS), notFace('bottom')) }),
        mottle(0.08),
        fur(0.07),
      ],
    },
    muzzle: { base: '#3a2c20', layers: [fur(0.05)] },
    mane: { base: '#3a2c20', layers: [fur(0.15)] },
    ear: { base: '#5a4630', layers: [region('#2a2018', face('back'))] },
    tail: '#a8936b',
    tuft: { base: '#2a2018', layers: [fur(0.1)] },
    jaw: { base: '#3a2c20', layers: [region('#a8443c', face('top'))] },
    fang: '#efe8d0',
    paw: '#3a2c20',
  },
  anims: catAnims(hyenaModel, { swing: 30, walkLength: 0.85, runLength: 0.4 }),
};

// ---------------------------------------------------------------- Nile crocodile

/** Teeth along both sides of a snout `d` long. */
const teeth = (d) => [
  ...Array.from({ length: Math.floor(d / 2) }, (_, k) => ({ face: 'left', x: 2 * k, y: 1, color: '#efe8d0' })),
  ...Array.from({ length: Math.floor(d / 2) }, (_, k) => ({ face: 'right', x: d - 1 - 2 * k, y: 1, color: '#efe8d0' })),
];

const crocModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 4, 0], cubes: [{ origin: [-4, 2, -10], size: [8, 5, 20], mat: 'scales' }] },
    {
      name: 'head', parent: 'body', pivot: [0, 4, -10],
      cubes: [
        { origin: [-3, 2, -16], size: [6, 4, 6], mat: 'scales' },
        { origin: [-2, 3, -25], size: [4, 2, 9], mat: 'snout', marks: teeth(9) },
        // Eyes standing up out of the water.
        { origin: [1, 6, -14], size: [2, 2, 2], mat: 'scales', marks: [{ face: 'left', x: 0, y: 0, w: 2, h: 2, color: '#d9c13a' }, { face: 'left', x: 0, y: 0, h: 2, color: '#111111' }, { face: 'front', x: 1, y: 0, color: '#d9c13a' }] },
        { origin: [-3, 6, -14], size: [2, 2, 2], mat: 'scales', marks: [{ face: 'right', x: 0, y: 0, w: 2, h: 2, color: '#d9c13a' }, { face: 'right', x: 1, y: 0, h: 2, color: '#111111' }, { face: 'front', x: 0, y: 0, color: '#d9c13a' }] },
        { origin: [-1, 5, -25], size: [2, 1, 1], mat: 'snout' },
      ],
    },
    { name: 'jaw', parent: 'head', pivot: [0, 3, -16], cubes: [{ origin: [-2, 2, -25], size: [4, 1, 9], mat: 'jaw' }] },
    { name: 'tail', parent: 'body', pivot: [0, 4, 10], cubes: [{ origin: [-3, 2, 10], size: [6, 4, 8], mat: 'scales' }] },
    { name: 'tail2', parent: 'tail', pivot: [0, 4, 18], cubes: [{ origin: [-2, 2, 18], size: [4, 3, 8], mat: 'scales' }] },
    { name: 'tail3', parent: 'tail2', pivot: [0, 3, 26], cubes: [{ origin: [-1, 2, 26], size: [2, 2, 7], mat: 'scales' }] },
    ...legs4({ x: 6, front: -8, back: 5, w: 2, d: 3, h: 4, foot: 0, mat: 'scales' }),
  ],
};
export const crocodile = {
  id: 'crocodile',
  name: 'Nile Crocodile',
  kind: 'hostile',
  size: [1.3, 0.6],
  scale: 1.4,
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
  egg: ['#4f5b32', '#c2b98a'],
  model: crocModel,
  materials: {
    scales: {
      base: '#4f5b32',
      layers: [
        // Bumpy armour ridges along the back.
        region('#3a4424', all(face('top'), ({ p }) => (Math.floor(p[0]) % 2 === 0) !== (Math.floor(p[2]) % 2 === 0))),
        region('#2f3820', all(bone('body', 'tail', 'tail2'), face('top'), ({ p }) => Math.abs(p[0]) < 1 && Math.floor(p[2]) % 2 === 0)),
        underside('#c2b98a', { y: 2.5, soft: 0.5 }),
        mottle(0.12, { scale: 3 }),
        fur(0.06),
      ],
    },
    snout: { base: '#4a5530', layers: [region('#c2b98a', face('bottom')), mottle(0.1), fur(0.05)] },
    jaw: { base: '#c2b98a', layers: [region('#d98a8a', face('top')), region('#4a5530', face('left', 'right', 'front'))] },
  },
  anims: quadruped(crocModel, { rest: false, tail: ['tail', 'tail2', 'tail3'], ears: [], swing: 30, walkLength: 1.2, runLength: 0.6, attack: bite() }),
};

export const PREDATORS = [lion, lioness, leopard, cheetah, hyena, crocodile];
