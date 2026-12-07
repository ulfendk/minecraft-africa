// The herd: the long-horned Ankole cattle and the village goats, and the African grey
// parrot. Tame cattle and goats with wheat: they follow you, sit (stay) when told to with
// an empty hand, can be milked with a bucket, and come running when you raise a
// Herder's Staff. Lions, leopards and hyenas hunt them - keep them inside a thorn boma.
import { parrotAnims, quadAnims } from '../lib/anim.mjs';
import { eyes, legs4, nostrils } from '../lib/parts.mjs';
import { fur, mottle, patches, region, underside } from '../lib/texture.mjs';

// ---------------------------------------------------------------- Ankole cow

const cowModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, 18, 0],
      cubes: [
        { origin: [-6, 12, -10], size: [12, 11, 20], mat: 'hide' },
        // The hump over the shoulders, and the udder.
        { origin: [-3, 23, -9], size: [6, 2, 5], mat: 'hide' },
        { origin: [-2, 10, 3], size: [4, 2, 4], mat: 'udder' },
      ],
    },
    {
      name: 'head', parent: 'body', pivot: [0, 21, -10],
      cubes: [
        { origin: [-3.5, 16, -17], size: [7, 8, 7], mat: 'hide', marks: eyes(7, { back: 2, down: 2 }) },
        { origin: [-3, 15, -19], size: [6, 5, 2], mat: 'muzzle', marks: nostrils(6, { down: 1 }) },
        { origin: [-5.5, 21, -12], size: [2, 1, 2], mat: 'hide' },
        { origin: [3.5, 21, -12], size: [2, 1, 2], mat: 'hide' },
        // The great lyre horns of the Ankole: thick at the root, sweeping out, then up
        // and in again at the tips.
        ...[1, -1].flatMap((s) => [
          { origin: [s > 0 ? 3 : -7, 22, -15], size: [4, 3, 3], mat: 'horn' },
          { origin: [s > 0 ? 6 : -9, 24, -14.5], size: [3, 4, 2], mat: 'horn' },
          { origin: [s > 0 ? 7 : -10, 27, -14.5], size: [3, 5, 2], mat: 'horn' },
          { origin: [s > 0 ? 7 : -9, 32, -14], size: [2, 4, 1], mat: 'horn' },
          { origin: [s > 0 ? 6 : -7, 35, -14], size: [1, 3, 1], mat: 'horn' },
        ]),
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 22, 10], rotation: [15, 0, 0], cubes: [{ origin: [-0.5, 11, 9.5], size: [1, 11, 1], mat: 'hide' }, { origin: [-1, 9, 9], size: [2, 3, 2], mat: 'tuft' }] },
    ...legs4({ x: 6, front: -9, back: 6, w: 3, d: 3, h: 13, foot: 2, mat: 'leg', footMat: 'hoof' }),
  ],
};

const ANKOLE = '#8a3a1e';
export const ankole = {
  id: 'ankole_cow',
  name: 'Ankole Cow',
  kind: 'companion',
  size: [1.0, 1.9],
  health: 20,
  speed: 0.2,
  followRange: 16,
  xp: 3,
  tame: { items: ['wheat'], chance: 0.5 },
  milk: true,
  herd: true,
  traits: {},
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 6, group: [2, 4] }],
  loot: [{ item: 'leather', min: 0, max: 2 }, { item: 'beef', min: 1, max: 3 }],
  sounds: { ambient: 'mob.cow.say', hurt: 'mob.cow.hurt', death: 'mob.cow.hurt', step: 'mob.cow.step', pitch: [0.8, 0.9], interval: 16 },
  egg: [ANKOLE, '#f0e8d8'],
  model: cowModel,
  materials: {
    hide: { base: ANKOLE, layers: [fur(0.08), mottle(0.1), region('#f0e8d8', ({ p }) => p[1] < 14 && p[2] > -4 && p[2] < 6 && p[0] > 0), underside('#a85a34', { y: 13 })] },
    muzzle: { base: '#4a2a1a', layers: [mottle(0.1)] },
    udder: '#e0a090',
    tuft: '#2a1a10',
    leg: { base: ANKOLE, layers: [fur(0.08), region('#f0e8d8', ({ p }) => p[1] < 7)] },
    hoof: '#2a2018',
    horn: { base: '#ece4d0', layers: [region('#3a2a1a', ({ p }) => p[1] > 34), region('#b8a888', ({ p }) => p[1] > 30 && p[1] <= 34)] },
  },
  anims: quadAnims(cowModel, { swing: 22, walkLength: 1.4, runLength: 0.8 }),
};

// ---------------------------------------------------------------- Goat

const goatModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 11, 0], cubes: [{ origin: [-3, 8, -6], size: [6, 6, 12], mat: 'coat' }] },
    {
      name: 'head', parent: 'body', pivot: [0, 13, -6],
      cubes: [
        { origin: [-2, 12, -10], size: [4, 5, 5], mat: 'coat', marks: eyes(5, { back: 1, down: 1, color: '#c8a020' }) },
        { origin: [-1.5, 11, -12], size: [3, 3, 2], mat: 'muzzle' },
        { origin: [-0.5, 9, -11], size: [1, 2, 1], mat: 'beard' },
        { origin: [-3, 15, -8], size: [1, 1, 2], mat: 'coat' },
        { origin: [2, 15, -8], size: [1, 1, 2], mat: 'coat' },
        // Horns curving back.
        { origin: [-1.5, 17, -8], size: [1, 2, 1], mat: 'horn' },
        { origin: [0.5, 17, -8], size: [1, 2, 1], mat: 'horn' },
        { origin: [-1.5, 18, -7], size: [1, 1, 2], mat: 'horn' },
        { origin: [0.5, 18, -7], size: [1, 1, 2], mat: 'horn' },
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 13, 6], rotation: [-30, 0, 0], cubes: [{ origin: [-0.5, 13, 5.5], size: [1, 3, 1], mat: 'coat' }] },
    ...legs4({ x: 3, front: -5, back: 3, w: 2, d: 2, h: 8, foot: 1, mat: 'leg', footMat: 'hoof' }),
  ],
};

export const goat = {
  id: 'goat',
  name: 'Village Goat',
  kind: 'companion',
  size: [0.7, 1.0],
  health: 10,
  speed: 0.25,
  followRange: 16,
  xp: 2,
  tame: { items: ['wheat'], chance: 0.5 },
  milk: true,
  herd: true,
  traits: { noFall: true },
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 4, group: [2, 4] }],
  loot: [{ item: 'leather', min: 0, max: 1 }, { item: 'mutton', min: 1, max: 2 }],
  sounds: { ambient: 'mob.goat.ambient', hurt: 'mob.goat.hurt', death: 'mob.goat.death', step: 'mob.goat.step', pitch: [1.0, 1.2], interval: 14 },
  egg: ['#f0ece4', '#5a3a22'],
  model: goatModel,
  materials: {
    coat: { base: '#f0ece4', layers: [fur(0.1), patches('#5a3a22', { size: 4, line: 0.5, vary: 0.2 })] },
    muzzle: { base: '#d8c8b8', layers: [mottle(0.1)] },
    beard: '#e8e0d0',
    horn: '#8a7a68',
    leg: { base: '#f0ece4', layers: [fur(0.1)] },
    hoof: '#3a3028',
  },
  anims: quadAnims(goatModel, { swing: 28, walkLength: 0.9, runLength: 0.5 }),
};

// ---------------------------------------------------------------- African grey parrot

const greyModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'body', parent: 'root', pivot: [0, 5, 0], rotation: [-25, 0, 0], cubes: [{ origin: [-2, 3, -2], size: [4, 6, 4], mat: 'body' }] },
    {
      name: 'head', parent: 'body', pivot: [0, 9, 0],
      cubes: [
        { origin: [-1.5, 9, -2], size: [3, 3, 3], mat: 'head', marks: [{ face: 'left', x: 1, y: 1, color: '#f4f0e4' }, { face: 'right', x: 1, y: 1, color: '#f4f0e4' }] },
        { origin: [-0.5, 9.5, -3], size: [1, 2, 1], mat: 'beak' },
      ],
    },
    { name: 'wing_l', parent: 'body', pivot: [2, 8.5, 0], cubes: [{ origin: [2, 3.5, -1.5], size: [1, 5, 3], mat: 'wing' }] },
    { name: 'wing_r', parent: 'body', pivot: [-2, 8.5, 0], cubes: [{ origin: [-3, 3.5, -1.5], size: [1, 5, 3], mat: 'wing' }] },
    { name: 'tail', parent: 'body', pivot: [0, 3.5, 1.5], rotation: [30, 0, 0], cubes: [{ origin: [-1, 0, 1], size: [2, 4, 1], mat: 'tail' }] },
    { name: 'leg_l', parent: 'root', pivot: [1, 3, 0], cubes: [{ origin: [0.5, 0, -0.5], size: [1, 3, 1], mat: 'leg' }] },
    { name: 'leg_r', parent: 'root', pivot: [-1, 3, 0], cubes: [{ origin: [-1.5, 0, -0.5], size: [1, 3, 1], mat: 'leg' }] },
  ],
};

export const grey = {
  id: 'african_grey',
  name: 'African Grey Parrot',
  kind: 'companion',
  size: [0.5, 0.9],
  health: 6,
  speed: 0.3,
  followRange: 16,
  xp: 2,
  tame: { items: ['wheat_seeds', 'melon_seeds', 'pumpkin_seeds'], chance: 0.34 },
  shoulder: true,
  power: 'lookout',
  lookout: { radius: 14, cooldown: 8 },
  traits: { noFall: true },
  spawn: [{ biomes: ['savanna', 'jungle'], placement: 'day', weight: 4, group: [1, 2] }],
  loot: [{ item: 'feather', min: 1, max: 2 }],
  sounds: { ambient: 'mob.parrot.idle', hurt: 'mob.parrot.hurt', death: 'mob.parrot.death', step: 'mob.parrot.step', pitch: [0.9, 1.1], interval: 8 },
  egg: ['#8a8e94', '#c8261c'],
  model: greyModel,
  materials: {
    body: { base: '#8a8e94', layers: [mottle(0.08), region('#a8acb2', ({ p }) => p[1] > 7)] },
    head: { base: '#a8acb2', layers: [mottle(0.06)] },
    beak: '#1a1a1a',
    wing: { base: '#6a6e74', layers: [mottle(0.08), region('#4a4e54', ({ p }) => p[1] < 5)] },
    tail: '#c8261c',
    leg: '#3a3a3e',
  },
  anims: parrotAnims(),
};

export const HERD = [ankole, goat, grey];
