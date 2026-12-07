// Headwear you can wear: the lion-mane headdress of a warrior who has faced a lion, the
// beaded headband with its ostrich feather, and the explorer's safari hat. They are
// head armour, and the people of the add-on wear the same cubes
// (src/creatures/people.mjs). Each is a small 3D model around a head in Bedrock player
// pixels: the head is the box x -4..4, y top-8..top, z -4..4, facing -z.
//
// Bedrock wears the model as an attachable bound to the player's head bone
// (tools/build.mjs); Java draws the same cubes as the item's model when it is on
// someone's head (tools/java.mjs converts them to block-model elements).
import { fur, mottle, region } from './lib/texture.mjs';

/** The lion-mane headdress (olawaru): a ring of thick mane round the face, a beaded band over the brow. */
export function lionMane(top, { mat = 'mane', band = 'beads' } = {}) {
  return [
    { origin: [-5.5, top - 1, -3], size: [11, 4, 8], mat },
    { origin: [-6, top - 8, -2], size: [2, 9, 7], mat },
    { origin: [4, top - 8, -2], size: [2, 9, 7], mat },
    { origin: [-5, top - 10, 4], size: [10, 11, 2], mat },
    { origin: [-3, top + 3, -2], size: [6, 2, 6], mat },
    { origin: [-4.5, top - 2, -4.6], size: [9, 1, 1], mat: band },
  ];
}

/** A beaded headband with a disc on the brow and an ostrich feather standing at the back. */
export function beadedHeadband(top, { mat = 'beads', feather = 'feather' } = {}) {
  return [
    { origin: [-4.5, top - 3, -4.5], size: [9, 2, 9], mat },
    { origin: [-1.5, top - 4, -4.8], size: [3, 3, 1], mat: 'disc' },
    { origin: [-5, top - 9, -0.5], size: [1, 6, 1], mat },
    { origin: [4, top - 9, -0.5], size: [1, 6, 1], mat },
    { origin: [-0.5, top - 2, 4], size: [1, 8, 1], mat: feather },
    { origin: [-1, top + 4, 4.5], size: [2, 4, 1], mat: feather },
  ];
}

/** The safari hat: a stiff khaki dome with a brim all round and a dark band. */
export function safariHat(top, { mat = 'hat', band = 'band' } = {}) {
  return [
    { origin: [-6, top - 1, -6], size: [12, 1, 12], mat },
    { origin: [-4.5, top, -4.5], size: [9, 2, 9], mat },
    { origin: [-4.5, top - 1, -4.5], size: [9, 1, 9], mat: band, inflate: 0.1 },
    { origin: [-3.5, top + 2, -3.5], size: [7, 2, 7], mat },
    { origin: [-2, top + 4, -2], size: [4, 1, 4], mat },
  ];
}

const TOP = 32;
const head = (cubes) => ({ bones: [{ name: 'head', pivot: [0, 24, 0], cubes }] });

export const BEADS = { base: '#f4f0e4', layers: [region('#c8261c', ({ p }) => Math.floor(p[0] + 64) % 4 === 0), region('#2a5ab8', ({ p }) => Math.floor(p[0] + 64) % 4 === 2), region('#e8c020', ({ p }) => Math.floor(p[1] * 2) % 3 === 0)] };

export const LION_MANE_MATERIALS = {
  mane: { base: '#8a5a24', layers: [fur(0.25), mottle(0.15), region('#3a2410', ({ p }) => p[1] > 30 && Math.floor(p[0] * 3) % 4 === 0)] },
  beads: BEADS,
};
export const BEADED_MATERIALS = {
  beads: BEADS,
  disc: { base: '#e8c020', layers: [region('#c8261c', ({ i, j }) => i === 1 && j === 1)] },
  feather: { base: '#f4f0e4', layers: [region('#1a1a1a', ({ p }) => p[1] > 36)] },
};
export const SAFARI_MATERIALS = {
  hat: { base: '#c8b888', layers: [mottle(0.06)] },
  band: '#5a3a22',
};

export const HELMETS = {
  lion_mane_headdress: { name: 'Lion-Mane Headdress', armor: 3, model: head(lionMane(TOP)), materials: LION_MANE_MATERIALS },
  beaded_headband: { name: 'Beaded Headband', armor: 1, model: head(beadedHeadband(TOP)), materials: BEADED_MATERIALS },
  safari_hat: { name: 'Safari Hat', armor: 2, model: head(safariHat(TOP)), materials: SAFARI_MATERIALS },
};
