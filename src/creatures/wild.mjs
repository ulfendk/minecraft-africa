// The tricksters and small wonders: the baboon troop and the chameleon. Bodies after Safari
// Animals (github.com/ulfendk/minecraft-safari-animals).
import { quadruped, thiefAnims } from '../lib/anim.mjs';
import { all, bone, face, legs4 } from '../lib/parts.mjs';
import { fur, mottle, region, stripes } from '../lib/texture.mjs';

// ---------------------------------------------------------------- olive baboon

const baboonModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, 10, 0],
      cubes: [
        { origin: [-3, 8, -6], size: [6, 7, 6], mat: 'fur' },
        { origin: [-3, 7, 0], size: [6, 6, 6], mat: 'fur' },
        // The shaggy cape over the shoulders.
        { origin: [-4, 12, -6], size: [8, 4, 4], mat: 'mane' },
        // The bare pink seat.
        { origin: [-2, 8, 5], size: [4, 3, 2], mat: 'seat' },
      ],
    },
    // The tail goes up, then breaks and hangs down: the baboon's crooked tail.
    { name: 'tail', parent: 'body', pivot: [0, 12, 6], rotation: [40, 0, 0], cubes: [{ origin: [0, 12, 6], size: [1, 1, 4], mat: 'fur' }] },
    { name: 'tail2', parent: 'tail', pivot: [0.5, 12.5, 10], rotation: [-110, 0, 0], cubes: [{ origin: [0, 12, 10], size: [1, 1, 6], mat: 'fur' }] },
    {
      name: 'head', parent: 'body', pivot: [0, 13, -6],
      cubes: [
        {
          origin: [-2, 11, -10], size: [4, 4, 4], mat: 'fur',
          marks: [{ face: 'front', x: 0, y: 1, w: 4, h: 3, color: '#4a3a34' }, { face: 'front', x: 0, y: 1, color: '#c88a2a' }, { face: 'front', x: 3, y: 1, color: '#c88a2a' }],
        },
        // Heavy brow and a long, bare, dog-like muzzle.
        { origin: [-2, 14, -11], size: [4, 1, 1], mat: 'brow' },
        { origin: [-1, 10, -15], size: [2, 2, 5], mat: 'face', marks: [{ face: 'front', x: 0, y: 0, w: 2, color: '#1e1512' }] },
        { origin: [-1, 12, -14], size: [2, 1, 4], mat: 'face' },
        { origin: [-2, 13, -8], size: [4, 2, 3], mat: 'mane' },
      ],
    },
    { name: 'jaw', parent: 'head', pivot: [0, 10, -10], cubes: [{ origin: [-1, 9, -14], size: [2, 1, 4], mat: 'face' }] },
    ...legs4({ x: 3, front: -5, back: 3, w: 2, h: 8, frontH: 9, foot: 0, mat: 'fur' }),
  ],
};

export const baboon = {
  id: 'baboon',
  name: 'Olive Baboon',
  kind: 'neutral',
  size: [0.7, 0.9],
  scale: 1.15,
  health: 14,
  speed: 0.3,
  attack: 3,
  followRange: 16,
  xp: 3,
  // Opens doors, snatches what you hold, raids chests and picks up what lies about:
  // `reach` (blocks) to a player's hand, `chests` (blocks) it looks for a chest or barrel,
  // `every` (seconds) between tricks, carries the loot `hold` seconds before dropping it,
  // takes at most `stack` items from a chest.
  opensDoors: true,
  thief: { reach: 2.5, chests: 12, every: 45, hold: [60, 120], stack: 8 },
  traits: { noFall: true },
  spawn: [{ biomes: ['savanna'], placement: 'day', weight: 5, group: [4, 7] }],
  loot: [],
  // Loud: they bark and scream all day long.
  sounds: { ambient: 'mob.fox.screech', hurt: 'mob.fox.hurt', death: 'mob.fox.death', step: 'mob.wolf.step', pitch: [1.2, 1.5], interval: 5 },
  egg: ['#7a6f4a', '#c98a8a'],
  model: baboonModel,
  materials: {
    fur: { base: '#7a6f4a', layers: [mottle(0.1, { scale: 3 }), fur(0.08)] },
    mane: { base: '#9a9068', layers: [mottle(0.1, { scale: 2 }), fur(0.14)] },
    face: { base: '#5a4640', layers: [region('#7a5e56', face('top')), fur(0.04)] },
    seat: { base: '#c98a8a', layers: [mottle(0.1)] },
    brow: '#3a2c26',
  },
  // It shows off its thieving: a snatch, a rummage in the chest, the troop's screech, and a
  // three-legged gallop with the loot clutched to its chest.
  anims: { ...quadruped(baboonModel, { tail: ['tail', 'tail2'], ears: [], swing: 30, walkLength: 0.8, runLength: 0.4 }), ...thiefAnims({ tails: ['tail'] }) },
};

// ---------------------------------------------------------------- chameleon

