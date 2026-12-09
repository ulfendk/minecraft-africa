// The locust swarm: a rare plague that drifts across the savanna by day, strips the crops
// and the grass beneath it, and buzzes so loud you hear it coming. A thing, not a being:
// scripts/tricks.js flies it on Bedrock, LocustSwarm.java on Java.
import { swarmAnims } from './lib/anim.mjs';
import { mottle } from './lib/texture.mjs';

/** A small seeded random generator, so the cloud looks the same every build. */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

// Four flocks of locusts, each a loose ball of two-pixel insects, that buzz about separately.
const R = rng(7);
const FLOCKS = 6;
const PER_FLOCK = 34;
const flocks = [...Array(FLOCKS).keys()].map((f) => {
  const centre = [Math.round((R() - 0.5) * 20), 12 + Math.round(R() * 8), Math.round((R() - 0.5) * 20)];
  const cubes = [...Array(PER_FLOCK).keys()].map(() => {
    // A point in a squashed ball around the flock's centre.
    const a = R() * Math.PI * 2, r = 2 + R() * 10, y = (R() - 0.5) * 10;
    const x = Math.round(centre[0] + Math.cos(a) * r), z = Math.round(centre[2] + Math.sin(a) * r);
    const along = R() < 0.5;
    return { origin: [x, Math.round(centre[1] + y), z], size: along ? [2, 1, 1] : [1, 1, 2], mat: R() < 0.3 ? 'wing' : 'locust' };
  });
  return { name: `flock${f}`, parent: 'cloud', pivot: centre, cubes };
});

const model = {
  bones: [
    { name: 'root', pivot: [0, 0, 0] },
    { name: 'cloud', parent: 'root', pivot: [0, 16, 0] },
    ...flocks,
  ],
};

const anims = swarmAnims(flocks.map((f) => f.name));

export const SWARM_THING = {
  id: 'locust_swarm',
  name: 'Locust Swarm',
  size: [2.5, 1.6],
  scale: 1.5,
  health: 20,
  model,
  materials: {
    locust: { base: '#5e5a24', layers: [mottle(0.3, { scale: 1 })] },
    wing: { base: '#9a8a4a', layers: [mottle(0.2, { scale: 1 })] },
  },
  anims,
};

/**
 * When and how the swarms come. Checked every `every` seconds by day for each player in a
 * warm, dry place (savanna, desert, badlands); a swarm comes with chance 1 in `chance`, and
 * then not again for that player for `cooldown` minutes. It appears `near`..`far` blocks
 * away, drifts at `speed` blocks a second roughly towards the player, `height` blocks over
 * the ground, and lasts `life` seconds. Every second it eats `bites` blocks within `radius`:
 * crops and grass go, grass blocks turn to dirt now and then, leaves are stripped. Players
 * inside it go hungry. Hit it (`health` hits' worth) or set it alight to scatter it.
 */
export const SWARM = {
  id: 'locust_swarm',
  every: 30, chance: 150, cooldown: 30,
  biomes: ['savanna', 'desert', 'badlands', 'mesa'],
  near: 24, far: 40,
  speed: 2.5, height: 3, life: 150,
  radius: 3, bites: 6,
  hunger: 4,
};
