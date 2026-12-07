// The big game of the savanna: the elephant, the Cape buffalo, the rhino and the hippo
// leave you alone - unless you hurt them, and then they charge. The giraffe, the zebra
// and the wildebeest run. Bodies after minecraft-safari-animals (src/lib/bodies.mjs),
// drawn `scale` times their model's size.
import { gape, quadruped, trunkSway } from '../lib/anim.mjs';
import { hornArc, pillarBody } from '../lib/bodies.mjs';
import { all, bone, eyes, face, legs4, LEGS, nostrils, notFace } from '../lib/parts.mjs';
import { fur, gradient, hex, mottle, noise3, patches, region, stripes, underside } from '../lib/texture.mjs';

/** Broken horizontal creases, like elephant and rhino skin. */
const wrinkles = (color, every) => (c, { p, face: f }) =>
  f !== 'top' && f !== 'bottom' && Math.floor(p[1] + noise3(p[0] / 3, 0, p[2] / 3, 5) * 1.5) % every === 0 && noise3(p[0], p[1], p[2], 9) > 0.35 ? hex(color) : c;

// ---------------------------------------------------------------- African elephant

const ET = 35; // top of the back
const elephantModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, 26, 0],
      cubes: [
        { origin: [-9, 18, -13], size: [18, 17, 26], mat: 'hide' },
        // A sagging belly and high shoulders.
        { origin: [-8, 16, -9], size: [16, 2, 18], mat: 'hide' },
        { origin: [-8, ET, -12], size: [16, 2, 9], mat: 'hide' },
      ],
    },
    ...legs4({ x: 8, front: -12, back: 6, w: 6, h: 19, foot: 1, mat: 'leg', footMat: 'toe' }),
    {
      name: 'tail', parent: 'body', pivot: [0, ET - 3, 13], rotation: [10, 0, 0],
      cubes: [{ origin: [-1, ET - 15, 13], size: [2, 12, 1], mat: 'hide' }, { origin: [-1, ET - 18, 13], size: [2, 3, 1], mat: 'tuft' }],
    },
    {
      name: 'head', parent: 'body', pivot: [0, 32, -13],
      cubes: [
        { origin: [-6, 22, -21], size: [12, 14, 9], mat: 'hide', marks: eyes(9, { back: 4, down: 6, color: '#2a2018' }) },
        // The domed forehead and the lower lip.
        { origin: [-5, 36, -20], size: [10, 2, 7], mat: 'hide' },
        { origin: [-3, 19, -20], size: [6, 3, 5], mat: 'lip' },
        // Tusks: forward, then curving up at the tips.
        { origin: [3, 19, -26], size: [2, 2, 5], mat: 'tusk' },
        { origin: [3, 20, -28], size: [1, 3, 2], mat: 'tusk' },
        { origin: [-5, 19, -26], size: [2, 2, 5], mat: 'tusk' },
        { origin: [-4, 20, -28], size: [1, 3, 2], mat: 'tusk' },
      ],
    },
    // The great African ears, the shape of the continent, swept back.
    { name: 'ear_l', parent: 'head', pivot: [6, 35, -16], rotation: [0, -30, 0], cubes: [{ origin: [6, 19, -16], size: [12, 17, 1], mat: 'ear' }, { origin: [7, 16, -16], size: [6, 3, 1], mat: 'ear' }] },
    { name: 'ear_r', parent: 'head', pivot: [-6, 35, -16], rotation: [0, 30, 0], cubes: [{ origin: [-18, 19, -16], size: [12, 17, 1], mat: 'ear' }, { origin: [-13, 16, -16], size: [6, 3, 1], mat: 'ear' }] },
    { name: 'trunk', parent: 'head', pivot: [0, 27, -23], cubes: [{ origin: [-2, 19, -25], size: [4, 8, 4], mat: 'trunk' }] },
    { name: 'trunk2', parent: 'trunk', pivot: [0, 19, -23], rotation: [-6, 0, 0], cubes: [{ origin: [-2, 12, -25], size: [4, 7, 3], mat: 'trunk' }] },
    {
      name: 'trunk3', parent: 'trunk2', pivot: [0, 12, -23.5], rotation: [-14, 0, 0],
      cubes: [{ origin: [-1, 5, -25], size: [2, 7, 2], mat: 'trunk' }, { origin: [-2, 4, -26], size: [4, 1, 3], mat: 'trunk' }],
    },
  ],
};
const EGREY = '#857e78';
export const elephant = {
  id: 'elephant',
  name: 'African Elephant',
  kind: 'neutral',
  size: [2.4, 3.2],
  scale: 1.7,
  health: 90,
  speed: 0.2,
  attack: 12,
  knockbackResistance: 0.9,
  followRange: 20,
  xp: 20,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 2, group: [2, 4] }],
  loot: [{ item: 'leather', min: 2, max: 5 }, { item: 'bone', min: 1, max: 3 }],
  sounds: { ambient: 'mob.ravager.ambient', hurt: 'mob.ravager.hurt', death: 'mob.ravager.death', step: 'mob.ravager.step', pitch: [1.1, 1.3], interval: 20 },
  egg: [EGREY, '#c9c2b8'],
  model: elephantModel,
  materials: {
    hide: {
      base: EGREY,
      layers: [
        // Deep folds on the flanks, wrinkled skin, red dust from the last dust bath.
        region('#6c6560', ({ face: f, p }) => (f === 'left' || f === 'right') && (Math.abs(p[2] + 3) < 0.6 || Math.abs(p[2] - 7) < 0.6) && p[1] < 32),
        wrinkles('#78716b', 4),
        gradient('#8a7468', { axis: 1, from: 21, to: 16, where: bone('body') }),
        mottle(0.1, { scale: 5 }),
        fur(0.07),
      ],
    },
    leg: { base: '#827a74', layers: [wrinkles('#726b66', 3), gradient('#957060', { axis: 1, from: 5, to: 0 }), mottle(0.08), fur(0.06)] },
    ear: {
      base: EGREY,
      layers: [
        // Pink and veined inside, darker at the rim.
        region('#ad8d86', ({ face: f, i, j, fw, fh }) => f === 'front' && i > 1 && j > 1 && i < fw - 2 && j < fh - 2),
        region('#94776f', ({ face: f, i, j }) => f === 'front' && (i + j) % 5 === 0 && i > 2 && j > 2),
        region('#6c6560', ({ face: f, i, j, fw, fh }) => f === 'back' && (i === 0 || j === 0 || i === fw - 1 || j === fh - 1)),
        mottle(0.1),
        fur(0.06),
      ],
    },
    trunk: { base: '#827a74', layers: [wrinkles('#706963', 2), fur(0.05)] },
    lip: { base: '#7a6f6a', layers: [region('#b88a86', face('top'))] },
    tusk: { base: '#efe6d0', layers: [region('#d8cbb0', ({ p }) => p[2] > -23)] },
    tuft: '#2f2b28',
    toe: { base: '#8a7a70', layers: [region('#d9d2c4', ({ face: f, i }) => f === 'front' && i % 2 === 1)] },
  },
  anims: quadruped(elephantModel, { swing: 18, walkLength: 1.5, runLength: 0.8, idleExtra: trunkSway(['trunk', 'trunk2', 'trunk3']) }),
};

