// The great stone blocks (src/blocks.mjs): each block shows its own corner of a great
// stone two blocks wide, high and deep, chosen from where it stands - so when one is
// placed, set its corner (the states qx, qy, qz) from its position.
import { system, world } from '@minecraft/server';
import { BIG } from './data.js';
import { NS, safely } from './util.js';

const parity = (n) => ((n % 2) + 2) % 2;

/** Sets a big block's corner from where it is. Returns true if it was one. */
export function settle(block) {
  if (!block || !BIG.includes(block.typeId)) return false;
  const { x, y, z } = block.location;
  const p = block.permutation;
  if (p.getState(`${NS}:qx`) === parity(x) && p.getState(`${NS}:qy`) === parity(y) && p.getState(`${NS}:qz`) === parity(z)) return true;
  block.setPermutation(block.permutation.withState(`${NS}:qx`, parity(x)).withState(`${NS}:qy`, parity(y)).withState(`${NS}:qz`, parity(z)));
  return true;
}

/** Settles every big block in a box (after a structure was placed turned). */
export function settleArea(dim, corner, [sx, sy, sz]) {
  for (let x = 0; x < sx; x++) for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) {
    safely(() => settle(dim.getBlock({ x: corner.x + x, y: corner.y + y, z: corner.z + z })));
  }
}

export function setupBlocks() {
  system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
    if (!BIG.length) return;
    blockComponentRegistry.registerCustomComponent(`${NS}:big_block`, {
      onPlace: ({ block }) => system.run(() => safely(() => settle(block))),
    });
  });
  world.afterEvents.playerPlaceBlock.subscribe(({ block }) => safely(() => settle(block)));
}
