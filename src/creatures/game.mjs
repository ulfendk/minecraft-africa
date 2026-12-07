// The big game of the savanna: the elephant, the Cape buffalo, the rhino and the hippo
// leave you alone - unless you hurt them, and then they charge. The giraffe, the zebra
// and the wildebeest run.
import { quadAnims } from '../lib/anim.mjs';
import { eyes, legs4, nostrils } from '../lib/parts.mjs';
import { fur, mottle, patches, region, shade, hex, stripes, underside } from '../lib/texture.mjs';

// ---------------------------------------------------------------- African elephant

const elephantModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 36, 0], cubes: [
      { origin: [-12, 24, -18], size: [24, 24, 36], mat: 'skin' },
      { origin: [-10, 47, -16], size: [20, 3, 20], mat: 'skin' },
    ] },
    {
      name: 'head', parent: 'body', pivot: [0, 42, -18],
      cubes: [
        { origin: [-9, 30, -29], size: [18, 20, 12], mat: 'skin', marks: eyes(12, { back: 3, down: 7, color: '#1a1410' }) },
        // The tusks, curving forward and up.
        { origin: [5, 26, -34], size: [2, 2, 8], mat: 'tusk' },
        { origin: [-7, 26, -34], size: [2, 2, 8], mat: 'tusk' },
        { origin: [5, 27, -37], size: [2, 3, 3], mat: 'tusk' },
        { origin: [-7, 27, -37], size: [2, 3, 3], mat: 'tusk' },
      ],
    },
    { name: 'ear_l', parent: 'head', pivot: [9, 46, -24], rotation: [0, -20, 0], cubes: [{ origin: [9, 26, -25], size: [1, 22, 16], mat: 'ear' }] },
    { name: 'ear_r', parent: 'head', pivot: [-9, 46, -24], rotation: [0, 20, 0], cubes: [{ origin: [-10, 26, -25], size: [1, 22, 16], mat: 'ear' }] },
    { name: 'trunk', parent: 'head', pivot: [0, 34, -29], cubes: [{ origin: [-3, 22, -33], size: [6, 12, 5], mat: 'skin' }] },
    { name: 'trunk2', parent: 'trunk', pivot: [0, 22, -31], rotation: [10, 0, 0], cubes: [{ origin: [-2.5, 10, -33], size: [5, 12, 4], mat: 'skin' }] },
    { name: 'trunk3', parent: 'trunk2', pivot: [0, 10, -31], rotation: [15, 0, 0], cubes: [{ origin: [-2, 2, -33], size: [4, 8, 4], mat: 'skin' }] },
    { name: 'tail', parent: 'body', pivot: [0, 44, 18], rotation: [15, 0, 0], cubes: [{ origin: [-1, 26, 17.5], size: [2, 18, 2], mat: 'skin' }, { origin: [-1.5, 23, 17], size: [3, 3, 3], mat: 'tuft' }] },
    ...legs4({ x: 12, front: -16, back: 8, w: 8, d: 8, h: 26, foot: 2, mat: 'skin', footMat: 'nail' }),
  ],
};
const GREY = '#7a7470';
export const elephant = {
  id: 'elephant',
  name: 'African Elephant',
  kind: 'neutral',
  size: [2.6, 3.2],
  health: 90,
  speed: 0.2,
  attack: 12,
  knockbackResistance: 0.9,
  followRange: 20,
  xp: 20,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 2, group: [1, 3] }],
  loot: [{ item: 'leather', min: 2, max: 5 }, { item: 'bone', min: 1, max: 3 }],
  sounds: { ambient: 'mob.ravager.ambient', hurt: 'mob.ravager.hurt', death: 'mob.ravager.death', step: 'mob.ravager.step', pitch: [0.55, 0.65], interval: 20 },
  egg: [GREY, '#e8e0d0'],
  model: elephantModel,
  materials: {
    skin: { base: GREY, layers: [mottle(0.1), region(shade(hex(GREY), 0.82), ({ p }) => Math.round(p[1] * 0.7 + p[0] * 0.2) % 3 === 0), region('#8a5a3a', ({ p }) => p[1] < 4)] },
    ear: { base: '#857e7a', layers: [mottle(0.1), region('#a8807a', ({ face }) => face === 'right' || face === 'left'), region(GREY, ({ i, j, fw, fh }) => i === 0 || j === 0 || i === fw - 1 || j === fh - 1)] },
    tusk: { base: '#f0e8d4', layers: [mottle(0.05)] },
    nail: '#c8c0b0',
    tuft: '#1a1614',
  },
  anims: quadAnims(elephantModel, { swing: 16, walkLength: 2.2, runLength: 1.2 }),
};