// ---------------------------------------------------------------- Cape buffalo

const bb = pillarBody({ bodyW: 12, bodyH: 12, bodyL: 22, legH: 11, legW: 4 });
const BT = bb.top; // 22
const buffaloModel = {
  bones: [
    ...bb.bones.map((b) => (b.name === 'body'
      // The heavy shoulder hump.
      ? { ...b, cubes: [...b.cubes, { origin: [-5, BT, -11], size: [10, 2, 9], mat: 'hide' }, { origin: [-6, BT - 6, -12], size: [12, 6, 1], mat: 'hide' }] }
      : b)),
    { name: 'tail', parent: 'body', pivot: [0, BT - 2, 11], rotation: [10, 0, 0], cubes: [{ origin: [-0.5, BT - 12, 11], size: [1, 10, 1], mat: 'hide' }, { origin: [-1, BT - 15, 10.5], size: [2, 3, 2], mat: 'tuft' }] },
    {
      // The head hangs low and forward on a thick neck.
      name: 'head', parent: 'body', pivot: [0, BT - 3, -11], rotation: [20, 0, 0],
      cubes: [
        { origin: [-4, 11, -19], size: [8, 9, 8], mat: 'hide', marks: eyes(8, { back: 3, down: 4, color: '#140f0c' }) },
        { origin: [-3, 10, -22], size: [6, 6, 3], mat: 'muzzle', marks: nostrils(6, { down: 1 }) },
        // The boss: the horns' bases meet in a helmet over the brow...
        { origin: [-5.5, 19, -16.5], size: [11, 3, 5], mat: 'boss' },
        // ...then sweep down and out, and hook up and in at the tips.
        ...hornArc([[6, 19.5, -14.5], [8, 18, -14.5], [9.6, 16.8, -15], [11, 16.8, -15.5], [12, 18.2, -16], [12, 20.2, -16.5], [11.2, 21.8, -17]], { size: [3, 3, 2, 2, 2, 1, 1] }),
        // Drooping, fringed ears under the horns.
        { origin: [4, 14, -13], size: [3, 2, 1], mat: 'ear' },
        { origin: [-7, 14, -13], size: [3, 2, 1], mat: 'ear' },
      ],
    },
  ],
};
export const buffalo = {
  id: 'cape_buffalo',
  name: 'Cape Buffalo',
  kind: 'neutral',
  size: [1.5, 1.7],
  scale: 1.2,
  health: 50,
  speed: 0.23,
  attack: 8,
  knockbackResistance: 0.6,
  followRange: 18,
  xp: 10,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 4, group: [2, 5] }],
  loot: [{ item: 'leather', min: 1, max: 3 }, { item: 'beef', min: 2, max: 4 }],
  sounds: { ambient: 'mob.cow.say', hurt: 'mob.cow.hurt', death: 'mob.cow.hurt', step: 'mob.cow.step', pitch: [0.5, 0.6], interval: 18 },
  egg: ['#2a2420', '#6a5a4a'],
  model: buffaloModel,
  materials: {
    hide: { base: '#3a322c', layers: [region('#463c34', all(bone('body'), ({ p }) => p[2] > 2)), gradient('#2a2420', { axis: 1, from: 16, to: 24, where: bone('body') }), mottle(0.12), fur(0.12)] },
    muzzle: { base: '#5a4c42', layers: [region('#2a2420', face('front')), fur(0.06)] },
    boss: { base: '#6a5e52', layers: [mottle(0.25, { scale: 1.5 }), region('#7e7266', face('top'))] },
    horn: { base: '#5a5046', layers: [gradient('#2a2420', { axis: 1, from: 18, to: 22 }), fur(0.05)] },
    ear: { base: '#2c2622', layers: [region('#8a7a6a', face('front'))] },
    tuft: { base: '#141210', layers: [fur(0.15)] },
    toe: '#141210',
  },
  anims: quadruped(buffaloModel, { grazes: true, swing: 22, walkLength: 1.3, runLength: 0.6 }),
};

