// The boats of the rivers, the lakes and the coast: the dugout canoe, paddled, and the
// dhow of the Swahili coast with its great lateen sail. (There are no banners.) Models
// are in Bedrock pixels facing -z; a boat's origin is its waterline, in the middle.
import { shipAnims } from './lib/anim.mjs';
import { hex, mottle, region, shade } from './lib/texture.mjs';

// ---------------------------------------------------------------- boats

const CEDAR = '#8a5a32', CEDAR_DARK = '#5a3a1e';
const REED = '#b8a050', REED_DARK = '#7a6a2a';

/**
 * A hull: long and low, rising at both ends. `head` decides the ends: 'papyrus' (bundles
 * of reeds curling up), 'lotus' (a tall post ending in an open flower) or 'plain' (a
 * raked stem, the canoe and the dhow).
 * `cabin`: the barge's kiosk amidships, a canopy on gilt columns. `oars`: oars along
 * both sides. `mast`: { h, w, sail, z, lateen }. All sizes in pixels.
 */
function boatModel({ L, W, draft, deck, rise = 6, head = 'plain', oars = 0, mast = null, cargo = false, cabin = false }) {
  const E = 12; // the tapering ends
  const steps = 4, seg = E / steps;
  const hull = [
    { origin: [-W / 2, -draft, -L / 2 + E], size: [W, draft + deck, L - 2 * E], mat: 'hull' },
    { origin: [-W / 2 + 1, deck - 0.5, -L / 2 + 4], size: [W - 2, 0, L - 8], mat: 'deck' },
    { origin: [-W / 2, deck, -L / 2 + E], size: [1, 1, L - 2 * E], mat: 'rail' },
    { origin: [W / 2 - 1, deck, -L / 2 + E], size: [1, 1, L - 2 * E], mat: 'rail' },
  ];
  // The ends narrow and rise.
  for (let k = 0; k < steps; k++) {
    const w = W - 2 * Math.round(((k + 1) * (W - 2)) / (2 * steps + 1));
    const bottom = -draft + k + 1, top = deck + Math.round((k + 1) * (rise / steps));
    const size = [w, top - bottom, seg];
    hull.push({ origin: [-w / 2, bottom, -L / 2 + E - (k + 1) * seg], size, mat: 'hull' });
    hull.push({ origin: [-w / 2, bottom, L / 2 - E + k * seg], size, mat: 'hull' });
  }
  const end = deck + rise;
  const bones = [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'hull', parent: 'root', pivot: [0, 0, 0], cubes: hull },
  ];
  const ends = [];
  for (const dir of [-1, 1]) {
    const z = (o) => (dir < 0 ? -L / 2 - o : L / 2 + o);
    const box = (x, y, o, w, h, d, mat) => ({ origin: [x, y, dir < 0 ? z(o) - d : z(o)], size: [w, h, d], mat });
    if (head === 'papyrus') {
      // Reed bundles sweeping up and curling back in.
      ends.push(box(-2, end - 3, 0, 4, 5, 3, 'stem'), box(-1.5, end + 1, 2, 3, 4, 2, 'stem'), box(-1.5, end + 4, 3, 3, 4, 2, 'stem'), box(-1, end + 8, 2, 2, 2, 2, 'stem'), box(-1, end + 8, 0, 2, 2, 2, 'band'));
    } else if (head === 'lotus') {
      // A tall post leaning out, then an open lotus flower facing inwards.
      ends.push(box(-1.5, end - 4, 0, 3, 7, 3, 'stem'), box(-1.5, end + 2, 2, 3, 6, 3, 'stem'), box(-1.5, end + 7, 3, 3, 6, 3, 'stem'));
      ends.push(box(-1, end + 3, 2.5, 2, 1, 2, 'band'), box(-1, end + 9, 3.5, 2, 1, 2, 'band'));
      ends.push(box(-3, end + 12, 1, 6, 3, 6, 'lotus'), box(-2, end + 15, 0, 1, 3, 2, 'lotus'), box(1, end + 15, 0, 1, 3, 2, 'lotus'), box(-0.5, end + 15, 2, 1, 4, 2, 'petal'));
    } else {
      ends.push(box(-1, end - 3, 0, 2, 5, 2, 'stem'), box(-1, end + 1, 1, 2, 3, 2, 'stem'));
    }
  }
  bones.push({ name: 'ends', parent: 'hull', pivot: [0, 0, 0], cubes: ends });


  // Oars: each side's oars are one bone, so they pull together.
  if (oars) {
    for (const side of [-1, 1]) {
      const name = side > 0 ? 'oar_l' : 'oar_r';
      const cubes = [];
      const len = Math.round(W * 0.9) + 4;
      for (let k = 0; k < oars; k++) {
        const zz = oars === 1 ? 0 : Math.round(-L / 2 + E + 4 + ((L - 2 * E - 8) * k) / (oars - 1));
        cubes.push({ origin: [side > 0 ? W / 2 : -W / 2 - len, deck - 1, zz - 0.5], size: [len, 1, 1], mat: 'oar' });
        cubes.push({ origin: [side > 0 ? W / 2 + len - 4 : -W / 2 - len, deck - 1.5, zz - 1], size: [4, 2, 2], mat: 'blade' });
      }
      bones.push({ name, parent: 'hull', pivot: [side * (W / 2), deck - 0.5, 0], rotation: [0, 0, side * 22], cubes });
    }
  }

  // Cargo amidships: jars and sacks of the coast trade.
  if (cargo) {
    bones.push({
      name: 'cargo', parent: 'hull', pivot: [0, deck, 0],
      cubes: [
        { origin: [-6, deck, 6], size: [3, 5, 3], mat: 'jar' },
        { origin: [-2, deck, 6], size: [3, 5, 3], mat: 'jar' },
        { origin: [-6, deck, 10], size: [3, 5, 3], mat: 'jar' },
        { origin: [2, deck, 5], size: [5, 3, 7], mat: 'bale' },
        { origin: [-4, deck, -14], size: [8, 4, 6], mat: 'bale' },
      ],
    });
  }

  // The kiosk: a canopy on four gilt columns over a seat at the stern.
  if (cabin) {
    const { z, w, l, h } = cabin;
    const cubes = [];
    for (const [x, zz] of [[-w / 2, z], [w / 2 - 1, z], [-w / 2, z + l - 1], [w / 2 - 1, z + l - 1]]) cubes.push({ origin: [x, deck, zz], size: [1, h, 1], mat: 'gilt' });
    cubes.push({ origin: [-w / 2 - 1, deck + h, z - 1], size: [w + 2, 1, l + 2], mat: 'canopy' });
    cubes.push({ origin: [-w / 2, deck + h - 2, z], size: [w, 2, 0], mat: 'canopy' });
    cubes.push({ origin: [-w / 2 + 1, deck, z + 1], size: [w - 2, 3, l - 2], mat: 'throne' });
    bones.push({ name: 'cabin', parent: 'hull', pivot: [0, deck, z], cubes });
  }

  // One mast. A tall square sail on two yards, or a lateen sail on a long slanting yard.
  const sails = [];
  if (mast) {
    const { h, w, sail, z = 0, lateen = false } = mast;
    if (lateen) {
      // The yard leans aft from low at the bow to high over the stern; the sail is the
      // triangle under it, its foot along the deck.
      const yard = [];
      for (let k = 0; k < 8; k++) yard.push({ origin: [-0.5, deck + h - 14 + k * 3, z - 14 + k * 4], size: [1, 3, 4], mat: 'mast' });
      bones.push({
        name: 'mast1', parent: 'hull', pivot: [0, deck, z],
        cubes: [{ origin: [-1, deck - 1, z - 1], size: [2, h - 4, 2], mat: 'mast' }, ...yard],
      });
      const cloth = [];
      for (let k = 0; k < 8; k++) {
        const top = deck + h - 14 + k * 3, bottom = deck + 3;
        const zz = z - 14 + k * 4;
        if (top - bottom > 0) cloth.push({ origin: [0, bottom, zz], size: [0, top - bottom, 4], mat: 'sail' });
      }
      sails.push('sail1_1');
      bones.push({ name: 'sail1_1', parent: 'mast1', pivot: [0, deck + h, z], cubes: cloth });
    } else {
      bones.push({
        name: 'mast1', parent: 'hull', pivot: [0, deck, z],
        cubes: [
          { origin: [-1, deck - 1, z - 1], size: [2, h + 1, 2], mat: 'mast' },
          { origin: [-w / 2, deck + h - 2, z - 0.5], size: [w, 1, 1], mat: 'mast' },
          { origin: [-w / 2 + 2, deck + h - 3 - sail, z - 0.5], size: [w - 4, 1, 1], mat: 'mast' },
          { origin: [-1, deck + h, z - 1], size: [2, 2, 2], mat: 'gilt' },
        ],
      });
      sails.push('sail1_1');
      bones.push({
        name: 'sail1_1', parent: 'mast1', pivot: [0, deck + h - 2, z],
        cubes: [{ origin: [-w / 2 + 1, deck + h - 2 - sail, z + 0.5], size: [w - 2, sail, 1], mat: 'sail' }],
      });
    }
  }
  return { model: { bones }, sails };
}