// ---------------------------------------------------------------- Cape buffalo

const buffaloModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 20, 0], cubes: [
      { origin: [-7, 13, -12], size: [14, 14, 24], mat: 'hide' },
      { origin: [-5, 27, -11], size: [10, 2, 8], mat: 'hide' },
    ] },
    {
      name: 'head', parent: 'body', pivot: [0, 23, -12],
      cubes: [
        { origin: [-4, 14, -20], size: [8, 10, 8], mat: 'hide', marks: eyes(8, { back: 2, down: 4, color: '#3a2a1a' }) },
        { origin: [-3, 13, -22], size: [6, 5, 2], mat: 'muzzle', marks: nostrils(6, { down: 1 }) },
        // The boss over the brow, the horns sweeping down and out, then up.
        { origin: [-6, 24, -17], size: [12, 2, 4], mat: 'horn' },
        { origin: [-9, 20, -17], size: [3, 5, 3], mat: 'horn' },
        { origin: [6, 20, -17], size: [3, 5, 3], mat: 'horn' },
        { origin: [-11, 22, -18], size: [2, 4, 2], mat: 'horn' },
        { origin: [9, 22, -18], size: [2, 4, 2], mat: 'horn' },
        { origin: [-7, 20, -15], size: [2, 3, 1], mat: 'hide' },
        { origin: [5, 20, -15], size: [2, 3, 1], mat: 'hide' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 26, 12], rotation: [15, 0, 0], cubes: [{ origin: [-0.5, 12, 11.5], size: [1, 14, 1], mat: 'hide' }, { origin: [-1, 10, 11], size: [2, 3, 2], mat: 'muzzle' }] },
    ...legs4({ x: 7, front: -11, back: 7, w: 4, d: 4, h: 14, foot: 2, mat: 'hide', footMat: 'hoof' }),
  ],
};
export const buffalo = {
  id: 'cape_buffalo',
  name: 'Cape Buffalo',
  kind: 'neutral',
  size: [1.4, 1.7],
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
    hide: { base: '#2a2420', layers: [fur(0.12), mottle(0.1)] },
    muzzle: { base: '#1a1614', layers: [mottle(0.1)] },
    horn: { base: '#4a4038', layers: [mottle(0.15), region('#6a5a4a', ({ p }) => p[1] > 24)] },
    hoof: '#141210',
  },
  anims: quadAnims(buffaloModel, { swing: 22, walkLength: 1.5, runLength: 0.8 }),
};

// ---------------------------------------------------------------- White rhino

const rhinoModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 18, 0], cubes: [
      { origin: [-8, 11, -14], size: [16, 15, 28], mat: 'skin' },
      { origin: [-5, 26, -12], size: [10, 2, 9], mat: 'skin' },
    ] },
    {
      name: 'head', parent: 'body', pivot: [0, 20, -14],
      cubes: [
        { origin: [-5, 9, -27], size: [10, 11, 13], mat: 'skin', marks: eyes(13, { back: 6, down: 4, color: '#1a1410' }) },
        // Two horns on the nose, the front one long.
        { origin: [-1.5, 18, -26], size: [3, 6, 3], mat: 'horn' },
        { origin: [-1, 24, -25.5], size: [2, 4, 2], mat: 'horn' },
        { origin: [-1, 20, -21], size: [2, 3, 2], mat: 'horn' },
        { origin: [-5, 20, -16], size: [2, 4, 2], mat: 'skin' },
        { origin: [3, 20, -16], size: [2, 4, 2], mat: 'skin' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 24, 14], rotation: [15, 0, 0], cubes: [{ origin: [-0.5, 14, 13.5], size: [1, 10, 1], mat: 'skin' }] },
    ...legs4({ x: 8, front: -12, back: 8, w: 5, d: 5, h: 12, foot: 1, mat: 'skin', footMat: 'nail' }),
  ],
};
const RHINO = '#8a847c';
export const rhino = {
  id: 'rhino',
  name: 'White Rhino',
  kind: 'neutral',
  size: [1.7, 1.7],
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
  egg: [RHINO, '#4a4440'],
  model: rhinoModel,
  materials: {
    skin: { base: RHINO, layers: [mottle(0.1), region(shade(hex(RHINO), 0.84), ({ p }) => Math.round(p[1] * 0.8 + p[2] * 0.1) % 4 === 0), region('#6a5a4a', ({ p }) => p[1] < 3)] },
    horn: { base: '#5a524a', layers: [mottle(0.1)] },
    nail: '#3a3430',
  },
  anims: quadAnims(rhinoModel, { swing: 20, walkLength: 1.6, runLength: 0.8 }),
};

// ---------------------------------------------------------------- Hippopotamus

const hippoModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 14, 0], cubes: [{ origin: [-9, 7, -14], size: [18, 16, 28], mat: 'skin' }] },
    {
      name: 'head', parent: 'body', pivot: [0, 18, -14],
      cubes: [
        { origin: [-7, 10, -27], size: [14, 11, 13], mat: 'skin', marks: nostrils(14, { down: 1, gap: 6, color: '#3a2228' }) },
        // Eyes and ears up on top, as it lies in the water.
        { origin: [-6, 21, -22], size: [3, 2, 3], mat: 'skin', marks: [{ face: 'front', x: 1, y: 0, color: '#1a1010' }] },
        { origin: [3, 21, -22], size: [3, 2, 3], mat: 'skin', marks: [{ face: 'front', x: 1, y: 0, color: '#1a1010' }] },
        { origin: [-6, 23, -19], size: [2, 2, 1], mat: 'skin' },
        { origin: [4, 23, -19], size: [2, 2, 1], mat: 'skin' },
        { origin: [-6, 10, -26.5], size: [2, 3, 1], mat: 'tusk' },
        { origin: [4, 10, -26.5], size: [2, 3, 1], mat: 'tusk' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 20, 14], cubes: [{ origin: [-1, 15, 13.5], size: [2, 5, 1], mat: 'skin' }] },
    ...legs4({ x: 8, front: -11, back: 7, w: 6, d: 6, h: 9, foot: 1, mat: 'skin', footMat: 'nail' }),
  ],
};
export const hippo = {
  id: 'hippo',
  name: 'Hippopotamus',
  kind: 'neutral',
  size: [1.8, 1.5],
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
  egg: ['#6a5a6a', '#d89a9a'],
  model: hippoModel,
  materials: {
    skin: { base: '#6a5a6a', layers: [mottle(0.1), underside('#c88a8a', { y: 10 })] },
    tusk: '#f0e8d4',
    nail: '#3a3030',
  },
  anims: quadAnims(hippoModel, { swing: 18, walkLength: 1.4, runLength: 0.8 }),
};

// ---------------------------------------------------------------- Giraffe

const giraffeModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 40, 0], rotation: [-8, 0, 0], cubes: [{ origin: [-5, 34, -10], size: [10, 12, 20], mat: 'coat' }] },
    {
      name: 'neck', parent: 'body', pivot: [0, 44, -8], rotation: [15, 0, 0],
      cubes: [
        { origin: [-2.5, 42, -11], size: [5, 32, 5], mat: 'coat' },
        // The short mane along the back of the neck.
        { origin: [-0.5, 46, -6], size: [1, 26, 1], mat: 'mane' },
      ],
    },
    {
      name: 'head', parent: 'neck', pivot: [0, 74, -9], rotation: [-15, 0, 0],
      cubes: [
        { origin: [-2.5, 72, -17], size: [5, 5, 9], mat: 'face', marks: eyes(9, { back: 5, down: 1, color: '#1a1410' }) },
        { origin: [-2, 77, -11], size: [1, 3, 1], mat: 'horn' },
        { origin: [1, 77, -11], size: [1, 3, 1], mat: 'horn' },
        { origin: [-4, 75, -10], size: [2, 1, 1], mat: 'face' },
        { origin: [2, 75, -10], size: [2, 1, 1], mat: 'face' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 44, 10], rotation: [10, 0, 0], cubes: [{ origin: [-0.5, 30, 9.5], size: [1, 14, 1], mat: 'coat' }, { origin: [-1, 27, 9], size: [2, 3, 2], mat: 'mane' }] },
    ...legs4({ x: 5, front: -9, back: 6, w: 3, d: 3, h: 36, frontH: 38, foot: 2, mat: 'leg', footMat: 'hoof' }),
  ],
};
export const giraffe = {
  id: 'giraffe',
  name: 'Giraffe',
  kind: 'passive',
  size: [1.2, 4.2],
  health: 30,
  speed: 0.24,
  followRange: 16,
  xp: 5,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 4, group: [1, 3] }],
  loot: [{ item: 'leather', min: 1, max: 3 }],
  sounds: { ambient: 'mob.llama.idle', hurt: 'mob.llama.hurt', death: 'mob.llama.death', step: 'mob.llama.step', pitch: [0.7, 0.8], interval: 24 },
  egg: ['#d8a050', '#6a3a1a'],
  model: giraffeModel,
  materials: {
    coat: { base: '#f0dcb0', layers: [patches('#8a4a1e', { size: 4, line: 0.14 }), mottle(0.05)] },
    face: { base: '#e8c890', layers: [mottle(0.06)] },
    mane: '#5a3418',
    horn: { base: '#4a2a14', layers: [region('#1a1410', ({ p }) => p[1] > 79)] },
    leg: { base: '#f0dcb0', layers: [patches('#8a4a1e', { size: 3, line: 0.18, where: ({ p }) => p[1] > 18 })] },
    hoof: '#2a2018',
  },
  anims: quadAnims(giraffeModel, { swing: 20, walkLength: 1.8, runLength: 1.0 }),
};

// ---------------------------------------------------------------- Zebra

const zebraModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 18, 0], cubes: [{ origin: [-4, 13, -10], size: [8, 9, 20], mat: 'coat' }] },
    {
      name: 'head', parent: 'body', pivot: [0, 20, -9],
      cubes: [
        { origin: [-2, 18, -14], size: [4, 9, 5], mat: 'coat' },
        { origin: [-2, 25, -20], size: [4, 4, 8], mat: 'coat', marks: eyes(8, { back: 5, down: 1, color: '#0a0a0a' }) },
        { origin: [-2, 25, -21], size: [4, 3, 1], mat: 'nose' },
        { origin: [-0.5, 22, -10], size: [1, 9, 3], mat: 'mane' },
        { origin: [-1.5, 29, -14], size: [1, 3, 1], mat: 'coat' },
        { origin: [0.5, 29, -14], size: [1, 3, 1], mat: 'coat' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 21, 10], rotation: [25, 0, 0], cubes: [{ origin: [-0.5, 12, 9.5], size: [1, 9, 1], mat: 'coat' }, { origin: [-1, 10, 9], size: [2, 3, 2], mat: 'nose' }] },
    ...legs4({ x: 4, front: -9, back: 6, w: 3, d: 3, h: 13, foot: 2, mat: 'leg', footMat: 'hoof' }),
  ],
};
export const zebra = {
  id: 'zebra',
  name: 'Zebra',
  kind: 'passive',
  size: [1.2, 1.6],
  health: 20,
  speed: 0.28,
  followRange: 16,
  xp: 4,
  flees: true,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 8, group: [3, 6] }],
  loot: [{ item: 'leather', min: 0, max: 2 }],
  sounds: { ambient: 'mob.horse.idle', hurt: 'mob.horse.hit', death: 'mob.horse.death', step: 'mob.horse.soft', pitch: [1.0, 1.2], interval: 16 },
  egg: ['#f4f0e8', '#141414'],
  model: zebraModel,
  materials: {
    coat: { base: '#f4f0e8', layers: [stripes('#141414', { axis: 2, period: 3, width: 0.45, warp: 1.5 })] },
    mane: { base: '#141414', layers: [region('#f4f0e8', ({ p }) => Math.round(p[1]) % 3 === 0)] },
    nose: '#141414',
    leg: { base: '#f4f0e8', layers: [stripes('#141414', { axis: 1, period: 2.5, width: 0.45, warp: 0.5 })] },
    hoof: '#141414',
  },
  anims: quadAnims(zebraModel, { swing: 26, walkLength: 1.1, runLength: 0.55 }),
};