// ---------------------------------------------------------------- White rhino

const rb = pillarBody({ bodyW: 14, bodyH: 13, bodyL: 24, legH: 13, legW: 5 });
const RT = rb.top; // 25
const rhinoModel = {
  bones: [
    ...rb.bones.map((b) => (b.name === 'body' ? { ...b, cubes: [...b.cubes, { origin: [-6, RT, -11], size: [12, 2, 8], mat: 'hide' }] } : b)),
    { name: 'tail', parent: 'body', pivot: [0, RT - 2, 12], rotation: [10, 0, 0], cubes: [{ origin: [-1, RT - 9, 12], size: [1, 7, 1], mat: 'hide' }] },
    {
      // A white rhino grazes with its long square head held low.
      name: 'head', parent: 'body', pivot: [0, RT - 4, -12], rotation: [25, 0, 0],
      cubes: [
        { origin: [-4, 13, -22], size: [8, 8, 11], mat: 'hide', marks: eyes(11, { back: 5, down: 3 }) },
        { origin: [-3.5, 12, -25], size: [7, 5, 3], mat: 'lip' },
        { origin: [-1.5, 21, -22], size: [3, 4, 3], mat: 'horn', rotation: [-15, 0, 0], pivot: [0, 21, -21] },
        { origin: [-1, 25, -21], size: [2, 4, 2], mat: 'horn', rotation: [-28, 0, 0], pivot: [0, 25, -20] },
        { origin: [-1, 21, -17], size: [2, 3, 2], mat: 'horn', rotation: [-10, 0, 0], pivot: [0, 21, -16] },
      ],
    },
    { name: 'ear_l', parent: 'head', pivot: [3, 21, -12.5], cubes: [{ origin: [2, 21, -13], size: [2, 3, 1], mat: 'hide' }] },
    { name: 'ear_r', parent: 'head', pivot: [-3, 21, -12.5], cubes: [{ origin: [-4, 21, -13], size: [2, 3, 1], mat: 'hide' }] },
  ],
};
export const rhino = {
  id: 'rhino',
  name: 'White Rhino',
  kind: 'neutral',
  size: [1.7, 1.8],
  scale: 1.45,
  health: 70,
  speed: 0.22,
  attack: 10,
  knockbackResistance: 0.8,
  followRange: 18,
  xp: 15,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 2, group: [1, 2] }],
  loot: [{ item: 'leather', min: 2, max: 4 }],
  sounds: { ambient: 'mob.hoglin.ambient', hurt: 'mob.hoglin.hurt', death: 'mob.hoglin.death', step: 'mob.hoglin.step', pitch: [0.5, 0.6], interval: 20 },
  egg: ['#7d7670', '#4a4440'],
  model: rhinoModel,
  materials: {
    hide: {
      base: '#7d7670',
      layers: [
        // Skin folds behind the shoulders and in front of the hips, and round the legs.
        region('#625c57', all(bone('body'), face('left', 'right', 'top'), ({ p }) => Math.abs(p[2] + 4) < 0.6 || Math.abs(p[2] - 6) < 0.6)),
        region('#625c57', all(bone(...LEGS), ({ p }) => Math.abs(p[1] - 8) < 0.6)),
        wrinkles('#716a64', 5),
        gradient('#8a6a52', { axis: 1, from: 6, to: 0, where: bone(...LEGS) }),
        mottle(0.1, { scale: 4 }),
        fur(0.07),
      ],
    },
    lip: { base: '#6d6661', layers: [fur(0.05)] },
    horn: { base: '#9a8f7d', layers: [region('#bfb5a2', ({ p }) => p[1] > 24)] },
    toe: { base: '#7d7670', layers: [region('#cfc6b6', ({ face: f, i }) => f === 'front' && i % 2 === 0)] },
  },
  anims: quadruped(rhinoModel, { grazes: true, swing: 22, walkLength: 1.2, runLength: 0.55 }),
};

