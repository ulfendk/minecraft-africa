// The shields of the savanna: tall ovals of rawhide over a wooden spine, painted in the
// warriors' colours. One design function paints them everywhere - the shield you carry
// (its icon and its 3D model in your hand), the shields on the warriors' arms and the
// ones hanging on the walls of the huts - so they all agree.
//
// A design gives the colour at (u, v) on the face: v runs from -1 (the foot) to 1 (the
// top), u to the right; the shield is SHIELD_WIDTH across either side of the middle,
// and (0, 0) is the boss (the grip of the spine, here a knot of hide).
import { PNG } from 'pngjs';

import { hex } from './lib/texture.mjs';

const RIM = '#4a2e18';
const BOSS = '#6a4426';
const BOSS_HI = '#8a6036';

/** Half the shield's width, as a share of its half height. */
export const SHIELD_WIDTH = 0.6;

/** Half the width of the oval shield at height v (0 outside it). */
export function shieldHalfWidth(v) {
  if (v < -1 || v > 1) return 0;
  return SHIELD_WIDTH * Math.sqrt(Math.max(0, 1 - v * v));
}

/** How far out (u, v) is: 0 at the middle, 1 at the edge, more outside. */
export function shieldEdge(u, v) {
  return Math.hypot(u / SHIELD_WIDTH, v);
}

const dist = (u, v, cu, cv) => Math.hypot(u - cu, v - cv);

/** The painted designs (without rim and boss). */
export const SHIELD_DESIGNS = {
  // Plain cowhide: white with brown patches.
  cowhide: (u, v) => {
    const spot = [[0.3, 0.5, 0.22], [-0.25, -0.2, 0.25], [0.2, -0.6, 0.18], [-0.35, 0.65, 0.14], [0.45, 0.05, 0.12]].some(([cu, cv, r]) => dist(u, v, cu, cv) < r + 0.05 * Math.sin(u * 17 + v * 11));
    return spot ? '#6a3e22' : '#ece2cc';
  },
  // The Maasai shield: white, a black stripe down the middle, red half-moons either side
  // edged in black, and red bands at the top and the foot.
  maasai: (u, v) => {
    if (Math.abs(u) < 0.05) return '#141210';
    if (Math.abs(v) > 0.72) return Math.abs(v) > 0.8 ? '#c8261c' : '#141210';
    const moon = dist(Math.abs(u), v, 0.05, 0) - 0.42;
    if (Math.abs(u) > 0.08 && moon < 0 && moon > -0.08) return '#141210';
    if (Math.abs(u) > 0.08 && moon < -0.08 && moon > -0.24) return '#c8261c';
    if (Math.abs(u) > 0.3 && Math.abs(Math.abs(v) - 0.5) < 0.04) return '#141210';
    return '#f0ece0';
  },
  // A warrior's shield: red, with white and black chevrons up the middle.
  warrior: (u, v) => {
    const k = (v + Math.abs(u) * 1.2 + 2) * 4;
    if (Math.abs(u) < 0.32) return Math.floor(k) % 3 === 0 ? '#141210' : Math.floor(k) % 3 === 1 ? '#f0ece0' : '#c8261c';
    return Math.abs(u) > 0.48 && Math.floor((v + 1) * 6) % 2 === 0 ? '#141210' : '#b02018';
  },
  // An Nguni shield: black-and-white hide, with a strip of hide threaded up the middle.
  nguni: (u, v) => {
    if (Math.abs(u) < 0.08) return Math.floor((v + 1) * 8) % 2 === 0 ? '#f0ece0' : '#3a2414';
    const spot = [[0.3, 0.5, 0.26], [-0.28, -0.2, 0.3], [0.25, -0.6, 0.2], [-0.3, 0.62, 0.18]].some(([cu, cv, r]) => dist(u, v, cu, cv) < r + 0.06 * Math.sin(u * 13 + v * 9));
    return spot ? '#161414' : '#f4f0e8';
  },
};