/** Skin in one colour scheme; the chameleon switches between them to match what it stands on. */
const skin = ([base, light, dark]) => ({
  base,
  layers: [
    // A pale stripe along each flank and darker diagonal bands.
    region(light, all(bone('body'), face('left', 'right'), ({ p }) => p[1] > 5 && p[1] < 6)),
    stripes(dark, { axis: 2, period: 3, width: 0.25, warp: 0.6, where: all(bone('body', 'tail', 'tail2', 'tail3'), face('left', 'right', 'top')) }),
    region(light, all(bone('body'), face('bottom'))),
    mottle(0.12, { scale: 1.5 }),
  ],
});
const GREEN = ['#5f9e3c', '#c9de6a', '#3d6e26'];
const BROWN = ['#7a5636', '#b08a5a', '#4e341e'];
const SAND = ['#c9b27a', '#ece0b4', '#9a8452'];

const chameleonModel = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, 6, 0],
      cubes: [
        // Tall, flattened body with a crest along the back.
        { origin: [-1, 4, -3], size: [2, 5, 7], mat: 'skin' },
        { origin: [-1, 9, -2], size: [2, 1, 5], mat: 'skin' },
      ],
    },
    {
      name: 'head', parent: 'body', pivot: [0, 7, -3],
      cubes: [
        { origin: [-1, 5, -7], size: [2, 4, 4], mat: 'skin', marks: [{ face: 'front', x: 0, y: 3, w: 2, color: '#2a2a1e' }] },
        // The casque: a helmet-like crest sweeping back over the neck.
        { origin: [-1, 9, -6], size: [2, 2, 3], mat: 'skin', rotation: [-20, 0, 0], pivot: [0, 9, -4.5] },
        // Turret eyes that swivel on their own.
        { origin: [1, 7, -6], size: [1, 2, 2], mat: 'skin', marks: [{ face: 'left', x: 0, y: 0, w: 2, h: 2, color: '#d8c84a' }, { face: 'left', x: 1, y: 1, color: '#0a0a08' }] },
        { origin: [-2, 7, -6], size: [1, 2, 2], mat: 'skin', marks: [{ face: 'right', x: 0, y: 0, w: 2, h: 2, color: '#d8c84a' }, { face: 'right', x: 0, y: 1, color: '#0a0a08' }] },
      ],
    },
    // The tongue, rolled up in the mouth until it shoots out.
    { name: 'tongue', parent: 'head', pivot: [0.5, 6.5, -6], cubes: [{ origin: [0, 6, -7], size: [1, 1, 1], mat: 'tongue' }] },
    // The prehensile tail, coiled into a spiral.
    { name: 'tail', parent: 'body', pivot: [0, 5.5, 4], cubes: [{ origin: [-1, 5, 4], size: [2, 1, 4], mat: 'skin' }] },
    { name: 'tail2', parent: 'tail', pivot: [0, 5.5, 8], rotation: [-100, 0, 0], cubes: [{ origin: [-1, 5, 8], size: [2, 1, 3], mat: 'skin' }] },
    { name: 'tail3', parent: 'tail2', pivot: [0, 5.5, 11], rotation: [-110, 0, 0], cubes: [{ origin: [-1, 5, 11], size: [2, 1, 2], mat: 'skin' }] },
    // Thin legs set wide, with clasping feet.
    ...legs4({ x: 2, front: -2, back: 2, w: 1, d: 1, h: 4, foot: 1, mat: 'skin', footMat: 'foot' }).map((b) => ({
      ...b, rotation: [0, 0, b.name.endsWith('l') ? -7 : 7],
    })),
  ],
};

/** Every few seconds the tongue shoots out after a fly and snaps back. */
const tongueFlick = { tongue: { scale: { '0.0': [1, 1, 1], '3.4': [1, 1, 1], '3.5': [1, 1, 10], '3.7': [1, 1, 10], '3.8': [1, 1, 1], '4.0': [1, 1, 1] } } };

export const chameleon = {
  id: 'chameleon',
  name: 'Chameleon',
  kind: 'passive',
  size: [0.4, 0.5],
  health: 6,
  speed: 0.1,
  xp: 1,
  traits: { noFall: true },
  // Takes on the colour of what it stands on: `skins` are the other textures (variant 1, 2...);
  // `camouflage` says which block ids (regular expressions) turn it to which variant.
  skins: { brown: { skin: skin(BROWN) }, sand: { skin: skin(SAND) } },
  camouflage: [
    { variant: 2, blocks: 'sand|sandstone|terracotta|red_sand' },
    { variant: 1, blocks: 'log|wood|dirt|podzol|mud|planks|stripped|mangrove_roots|coarse|baobab_bark|thatch|wattle' },
    { variant: 0, blocks: 'leaves|grass|vine|moss|azalea|bamboo|fern' },
  ],
  spawn: [
    { biomes: ['savanna'], placement: 'day', weight: 2, group: [1, 1] },
    { biomes: ['jungle'], placement: 'day', weight: 3, group: [1, 1] },
  ],
  loot: [],
  sounds: { ambient: 'mob.frog.ambient', hurt: 'mob.frog.hurt', death: 'mob.frog.death', step: 'mob.frog.step', pitch: [0.8, 0.9], interval: 30 },
  egg: ['#5f9e3c', '#c9de6a'],
  model: chameleonModel,
  materials: { skin: skin(GREEN), foot: '#3a3a2a', tongue: '#d87a8a' },
  anims: quadruped(chameleonModel, { tail: ['tail'], ears: [], swing: 25, sleepDrop: 2, legFold: 50, walkLength: 1.6, runLength: 1.0, idleExtra: tongueFlick }),
};

export const WILD = [baboon, chameleon];