// ---------------------------------------------------------------- Hippopotamus

const hb = pillarBody({ bodyW: 16, bodyH: 13, bodyL: 24, legH: 7, legW: 5, bottomGap: 1 });
const HT = hb.top; // 19
const hippoModel = {
  bones: [
    ...hb.bones,
    { name: 'tail', parent: 'body', pivot: [0, HT - 3, 12], rotation: [20, 0, 0], cubes: [{ origin: [-1, HT - 7, 12], size: [2, 4, 1], mat: 'hide' }] },
    {
      name: 'head', parent: 'body', pivot: [0, HT - 3, -12],
      cubes: [
        { origin: [-6, 9, -20], size: [12, 9, 8], mat: 'hide' },
        { origin: [-7, 11, -27], size: [14, 6, 7], mat: 'snout', marks: [{ face: 'top', x: 3, y: 1, w: 2, color: '#3a2f33' }, { face: 'top', x: 9, y: 1, w: 2, color: '#3a2f33' }] },
        // Eyes up on top, so it can watch you from the water.
        { origin: [2, 18, -17], size: [2, 2, 2], mat: 'hide', marks: [{ face: 'front', x: 0, y: 0, color: '#1a1a1a' }] },
        { origin: [-4, 18, -17], size: [2, 2, 2], mat: 'hide', marks: [{ face: 'front', x: 1, y: 0, color: '#1a1a1a' }] },
      ],
    },
    {
      name: 'jaw', parent: 'head', pivot: [0, 11, -20],
      cubes: [
        { origin: [-7, 7, -27], size: [14, 4, 7], mat: 'jaw' },
        // The tusks.
        { origin: [-6, 11, -26], size: [1, 3, 1], mat: 'tooth' },
        { origin: [5, 11, -26], size: [1, 3, 1], mat: 'tooth' },
        { origin: [-3, 11, -27], size: [1, 1, 1], mat: 'tooth' },
        { origin: [2, 11, -27], size: [1, 1, 1], mat: 'tooth' },
      ],
    },
    { name: 'ear_l', parent: 'head', pivot: [4, 18, -13.5], cubes: [{ origin: [4, 18, -14], size: [1, 2, 1], mat: 'hide' }] },
    { name: 'ear_r', parent: 'head', pivot: [-4, 18, -13.5], cubes: [{ origin: [-5, 18, -14], size: [1, 2, 1], mat: 'hide' }] },
  ],
};
export const hippo = {
  id: 'hippo',
  sleeps: 'day', // grazes by night
  name: 'Hippopotamus',
  kind: 'neutral',
  size: [1.8, 1.5],
  scale: 1.45,
  health: 70,
  speed: 0.22,
  attack: 10,
  knockbackResistance: 0.7,
  followRange: 16,
  xp: 15,
  traits: { amphibious: true },
  spawn: [{ biomes: ['river', 'swamp', 'savanna'], placement: 'day', weight: 2, group: [1, 3] }],
  loot: [{ item: 'leather', min: 2, max: 4 }, { item: 'porkchop', min: 1, max: 3 }],
  sounds: { ambient: 'mob.hoglin.ambient', hurt: 'mob.hoglin.hurt', death: 'mob.hoglin.death', step: 'mob.hoglin.step', pitch: [0.4, 0.5], interval: 18 },
  egg: ['#7a6870', '#c98f8f'],
  model: hippoModel,
  materials: {
    hide: { base: '#7a6870', layers: [underside('#c98f8f', { y: 9, soft: 2, where: bone('body') }), mottle(0.08), fur(0.05)] },
    snout: { base: '#836f78', layers: [region('#e0a0a0', face('bottom')), fur(0.05)] },
    jaw: { base: '#c98f8f', layers: [region('#d97c86', face('top')), region('#7a6870', all(face('left', 'right', 'front'), ({ j }) => j < 2)), fur(0.04)] },
    tooth: '#f2ecd8',
    toe: { base: '#7a6870', layers: [region('#d0b9b9', ({ face: f, i }) => f === 'front' && i % 2 === 0)] },
  },
  // It attacks with its great gape.
  anims: quadruped(hippoModel, { grazes: true, swing: 22, walkLength: 1.2, runLength: 0.6, attack: gape({ open: 70 }) }),
};

