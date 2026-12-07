// The herd and the boma, the parts entity JSON can't do:
//  - the Herder's Staff: raise it and every animal you have tamed in your herd within
//    STAFF.radius blocks comes running to you
//  - the thorn hedge of the boma pricks whatever pushes against it (but not the herd)
import { system, world } from '@minecraft/server';
import { STAFF, THORNS, THORNY } from './data.js';
import { forEachDimension, isPlaying, NS, safely, tell } from './util.js';

const ownerId = (e) => safely(() => e.getComponent('minecraft:tameable')?.tamedToPlayerId);

/** Calls the player's tame herd within the radius to them. Returns how many came. */
export function callHerd(player, radius = STAFF.radius) {
  const herd = safely(() => player.dimension.getEntities({ location: player.location, maxDistance: radius, families: ['africa_tame_herd'] })) ?? [];
  let n = 0;
  herd.forEach((e, k) => {
    if (ownerId(e) !== player.id) return;
    const a = (k / Math.max(1, herd.length)) * Math.PI * 2;
    const at = { x: player.location.x + Math.cos(a) * 2.5, y: player.location.y, z: player.location.z + Math.sin(a) * 2.5 };
    if (safely(() => e.teleport(at, { checkForBlocks: true, facingLocation: player.location })) !== undefined || true) n++;
  });
  safely(() => player.dimension.playSound('horn.call.0', player.location, { volume: 1, pitch: 1.2 }));
  tell(player, `${NS}.herd.called`, n);
  return n;
}

const THORN_SET = new Set(THORNY);

/** Is `e` up against a thorn hedge (any block within reach of its sides)? */
export function againstThorns(e) {
  const { x, y, z } = e.location;
  for (const dy of [0, 1]) for (const [dx, dz] of [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) {
    const b = safely(() => e.dimension.getBlock({ x: Math.floor(x + dx), y: Math.floor(y + dy + 0.1), z: Math.floor(z + dz) }));
    if (b && THORN_SET.has(b.typeId)) return true;
  }
  return false;
}

/** The thorns prick: whatever pushes against a hedge, unless it belongs to the herd. Returns how many were pricked. */
export function prick(dim, location, radius = 48) {
  let n = 0;
  for (const e of safely(() => dim.getEntities({ location, maxDistance: radius, excludeFamilies: ['africa_herd', 'inanimate'], excludeTypes: ['minecraft:item', 'minecraft:xp_orb'] })) ?? []) {
    if (!e.isValid || !isPlaying(e) || !againstThorns(e)) continue;
    if (safely(() => e.applyDamage(THORNS.damage, { cause: 'contact' }))) n++;
  }
  return n;
}

export function setupHerd() {
  system.beforeEvents.startup.subscribe(({ blockComponentRegistry }) => {
    blockComponentRegistry.registerCustomComponent(`${NS}:thorns`, {});
  });

  world.afterEvents.itemUse.subscribe(({ source: player, itemStack }) => {
    if (itemStack?.typeId !== `${NS}:herders_staff` || player.typeId !== 'minecraft:player') return;
    system.run(() => safely(() => callHerd(player)));
  });

  system.runInterval(() => {
    forEachDimension((dim) => {
      // Only where players are: the hedges far away can wait.
      for (const p of safely(() => dim.getPlayers()) ?? []) safely(() => prick(dim, p.location));
    });
  }, THORNS.every);
}