/** The materials every boat shares. `sail`: [canvas, stripe]; `paint`: the band along the hull. */
function boatMaterials({ paint, sail, deck, hull = CEDAR, stem = CEDAR, reeds = false }) {
  const [canvas, stripe] = sail;
  const lashing = (c, { p, face }) => (face !== 'top' && face !== 'bottom' && Math.round(p[2]) % 5 === 0 ? hex(REED_DARK) : c);
  return {
    hull: reeds
      ? { base: REED, layers: [mottle(0.1), region(REED_DARK, ({ p, face }) => face !== 'front' && face !== 'back' && Math.round(p[1] * 2) % 3 === 0), lashing] }
      : { base: hull, layers: [mottle(0.08), region(CEDAR_DARK, ({ p, face }) => face !== 'top' && face !== 'bottom' && Math.round(p[1] * 2) % 4 === 0), region(paint, ({ p, face }) => face !== 'top' && face !== 'bottom' && p[1] >= 1 && p[1] < 2.5), region('#241a12', ({ p }) => p[1] < -1)] },
    deck: { base: deck, layers: [mottle(0.08), region(shade(hex(deck), 0.78), ({ p }) => Math.round(p[0]) % 3 === 0)] },
    rail: { base: reeds ? REED_DARK : CEDAR_DARK, layers: [mottle(0.08)] },
    stem: reeds ? { base: REED, layers: [mottle(0.1), region(REED_DARK, ({ p }) => Math.round(p[1]) % 2 === 0)] } : { base: stem, layers: [mottle(0.1), region('#3a2414', ({ p }) => Math.round(p[1]) % 4 === 0)] },
    band: { base: paint, layers: [mottle(0.05)] },
    lotus: { base: '#2a8a6a', layers: [region('#e8b830', ({ p }) => Math.round(p[1]) % 2 === 0)] },
    petal: '#f4f0e4',
    eye: { base: '#f4f0e4', shading: 0, layers: [region('#141418', ({ i, j, fw }) => j === 0 || i === Math.floor(fw / 2))] },
    gilt: { base: '#e0b030', layers: [mottle(0.1)] },
    canopy: { base: '#f4f0e4', layers: [region('#1f3f8a', ({ p }) => Math.floor((p[0] + 64) / 2) % 2 === 0), region('#e8b830', ({ j }) => j === 0)] },
    throne: { base: '#e0b030', layers: [region('#1f3f8a', ({ p }) => Math.round(p[1]) % 2 === 0)] },
    mast: { base: '#7a5230', layers: [mottle(0.1)] },
    sail: { base: canvas, shading: 0.05, layers: [mottle(0.05, { scale: 4 }), region(stripe, ({ p }) => Math.floor((p[0] + p[2] + 64) / 3) % 2 === 0)] },
    oar: { base: '#a07448', layers: [mottle(0.08)] },
    blade: { base: paint, layers: [mottle(0.08)] },
    jar: { base: '#b8683a', layers: [mottle(0.08), region('#f0e0c0', ({ p }) => Math.round(p[1] * 2) % 6 === 1)] },
    bale: { base: '#e8e0c8', layers: [mottle(0.1), region('#8a6a3a', ({ p }) => Math.round(p[2]) % 4 === 0)] },
  };
}