// ---------------------------------------------------------------- Giraffe

const giraffeModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, 29, 0],
      cubes: [
        // High shoulders sloping down to the hips.
        { origin: [-4, 25, -9], size: [8, 10, 9], mat: 'coat' },
        { origin: [-4, 24, 0], size: [8, 8, 8], mat: 'coat' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 31, 8], rotation: [10, 0, 0], cubes: [{ origin: [-1, 21, 8], size: [1, 10, 1], mat: 'coat' }, { origin: [-1, 17, 8], size: [1, 4, 1], mat: 'tuft' }] },
    {
      name: 'neck', parent: 'body', pivot: [0, 33, -7], rotation: [16, 0, 0],
      cubes: [{ origin: [-2, 32, -10], size: [4, 11, 5], mat: 'coat' }, { origin: [-1, 34, -5], size: [2, 9, 1], mat: 'mane' }],
    },
    {
      name: 'neck2', parent: 'neck', pivot: [0, 43, -7.5],
      cubes: [{ origin: [-2, 43, -9], size: [4, 11, 3], mat: 'coat' }, { origin: [-1, 43, -6], size: [2, 10, 1], mat: 'mane' }],
    },
    {
      name: 'head', parent: 'neck2', pivot: [0, 54, -7.5],
      cubes: [
        { origin: [-2, 52, -12], size: [4, 4, 5], mat: 'face', marks: eyes(5, { back: 1, down: 1, color: '#1a120c' }) },
        { origin: [-2, 51, -16], size: [4, 3, 4], mat: 'muzzle', marks: nostrils(4, { down: 0, color: '#3a2a1c' }) },
        // Ossicones with dark tufts.
        { origin: [1, 56, -9], size: [1, 3, 1], mat: 'ossicone' },
        { origin: [-2, 56, -9], size: [1, 3, 1], mat: 'ossicone' },
        { origin: [1, 59, -9], size: [1, 1, 1], mat: 'tuft', inflate: 0.15 },
        { origin: [-2, 59, -9], size: [1, 1, 1], mat: 'tuft', inflate: 0.15 },
      ],
    },
    { name: 'ear_l', parent: 'head', pivot: [2, 55, -7.5], rotation: [0, 0, -25], cubes: [{ origin: [2, 55, -8], size: [3, 1, 1], mat: 'face' }] },
    { name: 'ear_r', parent: 'head', pivot: [-2, 55, -7.5], rotation: [0, 0, 25], cubes: [{ origin: [-5, 55, -8], size: [3, 1, 1], mat: 'face' }] },
    ...legs4({ x: 4, front: -8, back: 5, w: 2, h: 25, frontH: 26, foot: 1, mat: 'leg' }),
  ],
};
export const giraffe = {
  id: 'giraffe',
  name: 'Giraffe',
  kind: 'passive',
  size: [1.3, 3.8],
  scale: 1.45,
  health: 30,
  speed: 0.24,
  followRange: 16,
  xp: 5,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 4, group: [1, 3] }],
  loot: [{ item: 'leather', min: 1, max: 3 }],
  sounds: { ambient: 'mob.llama.idle', hurt: 'mob.llama.hurt', death: 'mob.llama.death', step: 'mob.llama.step', pitch: [0.7, 0.8], interval: 24 },
  egg: ['#f0dfb6', '#8e4f1e'],
  model: giraffeModel,
  materials: {
    coat: { base: '#f0dfb6', layers: [patches('#8e4f1e', { size: 4.5, line: 0.07, vary: 0.25, where: all(bone('body', 'neck', 'neck2', 'tail'), notFace('bottom')) }), fur(0.05)] },
    // The patches fade out towards the cream lower legs.
    leg: { base: '#f0dfb6', layers: [patches('#8e4f1e', { size: 2.6, line: 0.1, where: ({ p }) => p[1] > 14 }), fur(0.05)] },
    face: { base: '#e4c48c', layers: [patches('#9a5a24', { size: 2, line: 0.3, where: face('left', 'right', 'top') }), fur(0.04)] },
    muzzle: { base: '#d8b880', layers: [gradient('#6a4a2c', { axis: 2, from: -12, to: -16 }), fur(0.04)] },
    mane: { base: '#7a4520', layers: [fur(0.1)] },
    ossicone: { base: '#c99a5a', layers: [fur(0.05)] },
    tuft: '#2a1d14',
    hoof: '#3a2c20',
  },
  anims: quadruped(giraffeModel, { neck: 'neck', swing: 22, pace: true, walkLength: 1.4, runLength: 0.7 }),
};

