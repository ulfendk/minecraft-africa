// The ox cart: a two-wheeled wooden cart drawn by a pair of humped zebu oxen (part of its
// model), with a load of hay behind the driver's bench. It runs on the ground: climb in,
// and the driver steers it with the movement keys and where they look (Bedrock: the
// entity's own ground controls; Java: Chariot.java).
import { horn } from './lib/giant.mjs';
import { legs4 } from './lib/parts.mjs';
import { fur, mottle, region, underside } from './lib/texture.mjs';

const r = (n) => Math.round(n * 100) / 100;

/** A zebu ox facing -z: a hump over the shoulders, a dewlap and short curved horns. */
function ox() {
  return [
    { name: 'body', parent: 'root', pivot: [0, 18, 0], cubes: [
      { origin: [-5, 12, -10], size: [10, 10, 20], mat: 'hide' },
      { origin: [-3, 22, -9], size: [6, 4, 6], mat: 'hide' },
      { origin: [-1, 9, -10], size: [2, 4, 5], mat: 'hide' },
    ] },
    {
      name: 'head', parent: 'body', pivot: [0, 20, -10],
      cubes: [
        { origin: [-3, 15, -16], size: [6, 7, 6], mat: 'hide', marks: [{ face: 'left', x: 2, y: 2, color: '#1a1410' }, { face: 'right', x: 3, y: 2, color: '#1a1410' }] },
        { origin: [-2.5, 14, -18], size: [5, 4, 2], mat: 'muzzle' },
        ...horn([2, 22, -13], 1, { segments: 3, size: 2, rise: 2, out: 1.5 }),
        ...horn([-2, 22, -13], -1, { segments: 3, size: 2, rise: 2, out: 1.5 }),
      ],
    },
    { name: 'tail', parent: 'body', pivot: [0, 21, 10], rotation: [15, 0, 0], cubes: [{ origin: [-0.5, 10, 9.5], size: [1, 11, 1], mat: 'hide' }] },
    ...legs4({ x: 5, front: -9, back: 6, w: 3, d: 3, h: 13, foot: 2, mat: 'leg', footMat: 'hoof', parent: 'body' }),
  ];
}

/** An ox of the team: moved to `[dx, 0, dz]`, its bones prefixed, the yoke on its neck. */
function harnessed(prefix, dx, dz) {
  const move = ([x, y, z]) => [x + dx, y, z + dz];
  return ox().map((b) => ({
    ...b,
    name: `${prefix}${b.name}`,
    parent: b.parent === 'root' ? 'chariot' : `${prefix}${b.parent}`,
    pivot: move(b.pivot),
    cubes: (b.cubes ?? []).map((c) => ({ ...c, origin: move(c.origin), ...(c.pivot ? { pivot: move(c.pivot) } : {}) })),
  }));
}

/** Wheels, bed, the bench and the hay, the pole and the yoke (the cart faces -z). */
function cartCubes() {
  const cubes = [];
  for (const x of [11, -13]) {
    cubes.push(
      // A big wheel: rim and hub, spokes in a cross.
      { origin: [x, 0, -7], size: [2, 2, 14], mat: 'wood' },
      { origin: [x, 14, -7], size: [2, 2, 14], mat: 'wood' },
      { origin: [x, 2, -9], size: [2, 12, 2], mat: 'wood' },
      { origin: [x, 2, 7], size: [2, 12, 2], mat: 'wood' },
      { origin: [x - 0.5, 7, -1], size: [3, 2, 2], mat: 'iron' },
      { origin: [x + 0.5, 2, -0.5], size: [1, 12, 1], mat: 'spoke' },
      { origin: [x + 0.5, 7.5, -7], size: [1, 1, 14], mat: 'spoke' },
    );
  }
  cubes.push(
    // The bed and its slatted sides.
    { origin: [-11, 8, -12], size: [22, 2, 24], mat: 'wood' },
    { origin: [-11, 10, -12], size: [2, 6, 24], mat: 'slat' },
    { origin: [9, 10, -12], size: [2, 6, 24], mat: 'slat' },
    { origin: [-11, 10, 10], size: [22, 6, 2], mat: 'slat' },
    // The driver's bench at the front, the hay behind.
    { origin: [-9, 13, -11], size: [18, 2, 5], mat: 'wood' },
    { origin: [-9, 10, -3], size: [18, 7, 12], mat: 'hay' },
    // The pole to the oxen, and the yoke.
    { origin: [-1, 9, -38], size: [2, 2, 27], mat: 'wood' },
    { origin: [-12, 24, -36], size: [24, 2, 2], mat: 'wood' },
  );
  return cubes;
}