/** The whole face: rim, boss and the painted design. */
export function shieldColor(design, u, v) {
  if (shieldEdge(u, v) > 0.88) return RIM;
  const r = Math.hypot(u, v);
  if (r < 0.14) return u + v > 0.08 ? BOSS_HI : BOSS;
  return SHIELD_DESIGNS[design](u, v);
}

/**
 * A texture layer painting a design on the front (and back) of shield cubes centred
 * at (cx, cy) with half height r pixels, facing -z (the front of a model).
 */
export const shieldLayer = (design, { cx, cy, r, axis = 'z' }) => (c, { p, face }) => {
  const sideways = axis === 'x';
  const front = sideways ? face === 'left' || face === 'right' : face === 'front' || face === 'back';
  if (!front) return hex(RIM);
  const u = sideways ? (p[2] - cx) / r : (p[0] - cx) / r;
  return hex(shieldColor(design, u, (p[1] - cy) / r));
};

/**
 * A shield made of cubes: rows of the round-topped shape, `r` pixels up and down from
 * the middle, one pixel thick, standing in the x-y plane at z, with the boss standing
 * out in front.
 */
export function shieldCubes({ cx, cy, at, r, mat = 'shield', boss = 'boss', out = -1, thick = 1 }) {
  const cubes = [];
  for (let k = -r; k < r; k++) {
    const half = Math.round(r * shieldHalfWidth((k + 0.5) / r));
    if (!half) continue;
    cubes.push({ origin: [cx - half, cy + k, at], size: [2 * half, 1, thick], mat });
  }
  const b = Math.max(1, Math.round(r / 4));
  cubes.push({ origin: [cx - b / 2, cy - b / 2, out < 0 ? at - 1 : at + thick], size: [b, b, 1], mat: boss });
  return cubes;
}

/** The materials a shield's cubes need, painted with `design`. */
export function shieldMaterials(design, geometry, { mat = 'shield', boss = 'boss' } = {}) {
  return {
    [mat]: { base: RIM, shading: 0.04, layers: [shieldLayer(design, geometry)] },
    [boss]: { base: BOSS, layers: [(c, { face }) => hex(face === 'front' || face === 'top' || face === 'left' ? BOSS_HI : BOSS)] },
  };
}

/** A 16 x 16 painting of a shield (the item icon, and the wall shield's texture). */
export function shieldPicture(design, { size = 16, margin = 0.5 } = {}) {
  const png = new PNG({ width: size, height: size });
  png.data.fill(0);
  const R = size / 2 - margin;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5 - size / 2) / R, v = (size / 2 - y - 0.5) / R;
      if (shieldEdge(u, v) > 1) continue;
      png.data.set(hex(shieldColor(design, u, v)), (y * size + x) * 4);
    }
  return PNG.sync.write(png);
}

/**
 * Numbers for blocking, both editions. Players block hits from the front while they
 * hold a shield up (Java: use it; Bedrock: sneak with it in either hand); a guard
 * with a shield turns a hit from the front aside now and then.
 */
export const BLOCKING = {
  // How wide "the front" is: degrees either side of where you face.
  arc: 100,
  // The chance a guard's shield takes a blow from the front.
  mobChance: 0.4,
  durability: 336,
  // A blocked blow wears the shield by this much per point of damage (at least 1).
  wear: 1,
};

export const SHIELD_NAMES = {
  cowhide: ['Cowhide Shield', 'Kohudsskjold'],
  maasai: ['Maasai Shield', 'Masaiskjold'],
  warrior: ["Warrior's Shield", 'Krigerskjold'],
  nguni: ['Nguni Shield', 'Nguniskjold'],
};

/** Shields you can carry: the cowhide one, and the painted ones (a cowhide shield and dye). */
export const SHIELDS = Object.keys(SHIELD_NAMES).map((design) => ({ id: `${design}_shield`, design }));