// ---------------------------------------------------------------- Zebra

const zebraModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 17, 0], cubes: [{ origin: [-5, 11, -10], size: [10, 10, 21], mat: 'hide' }] },
    { name: 'tail', parent: 'body', pivot: [0, 20, 11], rotation: [20, 0, 0], cubes: [{ origin: [-1, 12, 11], size: [2, 8, 2], mat: 'hide' }, { origin: [-1, 8, 11], size: [2, 4, 2], mat: 'tuft' }] },
    {
      name: 'neck', parent: 'body', pivot: [0, 19, -8], rotation: [30, 0, 0],
      cubes: [
        { origin: [-2, 17, -12], size: [4, 13, 7], mat: 'hide' },
        // The stiff, upright striped mane.
        { origin: [-1, 20, -5], size: [2, 12, 2], mat: 'mane' },
      ],
    },
    {
      name: 'head', parent: 'neck', pivot: [0, 30, -9],
      cubes: [
        { origin: [-3, 27, -14], size: [6, 6, 7], mat: 'hide', marks: [{ face: 'right', x: 4, y: 1, color: '#101010' }, { face: 'left', x: 2, y: 1, color: '#101010' }] },
        { origin: [-2, 26, -19], size: [4, 5, 5], mat: 'muzzle', marks: [{ face: 'front', x: 0, y: 1, color: '#0d0d0d' }, { face: 'front', x: 3, y: 1, color: '#0d0d0d' }] },
      ],
    },
    { name: 'ear_r', parent: 'head', pivot: [-2, 33, -8.5], cubes: [{ origin: [-3, 33, -9], size: [2, 3, 1], mat: 'ear' }] },
    { name: 'ear_l', parent: 'head', pivot: [2, 33, -8.5], cubes: [{ origin: [1, 33, -9], size: [2, 3, 1], mat: 'ear' }] },
    ...[['leg_fl', 2, -9], ['leg_fr', -5, -9], ['leg_bl', 2, 6], ['leg_br', -5, 6]].map(([name, x, z]) => ({
      name, parent: 'root', pivot: [x + 1.5, 12, z + 1.5],
      cubes: [{ origin: [x, 2, z], size: [3, 10, 3], mat: 'hide' }, { origin: [x, 0, z], size: [3, 2, 3], mat: 'hoof' }],
    })),
  ],
};
const notBottom = ({ face: f }) => f !== 'bottom';
export const zebra = {
  id: 'zebra',
  name: 'Zebra',
  kind: 'passive',
  size: [1.3, 1.6],
  scale: 1.1,
  health: 20,
  speed: 0.28,
  followRange: 16,
  xp: 4,
  flees: true,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 8, group: [3, 6] }],
  loot: [{ item: 'leather', min: 0, max: 2 }],
  sounds: { ambient: 'mob.horse.idle', hurt: 'mob.horse.hit', death: 'mob.horse.death', step: 'mob.horse.soft', pitch: [1.0, 1.2], interval: 16 },
  egg: ['#f3f0e7', '#1c1c1c'],
  model: zebraModel,
  materials: {
    hide: {
      base: '#f3f0e7',
      layers: [
        stripes('#1c1c1c', { axis: 2, period: 4, width: 0.45, warp: 1.6, warpScale: 9, where: (c) => bone('body')(c) && ['left', 'right', 'top'].includes(c.face) }),
        stripes('#1c1c1c', { axis: 1, period: 3, width: 0.45, warp: 1.2, where: (c) => bone('body')(c) && ['front', 'back'].includes(c.face) }),
        stripes('#1c1c1c', { axis: 1, period: 3, width: 0.45, warp: 1.2, where: (c) => bone('neck', 'tail', ...LEGS)(c) && notBottom(c) }),
        stripes('#1c1c1c', { axis: 1, period: 2, width: 0.5, warp: 0.6, where: bone('head') }),
        underside('#f3f0e7', { y: 12.5, soft: 2, where: bone('body') }),
        // The black stripe down the spine.
        region('#1c1c1c', (c) => bone('body')(c) && c.face === 'top' && Math.abs(c.p[0]) < 1),
        mottle(0.05),
        fur(0.05),
      ],
    },
    mane: { base: '#f3f0e7', layers: [stripes('#1c1c1c', { axis: 1, period: 2, width: 0.5, warp: 0 }), fur(0.06)] },
    ear: { base: '#f3f0e7', layers: [stripes('#1c1c1c', { axis: 1, period: 2, width: 0.5, warp: 0 }), region('#1c1c1c', ({ p }) => p[1] > 35)] },
    muzzle: { base: '#2e2b29', layers: [fur(0.06)] },
    tuft: { base: '#161616', layers: [fur(0.1)] },
    hoof: '#2b2622',
  },
  anims: quadruped(zebraModel, { neck: 'neck', grazes: true, swing: 30, runLength: 0.45 }),
};