// ---------------------------------------------------------------- Wildebeest

const gnuModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 18, 0], rotation: [-6, 0, 0], cubes: [
      { origin: [-5, 13, -10], size: [10, 11, 21], mat: 'coat' },
      { origin: [-0.5, 24, -10], size: [1, 2, 10], mat: 'mane' },
    ] },
    {
      name: 'head', parent: 'body', pivot: [0, 21, -10], rotation: [35, 0, 0],
      cubes: [
        { origin: [-2.5, 12, -17], size: [5, 6, 9], mat: 'coat', marks: eyes(9, { back: 6, down: 1, color: '#0a0a0a' }) },
        { origin: [-2, 11, -19], size: [4, 4, 2], mat: 'face' },
        { origin: [-1, 9, -12], size: [2, 3, 4], mat: 'mane' },
        // Horns curving out and up like a buffalo's, but smaller.
        { origin: [-5, 17, -11], size: [10, 1, 2], mat: 'horn' },
        { origin: [-5, 18, -11], size: [1, 2, 1], mat: 'horn' },
        { origin: [4, 18, -11], size: [1, 2, 1], mat: 'horn' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 22, 11], rotation: [20, 0, 0], cubes: [{ origin: [-1, 12, 10.5], size: [2, 10, 1], mat: 'mane' }] },
    ...legs4({ x: 4.5, front: -9, back: 7, w: 2, d: 2, h: 14, foot: 1, mat: 'leg', footMat: 'hoof' }),
  ],
};
export const wildebeest = {
  id: 'wildebeest',
  name: 'Wildebeest',
  kind: 'passive',
  size: [1.2, 1.5],
  health: 20,
  speed: 0.28,
  followRange: 16,
  xp: 4,
  flees: true,
  traits: {},
  spawn: [{ biomes: ['savanna', 'plains'], placement: 'day', weight: 8, group: [4, 8] }],
  loot: [{ item: 'leather', min: 0, max: 2 }, { item: 'beef', min: 1, max: 2 }],
  sounds: { ambient: 'mob.cow.say', hurt: 'mob.cow.hurt', death: 'mob.cow.hurt', step: 'mob.cow.step', pitch: [1.1, 1.3], interval: 12 },
  egg: ['#6a6a70', '#1a1a1a'],
  model: gnuModel,
  materials: {
    coat: { base: '#6a6a70', layers: [fur(0.1), stripes('#3a3a40', { axis: 2, period: 3, width: 0.3, where: ({ p }) => p[2] < 0 && p[1] > 14 })] },
    face: '#1a1a1a',
    mane: { base: '#1a1a1a', layers: [fur(0.2)] },
    horn: '#3a3430',
    leg: { base: '#5a5a60', layers: [fur(0.1)] },
    hoof: '#1a1a1a',
  },
  anims: quadAnims(gnuModel, { swing: 26, walkLength: 1.1, runLength: 0.55 }),
};

export const GAME = [elephant, buffalo, rhino, hippo, giraffe, zebra, wildebeest];