/**
 * A boat. `sea` holds the numbers for the shared water model (src/lib/sea.mjs):
 * top speed (blocks/tick), how fast it gets there, how fast it turns (degrees/tick),
 * and whether it is rowed (no wind) or sailed.
 */
function boat(o) {
  const built = boatModel(o.hull);
  const k = o.scale / 16;
  const blocks = (v) => Math.round(v * k * 1000) / 1000;
  return {
    id: o.id,
    name: o.name,
    scale: o.scale,
    size: o.size,
    health: o.health,
    sea: o.sea,
    // Seats in blocks from the entity's origin (the first is the helm).
    seats: o.seats.map(([x, y, z]) => [blocks(x), blocks(y), blocks(z)]),
    // How far the hull reaches fore and aft of the middle, the ends included (blocks).
    reach: blocks(o.hull.L / 2 + 3),
    model: built.model,
    materials: boatMaterials(o.paint),
    anims: o.sea.rowed
      ? { ...shipAnims({ sails: [], flag: 0 }), sail: rowing() }
      : shipAnims({ sails: built.sails, flag: 0 }),
  };
}

function rowing() {
  const keys = (side) => {
    const out = {};
    for (let i = 0; i <= 8; i++) {
      const p = i / 8, a = Math.sin(p * Math.PI * 2);
      out[(p * 1.2).toFixed(2)] = [0, side * 30 * a, side * (22 + 12 * Math.cos(p * Math.PI * 2))].map((n) => Math.round(n * 100) / 100);
    }
    return out;
  };
  return { loop: true, animation_length: 1.2, bones: { oar_l: { rotation: keys(1) }, oar_r: { rotation: keys(-1) } } };
}