// ---------------------------------------------------------------- Wildebeest

// The blue wildebeest: a heavy front - high shoulders, a deep chest, a thick neck with a
// black mane and a long shaggy beard - on slender legs, sloping down to light hindquarters
// and a black horse's tail. The long, broad face is held low, and the horns grow out
// sideways like a buffalo's, then curve up and in. Silver-grey, with dark brindle bands
// down the neck and the shoulders.
const gnuModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, 18, 0],
      cubes: [
        // The deep chest and the shoulders, and the lighter hindquarters, lower.
        { origin: [-5, 13, -10], size: [10, 11, 11], mat: 'hide' },
        { origin: [-4.5, 13, 1], size: [9, 9, 10], mat: 'hide' },
        { origin: [-4, 24, -9], size: [8, 1, 7], mat: 'hide' },
        { origin: [-4.5, 21, 0], size: [9, 2, 5], mat: 'hide' },
        // The black dorsal crest over the withers.
        { origin: [-1, 25, -9], size: [2, 1, 6], mat: 'mane' },
      ],
    },
    {
      name: 'neck', parent: 'body', pivot: [0, 21, -9], rotation: [20, 0, 0],
      cubes: [
        { origin: [-2.5, 16, -14], size: [5, 9, 6], mat: 'hide' },
        // The upright black mane, and the long shaggy beard down the throat.
        { origin: [-0.5, 25, -14], size: [1, 2, 7], mat: 'mane' },
        { origin: [-1.5, 10, -14], size: [3, 7, 4], mat: 'beard' },
      ],
    },
    {
      name: 'head', parent: 'neck', pivot: [0, 24, -13], rotation: [18, 0, 0],
      cubes: [
        // The long face, widening into a broad, square muzzle.
        { origin: [-2.5, 19, -23], size: [5, 6, 10], mat: 'face', marks: eyes(10, { back: 2, down: 1, color: '#0c0a09' }) },
        { origin: [-3, 18, -27], size: [6, 5, 4], mat: 'muzzle', marks: nostrils(6, { down: 1, gap: 2, color: '#050505' }) },
        { origin: [-1.5, 16.5, -25], size: [3, 2, 4], mat: 'beard' },
        // The horns: out to the sides, a little down, then up and in at the tips.
        { origin: [-3.5, 24, -16], size: [7, 2, 3], mat: 'horn' },
        ...hornArc([[4.5, 24.5, -15], [6, 24, -15], [7.3, 24.6, -15.2], [7.8, 26, -15.5], [7.2, 27.3, -15.8]], { size: [2, 2, 2, 1, 1] }),
      ],
    },
    { name: 'ear_l', parent: 'head', pivot: [2.5, 23, -15.5], rotation: [0, 0, -25], cubes: [{ origin: [2.5, 22.5, -16], size: [3, 1, 1], mat: 'face' }] },
    { name: 'ear_r', parent: 'head', pivot: [-2.5, 23, -15.5], rotation: [0, 0, 25], cubes: [{ origin: [-5.5, 22.5, -16], size: [3, 1, 1], mat: 'face' }] },
    {
      // The long black horse's tail.
      name: 'tail', parent: 'body', pivot: [0, 21, 11], rotation: [15, 0, 0],
      cubes: [{ origin: [-0.5, 15, 10.5], size: [1, 6, 1], mat: 'hide' }, { origin: [-1, 7, 10], size: [2, 9, 2], mat: 'mane' }],
    },
    // Slender legs, the front ones longer under the high shoulders.
    ...legs4({ x: 4, front: -9, back: 7, w: 2, d: 2, h: 13, frontH: 14, foot: 1, mat: 'leg', footMat: 'hoof' }),
  ],
};
const GNU = '#7a8088';
export const wildebeest = {
  id: 'wildebeest',
  name: 'Wildebeest',
  kind: 'passive',
  size: [1.2, 1.6],
  scale: 1.15,
  health: 20,
  speed: 0.28,
  followRange: 16,
  xp: 4,
  flees: true,
  traits: {},
  spawn: [{ biomes: ['savanna', 'plains'], placement: 'day', weight: 8, group: [4, 8] }],
  loot: [{ item: 'leather', min: 0, max: 2 }, { item: 'beef', min: 1, max: 2 }],
  sounds: { ambient: 'mob.cow.say', hurt: 'mob.cow.hurt', death: 'mob.cow.hurt', step: 'mob.cow.step', pitch: [0.7, 0.85], interval: 12 },
  egg: [GNU, '#1a1a1a'],
  model: gnuModel,
  materials: {
    hide: {
      base: GNU,
      layers: [
        // Dark brindle bands down the neck and the shoulders, fading towards the hips.
        stripes('#464a50', { axis: 2, period: 2.2, width: 0.3, warp: 1.4, warpScale: 3, where: all(bone('body', 'neck'), face('left', 'right'), ({ p }) => p[2] < -2 && p[1] > 14) }),
        // Darker forequarters and back, paler beneath.
        gradient('#5a6068', { axis: 2, from: 6, to: -10, where: bone('body', 'neck') }),
        gradient('#565c64', { axis: 1, from: 19, to: 26, where: bone('body') }),
        underside('#9aa0a6', { y: 14, soft: 2, where: bone('body') }),
        mottle(0.07),
        fur(0.07),
      ],
    },
    // The face: black down the front, grey-brown on the cheeks.
    face: { base: '#2a2826', layers: [region('#5a5652', all(face('left', 'right'), ({ j }) => j > 2)), fur(0.06)] },
    muzzle: { base: '#1c1b1a', layers: [region('#3a3836', face('left', 'right')), fur(0.05)] },
    beard: { base: '#121212', layers: [fur(0.2), region('#2a2a2a', ({ i, j }) => (i + j) % 3 === 0)] },
    mane: { base: '#141414', layers: [fur(0.15)] },
    horn: { base: '#3a3632', layers: [region('#5a554e', ({ p }) => p[1] > 25.5), fur(0.04)] },
    // The legs: grey above, darker and brownish towards the hooves.
    leg: { base: '#6a7078', layers: [gradient('#3e3a36', { axis: 1, from: 9, to: 3 }), fur(0.06)] },
    hoof: '#1a1816',
  },
  anims: quadruped(gnuModel, { neck: 'neck', grazes: true, swing: 28, walkLength: 1.0, runLength: 0.45 }),
};

export const GAME = [elephant, buffalo, rhino, hippo, giraffe, zebra, wildebeest];
