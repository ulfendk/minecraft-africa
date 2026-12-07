// The herd: the long-horned Ankole cattle and the village goats, and the African grey
// parrot. Tame cattle and goats with wheat: they follow you, sit (stay) when told to with
// an empty hand, can be milked with a bucket, and come running when you raise a
// Herder's Staff. Lions, leopards and hyenas hunt them - keep them inside a thorn boma.
import { parrotAnims, quadruped } from '../lib/anim.mjs';
import { caprid, hornArc } from '../lib/bodies.mjs';
import { all, bone, eyes, face, legs4, nostrils } from '../lib/parts.mjs';
import { fur, gradient, mottle, patches, region, underside } from '../lib/texture.mjs';

// ---------------------------------------------------------------- Ankole cow

// The Ankole-Watusi: a long, deep body with a small hump, a dewlap under a short thick
// neck, a long face - and the great lyre horns, thick at the root, sweeping out and up.
const cowModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, 18, 0],
      cubes: [
        { origin: [-6, 12, -11], size: [12, 11, 22], mat: 'hide' },
        // The hump over the shoulders, and the udder.
        { origin: [-3, 23, -10], size: [6, 2, 5], mat: 'hide' },
        { origin: [-2, 10, 4], size: [4, 2, 4], mat: 'udder' },
      ],
    },
    {
      name: 'neck', parent: 'body', pivot: [0, 20, -10], rotation: [15, 0, 0],
      cubes: [
        { origin: [-3, 15, -15], size: [6, 8, 6], mat: 'hide' },
        // The dewlap.
        { origin: [-1, 11, -14], size: [2, 4, 5], mat: 'hide' },
      ],
    },
    {
      name: 'head', parent: 'neck', pivot: [0, 22, -14], rotation: [15, 0, 0],
      cubes: [
        { origin: [-3, 17, -22], size: [6, 7, 8], mat: 'face', marks: eyes(8, { back: 2, down: 2, color: '#140c08' }) },
        { origin: [-2.5, 16, -25], size: [5, 5, 3], mat: 'muzzle', marks: nostrils(5, { down: 1, gap: 1 }) },
        // The horns.
        { origin: [-4, 23, -17], size: [8, 2, 3], mat: 'horn' },
        ...hornArc([[5, 24, -15.5], [7, 25, -15.5], [8.7, 26.8, -15.5], [9.8, 29.2, -15.8], [10.2, 32, -16.2], [9.8, 34.8, -16.6], [8.8, 37.2, -17], [7.6, 39, -17.2]], { size: [3, 3, 3, 3, 2, 2, 2, 1] }),
      ],
    },
    { name: 'ear_l', parent: 'head', pivot: [3, 22, -16.5], rotation: [0, 0, -20], cubes: [{ origin: [3, 21.5, -17], size: [3, 1, 2], mat: 'face' }] },
    { name: 'ear_r', parent: 'head', pivot: [-3, 22, -16.5], rotation: [0, 0, 20], cubes: [{ origin: [-6, 21.5, -17], size: [3, 1, 2], mat: 'face' }] },
    { name: 'tail', parent: 'body', pivot: [0, 22, 11], rotation: [15, 0, 0], cubes: [{ origin: [-0.5, 10, 10.5], size: [1, 12, 1], mat: 'hide' }, { origin: [-1, 7, 10], size: [2, 3, 2], mat: 'tuft' }] },
    ...legs4({ x: 6, front: -10, back: 7, w: 3, d: 3, h: 13, foot: 2, mat: 'leg', footMat: 'hoof' }),
  ],
};

const ANKOLE = '#8a3a1e';
export const ankole = {
  id: 'ankole_cow',
  name: 'Ankole Cow',
  kind: 'companion',
  size: [1.1, 1.8],
  scale: 1.15,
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
    hide: {
      base: ANKOLE,
      layers: [
        // White patches on the flanks and the belly.
        patches('#f0e8d8', { size: 6, line: 0.45, vary: 0, seed: 17, where: all(bone('body'), ({ p }) => p[1] < 18) }),
        underside('#a85a34', { y: 13, where: bone('body', 'neck') }),
        mottle(0.1),
        fur(0.07),
      ],
    },
    face: { base: '#7a321a', layers: [region('#f0e8d8', all(face('front'), ({ i, fw }) => Math.abs(i - (fw - 1) / 2) < 1)), fur(0.06)] },
    muzzle: { base: '#4a2a1a', layers: [mottle(0.1)] },
    udder: '#e0a090',
    tuft: { base: '#2a1a10', layers: [fur(0.15)] },
    leg: { base: ANKOLE, layers: [fur(0.08), region('#f0e8d8', ({ p }) => p[1] < 7)] },
    hoof: '#2a2018',
    // Pale horns, darkening to the tips.
    horn: { base: '#ece4d0', layers: [gradient('#b8a888', { axis: 1, from: 30, to: 35 }), region('#3a2a1a', ({ p }) => p[1] > 37), fur(0.03)] },
  },
  anims: quadruped(cowModel, { neck: 'neck', grazes: true, swing: 22, walkLength: 1.4, runLength: 0.8 }),
};

// ---------------------------------------------------------------- Goat

const goatModel = caprid({
  bodyW: 7, bodyH: 7, bodyL: 13, legH: 9, legW: 2, neckW: 4, neckH: 6, headW: 4, headH: 4, headD: 5,
  earL: 2, tail: 3, beard: 2,
  // Short horns sweeping back.
  horns: ({ top, back }) => hornArc([[1.2, top + 0.5, back - 2.5], [1.2, top + 1.3, back - 1.8], [1.3, top + 2, back - 1], [1.4, top + 2.4, back - 0.2], [1.5, top + 2.3, back + 0.6]], { size: [2, 1, 1, 1, 1] }),
});
export const goat = {
  id: 'goat',
  name: 'Village Goat',
  kind: 'companion',
  size: [0.7, 1.0],
  scale: 1.0,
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
    hide: { base: '#f0ece4', layers: [patches('#5a3a22', { size: 4, line: 0.4, vary: 0.2, seed: 9, where: bone('body', 'neck') }), fur(0.1)] },
    face: { base: '#5a3a22', layers: [region('#f0ece4', all(face('front', 'top'), ({ i, fw }) => Math.abs(i - (fw - 1) / 2) < 1)), fur(0.06)] },
    muzzle: { base: '#d8c8b8', layers: [mottle(0.1)] },
    beard: { base: '#e8e0d0', layers: [fur(0.15)] },
    ear: { base: '#5a3a22', layers: [region('#d8a8a0', face('bottom'))] },
    tail: '#5a3a22',
    horn: '#8a7a68',
    hoof: '#3a3028',
  },
  anims: quadruped(goatModel, { neck: 'neck', grazes: true, swing: 28, walkLength: 0.9, runLength: 0.5 }),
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