export const canoe = boat({
  id: 'dugout_canoe',
  name: 'Dugout Canoe',
  scale: 1,
  size: [1.4, 0.7],
  health: 40,
  sea: { top: 0.26, accel: 0.03, turn: 3.6, rowed: true, reverse: 0.5 },
  hull: { L: 40, W: 10, draft: 3, deck: 4, rise: 3, head: 'plain', oars: 1 },
  seats: [[0, 3, 8], [0, 3, -6]],
  paint: { paint: '#5a3a1e', sail: ['#e8e0c8', '#e8e0c8'], deck: '#7a5230', hull: '#6a4426', stem: '#6a4426' },
});

export const dhow = boat({
  id: 'dhow',
  name: 'Dhow',
  scale: 2,
  size: [2.6, 1.6],
  health: 160,
  sea: { top: 0.46, accel: 0.014, turn: 2.2, rowed: false, reverse: 0.08 },
  hull: { L: 60, W: 18, draft: 4, deck: 5, rise: 7, head: 'plain', cargo: true, mast: { h: 32, w: 0, sail: 0, z: -4, lateen: true } },
  seats: [[0, 6, 22], [4, 6, 12], [-4, 6, -4], [0, 6, -20]],
  paint: { paint: '#f0ead8', sail: ['#f0ead8', '#e8dcc0'], deck: '#a07448', hull: '#7a4a26', stem: '#7a4a26' },
});

export const SHIPS = [canoe, dhow];

/** No banners in this add-on (the machinery stays for the boats and the cart). */
export const FLAGS = [];

/** Everything here that has a model, for the build. */
export const MACHINES = [...SHIPS, ...FLAGS];