const LEGS = ['leg_fl', 'leg_fr', 'leg_bl', 'leg_br'];
const TEAM = ['o1_', 'o2_'];

function swing(length, amp, offset, n = 8) {
  const out = {};
  for (let k = 0; k <= n; k++) out[r((k / n) * length).toFixed(2)] = [r(amp * Math.sin(((k / n) + offset) * Math.PI * 2)), 0, 0];
  return out;
}

export const chariot = {
  id: 'ox_cart',
  name: 'Ox Cart',
  size: [1.6, 1.2],
  health: 30,
  // Bedrock movement value (Java: the driving speed in Chariot.java, from rules.json).
  speed: 0.22,
  // Seats in blocks: the driver on the bench, a passenger on the hay.
  seats: [[0, 0.85, -0.5], [0, 1.0, 0.2]],
  model: {
    bones: [
      { name: 'root', pivot: [0, 0, 0] },
      { name: 'chariot', parent: 'root', pivot: [0, 0, 0], cubes: cartCubes() },
      ...harnessed('o1_', 6, -46),
      ...harnessed('o2_', -6, -46),
    ],
  },
  materials: {
    hide: { base: '#e8e0d0', layers: [fur(0.08), mottle(0.08), underside('#d0c4b0', { y: 14 })] },
    muzzle: { base: '#3a3028', layers: [mottle(0.1)] },
    horn: { base: '#d8ccb0', layers: [region('#3a3028', ({ p }) => p[1] > 26)] },
    leg: { base: '#ddd4c4', layers: [fur(0.08)] },
    hoof: '#3a3028',
    wood: { base: '#8a5a32', layers: [mottle(0.1)] },
    slat: { base: '#7a4e2a', layers: [mottle(0.1), region('#5a3a1e', ({ p }) => Math.round(p[2] + 64) % 4 === 0 || Math.round(p[0] + 64) % 4 === 0)] },
    spoke: { base: '#6a4426', layers: [mottle(0.1)] },
    iron: '#4a4a4e',
    hay: { base: '#d8b848', layers: [mottle(0.15), region('#b89830', ({ p }) => Math.round(p[1] * 2 + p[0]) % 3 === 0)] },
  },
  anims: {
    idle: {
      loop: true, animation_length: 4,
      bones: Object.fromEntries(TEAM.flatMap((t, k) => [
        [`${t}head`, { rotation: { '0.0': [0, 0, 0], [k ? '1.5' : '1.0']: [8, 0, 0], [k ? '2.5' : '2.0']: [0, 0, 0], '4.0': [0, 0, 0] } }],
        [`${t}tail`, { rotation: { '0.0': [15, 0, 0], '0.5': [15, 0, 15], '1.0': [15, 0, 0], '4.0': [15, 0, 0] } }],
      ])),
    },
    move: {
      loop: true, animation_length: 0.8,
      bones: {
        chariot: { rotation: { '0.0': [0, 0, -1], '0.4': [0, 0, 1], '0.8': [0, 0, -1] } },
        ...Object.fromEntries(TEAM.flatMap((t, k) => [
          ...LEGS.map((leg) => [`${t}${leg}`, { rotation: swing(0.8, leg[4] === 'f' ? 30 : -28, (leg.endsWith('r') ? 0.5 : 0) + k * 0.25) }]),
          [`${t}head`, { rotation: swing(0.8, 5, k * 0.25) }],
        ])),
      },
    },
  },
};
